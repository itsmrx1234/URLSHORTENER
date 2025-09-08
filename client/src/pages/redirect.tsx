import { useEffect, useState } from "react";
import { useRoute } from "wouter";
import { urlsApi } from "@/lib/api";
import { MaterialCard, MaterialCardContent } from "@/components/ui/material-card";
import { MaterialButton } from "@/components/ui/material-button";

export default function RedirectPage() {
  const [match, params] = useRoute("/s/:shortCode");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!match || !params?.shortCode) return;

    const handleRedirect = async () => {
      try {
        setLoading(true);
        const response = await urlsApi.redirectUrl(params.shortCode);
        
        // Redirect to the original URL
        window.location.href = response.redirectUrl;
      } catch (error: any) {
        setLoading(false);
        if (error.message.includes("404")) {
          setError("Short URL not found. Please check the link and try again.");
        } else if (error.message.includes("410")) {
          setError("This short URL has expired and is no longer valid.");
        } else {
          setError("An error occurred while processing the redirect. Please try again later.");
        }
      }
    };

    handleRedirect();
  }, [match, params]);

  if (!match) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <MaterialCard className="w-full max-w-md" elevation={2}>
        <MaterialCardContent className="p-8 text-center">
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <h1 className="text-xl font-semibold text-foreground mb-2" data-testid="loading-title">
                Redirecting...
              </h1>
              <p className="text-muted-foreground" data-testid="loading-message">
                Please wait while we redirect you to your destination.
              </p>
            </>
          ) : (
            <>
              <span className="material-icons text-6xl text-destructive mb-4">error_outline</span>
              <h1 className="text-xl font-semibold text-foreground mb-4" data-testid="error-title">
                Redirect Failed
              </h1>
              <p className="text-muted-foreground mb-6" data-testid="error-message">
                {error}
              </p>
              <MaterialButton
                onClick={() => window.location.href = "/"}
                data-testid="button-home"
              >
                <span className="material-icons mr-2">home</span>
                Go to Homepage
              </MaterialButton>
            </>
          )}
        </MaterialCardContent>
      </MaterialCard>
    </div>
  );
}
