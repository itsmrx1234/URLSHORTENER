import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { createUrlSchema, clickTrackingSchema } from "@shared/schema";
import { createLogger, loggingMiddleware } from "./middleware/logging";
import { randomBytes } from "crypto";

const logger = createLogger("routes");

export async function registerRoutes(app: Express): Promise<Server> {
  // Apply logging middleware to all routes
  app.use(loggingMiddleware);

  // Generate unique shortcode
  function generateShortCode(): string {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    const bytes = randomBytes(6);
    for (let i = 0; i < 6; i++) {
      result += chars[bytes[i] % chars.length];
    }
    return result;
  }

  // Create shortened URL
  app.post("/api/urls", async (req, res) => {
    try {
      logger.info("Creating new shortened URL");
      
      const validatedData = createUrlSchema.parse(req.body);
      
      // Check if we have reached the limit of 5 active URLs
      const activeUrls = await storage.getActiveUrls();
      if (activeUrls.length >= 5) {
        logger.warning("Maximum number of active URLs reached (5)");
        return res.status(400).json({ 
          message: "Maximum of 5 active URLs allowed. Please delete some expired URLs first." 
        });
      }
      
      // Generate or validate shortcode
      let shortCode = validatedData.shortCode;
      if (!shortCode) {
        // Generate unique shortcode
        do {
          shortCode = generateShortCode();
        } while (await storage.getUrlByShortCode(shortCode));
      } else {
        // Check if custom shortcode is available
        const existing = await storage.getUrlByShortCode(shortCode);
        if (existing) {
          logger.warning(`Shortcode ${shortCode} already exists`);
          return res.status(400).json({ 
            message: "This shortcode is already taken. Please choose another." 
          });
        }
      }
      
      const url = await storage.createUrl({
        originalUrl: validatedData.originalUrl,
        shortCode,
        validityMinutes: validatedData.validityMinutes,
        isActive: 1,
      });
      
      logger.info(`URL shortened successfully: ${shortCode} -> ${validatedData.originalUrl}`);
      res.json(url);
    } catch (error) {
      logger.error(`Error creating URL: ${error}`);
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid input" });
    }
  });

  // Get all URLs
  app.get("/api/urls", async (req, res) => {
    try {
      logger.info("Fetching all URLs");
      const urls = await storage.getAllUrls();
      
      // Add click counts to each URL
      const urlsWithCounts = await Promise.all(
        urls.map(async (url) => {
          const clickCount = await storage.getClickCount(url.id);
          return { ...url, clickCount };
        })
      );
      
      res.json(urlsWithCounts);
    } catch (error) {
      logger.error(`Error fetching URLs: ${error}`);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get active URLs count
  app.get("/api/urls/active/count", async (req, res) => {
    try {
      const activeUrls = await storage.getActiveUrls();
      res.json({ count: activeUrls.length });
    } catch (error) {
      logger.error(`Error fetching active URLs count: ${error}`);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Delete URL
  app.delete("/api/urls/:id", async (req, res) => {
    try {
      const { id } = req.params;
      logger.info(`Deleting URL with ID: ${id}`);
      
      const url = await storage.getUrl(id);
      if (!url) {
        return res.status(404).json({ message: "URL not found" });
      }
      
      await storage.deleteUrl(id);
      logger.info(`URL deleted successfully: ${id}`);
      res.json({ message: "URL deleted successfully" });
    } catch (error) {
      logger.error(`Error deleting URL: ${error}`);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Handle URL redirection and track clicks
  app.get("/s/:shortCode", async (req, res) => {
    try {
      const { shortCode } = req.params;
      logger.info(`Attempting to redirect shortCode: ${shortCode}`);
      
      const url = await storage.getUrlByShortCode(shortCode);
      if (!url) {
        logger.warning(`ShortCode not found: ${shortCode}`);
        return res.status(404).json({ message: "Short URL not found" });
      }
      
      // Check if URL is still active and not expired
      const now = new Date();
      if (url.isActive === 0 || url.expiresAt <= now) {
        logger.warning(`ShortCode expired or inactive: ${shortCode}`);
        return res.status(410).json({ message: "This short URL has expired" });
      }
      
      // Track the click
      const userAgent = req.get("User-Agent") || "";
      const referer = req.get("Referer") || "";
      const ipAddress = req.ip || req.connection.remoteAddress || "";
      
      // Simple location detection (in production, you'd use a proper GeoIP service)
      const location = {
        country: "Unknown",
        city: "Unknown", 
        region: "Unknown"
      };
      
      await storage.createClickAnalytics({
        urlId: url.id,
        source: referer || "Direct",
        userAgent,
        ipAddress,
        location,
      });
      
      logger.info(`Click tracked for ${shortCode}, redirecting to ${url.originalUrl}`);
      
      // Return redirect URL for client-side handling
      res.json({ redirectUrl: url.originalUrl });
    } catch (error) {
      logger.error(`Error handling redirect: ${error}`);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get analytics for a specific URL
  app.get("/api/urls/:id/analytics", async (req, res) => {
    try {
      const { id } = req.params;
      logger.info(`Fetching analytics for URL: ${id}`);
      
      const url = await storage.getUrl(id);
      if (!url) {
        return res.status(404).json({ message: "URL not found" });
      }
      
      const analytics = await storage.getClickAnalyticsByUrlId(id);
      const clickCount = analytics.length;
      
      // Group analytics by location for geographic distribution
      const locationStats = analytics.reduce((acc: any, click) => {
        const country = click.location?.country || "Unknown";
        acc[country] = (acc[country] || 0) + 1;
        return acc;
      }, {});
      
      res.json({
        url,
        totalClicks: clickCount,
        analytics,
        locationStats,
      });
    } catch (error) {
      logger.error(`Error fetching analytics: ${error}`);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get overall statistics
  app.get("/api/statistics", async (req, res) => {
    try {
      logger.info("Fetching overall statistics");
      
      const allUrls = await storage.getAllUrls();
      const activeUrls = await storage.getActiveUrls();
      const allAnalytics = await storage.getAllClickAnalytics();
      
      const totalClicks = allAnalytics.length;
      const avgClicksPerUrl = allUrls.length > 0 ? totalClicks / allUrls.length : 0;
      
      res.json({
        totalUrls: allUrls.length,
        activeUrls: activeUrls.length,
        totalClicks,
        avgClicksPerUrl: Math.round(avgClicksPerUrl * 10) / 10,
      });
    } catch (error) {
      logger.error(`Error fetching statistics: ${error}`);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
