import { type Url, type InsertUrl, type ClickAnalytics, type InsertClickAnalytics } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // URL operations
  getUrl(id: string): Promise<Url | undefined>;
  getUrlByShortCode(shortCode: string): Promise<Url | undefined>;
  createUrl(url: InsertUrl): Promise<Url>;
  getAllUrls(): Promise<Url[]>;
  getActiveUrls(): Promise<Url[]>;
  updateUrlStatus(id: string, isActive: number): Promise<void>;
  deleteUrl(id: string): Promise<void>;
  
  // Analytics operations
  createClickAnalytics(analytics: InsertClickAnalytics): Promise<ClickAnalytics>;
  getClickAnalyticsByUrlId(urlId: string): Promise<ClickAnalytics[]>;
  getAllClickAnalytics(): Promise<ClickAnalytics[]>;
  getClickCount(urlId: string): Promise<number>;
}

export class MemStorage implements IStorage {
  private urls: Map<string, Url>;
  private clickAnalytics: Map<string, ClickAnalytics>;

  constructor() {
    this.urls = new Map();
    this.clickAnalytics = new Map();
  }

  async getUrl(id: string): Promise<Url | undefined> {
    return this.urls.get(id);
  }

  async getUrlByShortCode(shortCode: string): Promise<Url | undefined> {
    return Array.from(this.urls.values()).find(
      (url) => url.shortCode === shortCode
    );
  }

  async createUrl(insertUrl: InsertUrl): Promise<Url> {
    const id = randomUUID();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + insertUrl.validityMinutes * 60000);
    
    const url: Url = {
      ...insertUrl,
      id,
      createdAt: now,
      expiresAt,
      isActive: 1,
    };
    
    this.urls.set(id, url);
    return url;
  }

  async getAllUrls(): Promise<Url[]> {
    return Array.from(this.urls.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  async getActiveUrls(): Promise<Url[]> {
    const now = new Date();
    return Array.from(this.urls.values())
      .filter(url => url.isActive === 1 && url.expiresAt > now)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async updateUrlStatus(id: string, isActive: number): Promise<void> {
    const url = this.urls.get(id);
    if (url) {
      this.urls.set(id, { ...url, isActive });
    }
  }

  async deleteUrl(id: string): Promise<void> {
    this.urls.delete(id);
    // Also delete associated analytics
    const analyticsToDelete = Array.from(this.clickAnalytics.entries())
      .filter(([_, analytics]) => analytics.urlId === id)
      .map(([id]) => id);
    
    analyticsToDelete.forEach(id => this.clickAnalytics.delete(id));
  }

  async createClickAnalytics(insertAnalytics: InsertClickAnalytics): Promise<ClickAnalytics> {
    const id = randomUUID();
    const analytics: ClickAnalytics = {
      ...insertAnalytics,
      id,
      clickedAt: new Date(),
    };
    
    this.clickAnalytics.set(id, analytics);
    return analytics;
  }

  async getClickAnalyticsByUrlId(urlId: string): Promise<ClickAnalytics[]> {
    return Array.from(this.clickAnalytics.values())
      .filter(analytics => analytics.urlId === urlId)
      .sort((a, b) => b.clickedAt.getTime() - a.clickedAt.getTime());
  }

  async getAllClickAnalytics(): Promise<ClickAnalytics[]> {
    return Array.from(this.clickAnalytics.values())
      .sort((a, b) => b.clickedAt.getTime() - a.clickedAt.getTime());
  }

  async getClickCount(urlId: string): Promise<number> {
    return Array.from(this.clickAnalytics.values())
      .filter(analytics => analytics.urlId === urlId).length;
  }
}

export const storage = new MemStorage();
