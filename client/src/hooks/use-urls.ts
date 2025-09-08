import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { urlsApi, CreateUrlRequest } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export function useUrls() {
  return useQuery({
    queryKey: ["/api/urls"],
    queryFn: () => urlsApi.getAllUrls(),
  });
}

export function useActiveUrlsCount() {
  return useQuery({
    queryKey: ["/api/urls/active/count"],
    queryFn: () => urlsApi.getActiveUrlsCount(),
  });
}

export function useCreateUrl() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: CreateUrlRequest) => urlsApi.createUrl(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/urls"] });
      queryClient.invalidateQueries({ queryKey: ["/api/urls/active/count"] });
      queryClient.invalidateQueries({ queryKey: ["/api/statistics"] });
      toast({
        title: "Success!",
        description: "URL shortened successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to shorten URL",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteUrl() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (id: string) => urlsApi.deleteUrl(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/urls"] });
      queryClient.invalidateQueries({ queryKey: ["/api/urls/active/count"] });
      queryClient.invalidateQueries({ queryKey: ["/api/statistics"] });
      toast({
        title: "Success!",
        description: "URL deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete URL",
        variant: "destructive",
      });
    },
  });
}

export function useStatistics() {
  return useQuery({
    queryKey: ["/api/statistics"],
    queryFn: () => urlsApi.getStatistics(),
  });
}

export function useUrlAnalytics(id: string | null) {
  return useQuery({
    queryKey: ["/api/urls", id, "analytics"],
    queryFn: () => urlsApi.getUrlAnalytics(id!),
    enabled: !!id,
  });
}
