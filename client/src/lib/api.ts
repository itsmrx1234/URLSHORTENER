import { apiRequest } from "./queryClient";

export interface CreateUrlRequest {
  originalUrl: string;
  shortCode?: string;
  validityMinutes: number;
}

export interface UrlResponse {
  id: string;
  originalUrl: string;
  shortCode: string;
  validityMinutes: number;
  createdAt: string;
  expiresAt: string;
  isActive: number;
  clickCount?: number;
}

export interface AnalyticsResponse {
  url: UrlResponse;
  totalClicks: number;
  analytics: Array<{
    id: string;
    urlId: string;
    clickedAt: string;
    source?: string;
    userAgent?: string;
    ipAddress?: string;
    location?: {
      country?: string;
      city?: string;
      region?: string;
    };
  }>;
  locationStats: Record<string, number>;
}

export interface StatisticsResponse {
  totalUrls: number;
  activeUrls: number;
  totalClicks: number;
  avgClicksPerUrl: number;
}

export interface RedirectResponse {
  redirectUrl: string;
}

export const urlsApi = {
  createUrl: async (data: CreateUrlRequest): Promise<UrlResponse> => {
    const response = await apiRequest("POST", "/api/urls", data);
    return response.json();
  },

  getAllUrls: async (): Promise<UrlResponse[]> => {
    const response = await apiRequest("GET", "/api/urls");
    return response.json();
  },

  getActiveUrlsCount: async (): Promise<{ count: number }> => {
    const response = await apiRequest("GET", "/api/urls/active/count");
    return response.json();
  },

  deleteUrl: async (id: string): Promise<{ message: string }> => {
    const response = await apiRequest("DELETE", `/api/urls/${id}`);
    return response.json();
  },

  getUrlAnalytics: async (id: string): Promise<AnalyticsResponse> => {
    const response = await apiRequest("GET", `/api/urls/${id}/analytics`);
    return response.json();
  },

  getStatistics: async (): Promise<StatisticsResponse> => {
    const response = await apiRequest("GET", "/api/statistics");
    return response.json();
  },

  redirectUrl: async (shortCode: string): Promise<RedirectResponse> => {
    const response = await apiRequest("GET", `/api/s/${shortCode}`);
    return response.json();
  },
};
