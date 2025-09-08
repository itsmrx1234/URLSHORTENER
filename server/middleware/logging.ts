import { Request, Response, NextFunction } from "express";
import axios from "axios";

interface LogData {
  stack: string;
  level: string;
  package: string;
  message: string;
}

const TOKEN = process.env.EVALUATION_API_TOKEN || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiIyazIyLmNzY3lzLjIyMTEwODBAZ21haWwuY29tIiwiZXhwIjoxNzU3MzIzMjgwLCJpYXQiOjE3NTczMjIzODAsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiIwMmYxNmFiZC03OTEyLTRjODMtYjVhOC1mMmZiMWYzODY5YTYiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJ2YWliaGF2IGpoYSIsInN1YiI6IjFjOWEwNjhlLTY2NWEtNDZlMS1iYTc1LWM2Zjc2YzVmZDZmOSJ9LCJlbWFpbCI6IjJrMjIuY3NjeXMuMjIxMTA4MEBnbWFpbC5jb20iLCJuYW1lIjoidmFpYmhhdiBqaGEiLCJyb2xsTm8iOiIyMjAxNjQxNzIwMTEyIiwiYWNjZXNzQ29kZSI6InNBV1R1UiIsImNsaWVudElEIjoiMWM5YTA2OGUtNjY1YS00NmUxLWJhNzUtYzZmNzZjNWZkNmY5IiwiY2xpZW50U2VjcmV0IjoiS1pDck5nU0FBSkticVBXZiJ9.jKL9YxcawobbEzkUk6w2TEx1M3YhLiWRZk3RggpzosQ";

async function sendLogToServer(logData: LogData): Promise<void> {
  try {
    const response = await axios.post(
      "http://20.244.56.144/evaluation-service/logs",
      { stack: logData.stack, level: logData.level, package: logData.package, message: logData.message },
      { headers: { "Authorization": `Bearer ${TOKEN}` } }
    );
    console.log("✅ Log Success:", response.data);
  } catch (error: any) {
    console.error("❌ Log Failed:", error.response?.data || error.message);
  }
}

export function createLogger(packageName: string) {
  return {
    info: (message: string) => {
      const logData: LogData = {
        stack: "backend",
        level: "info",
        package: packageName,
        message,
      };
      sendLogToServer(logData);
    },
    error: (message: string) => {
      const logData: LogData = {
        stack: "backend",
        level: "error",
        package: packageName,
        message,
      };
      sendLogToServer(logData);
    },
    warning: (message: string) => {
      const logData: LogData = {
        stack: "backend",
        level: "warning",
        package: packageName,
        message,
      };
      sendLogToServer(logData);
    },
  };
}

export function loggingMiddleware(req: Request, res: Response, next: NextFunction) {
  const logger = createLogger("middleware");
  const start = Date.now();
  
  logger.info(`${req.method} ${req.path} - Request started`);
  
  res.on("finish", () => {
    const duration = Date.now() - start;
    const statusCode = res.statusCode;
    const level = statusCode >= 400 ? "error" : "info";
    
    const logMessage = `${req.method} ${req.path} ${statusCode} - Completed in ${duration}ms`;
    
    if (level === "error") {
      logger.error(logMessage);
    } else {
      logger.info(logMessage);
    }
  });
  
  next();
}
