import { useState } from "react";
import { MaterialCard, MaterialCardHeader, MaterialCardContent } from "@/components/ui/material-card";
import { MaterialButton } from "@/components/ui/material-button";
import { MaterialInput } from "@/components/ui/material-input";
import { useUrls, useActiveUrlsCount, useCreateUrl, useDeleteUrl } from "@/hooks/use-urls";
import { CreateUrlRequest } from "@/lib/api";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export default function ShortenerPage() {
  const [originalUrl, setOriginalUrl] = useState("");
  const [customShortcode, setCustomShortcode] = useState("");
  const [validityMinutes, setValidityMinutes] = useState(30);
  const [urlError, setUrlError] = useState("");
  const [shortcodeError, setShortcodeError] = useState("");
  const [validityError, setValidityError] = useState("");

  const { data: urls, isLoading: urlsLoading } = useUrls();
  const { data: activeCount } = useActiveUrlsCount();
  const createUrlMutation = useCreateUrl();
  const deleteUrlMutation = useDeleteUrl();
  const { toast } = useToast();

  const validateUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const validateShortcode = (shortcode: string) => {
    if (!shortcode) return true; // Optional field
    const pattern = /^[a-zA-Z0-9-_]+$/;
    return pattern.test(shortcode) && shortcode.length >= 3;
  };

  const validateValidity = (minutes: number) => {
    return minutes >= 1 && minutes <= 10080;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Reset errors
    setUrlError("");
    setShortcodeError("");
    setValidityError("");

    let hasErrors = false;

    // Validate URL
    if (!originalUrl || !validateUrl(originalUrl)) {
      setUrlError("Please enter a valid URL");
      hasErrors = true;
    }

    // Validate shortcode
    if (customShortcode && !validateShortcode(customShortcode)) {
      setShortcodeError("Shortcode must be at least 3 characters and contain only letters, numbers, hyphens, and underscores");
      hasErrors = true;
    }

    // Validate validity
    if (!validateValidity(validityMinutes)) {
      setValidityError("Validity period must be between 1 and 10080 minutes");
      hasErrors = true;
    }

    if (hasErrors) return;

    const data: CreateUrlRequest = {
      originalUrl,
      validityMinutes,
      ...(customShortcode && { shortCode: customShortcode }),
    };

    try {
      await createUrlMutation.mutateAsync(data);
      // Reset form
      setOriginalUrl("");
      setCustomShortcode("");
      setValidityMinutes(30);
    } catch (error) {
      // Error handling is done in the mutation
    }
  };

  const handleClear = () => {
    setOriginalUrl("");
    setCustomShortcode("");
    setValidityMinutes(30);
    setUrlError("");
    setShortcodeError("");
    setValidityError("");
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/s/${text}`);
      toast({
        title: "Copied!",
        description: "Short URL copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this URL?")) {
      await deleteUrlMutation.mutateAsync(id);
    }
  };

  const getStatusInfo = (url: any) => {
    const now = new Date();
    const expiresAt = new Date(url.expiresAt);
    const isExpired = expiresAt <= now || url.isActive === 0;
    
    return {
      isExpired,
      status: isExpired ? "Expired" : "Active",
      className: isExpired ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800",
      icon: isExpired ? "cancel" : "check_circle",
    };
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header Section */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-4" data-testid="page-title">
          Shorten Your URLs
        </h2>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto" data-testid="page-description">
          Create short, manageable links with custom codes and expiry times. Track analytics and manage up to 5 concurrent URLs.
        </p>
      </div>

      {/* Active URLs Counter */}
      <MaterialCard className="mb-6" elevation={1}>
        <MaterialCardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="material-icons text-primary">info</span>
              <span className="font-medium" data-testid="active-url-counter">
                Active URLs: <span className="text-primary font-bold">{activeCount?.count || 0}</span>/5
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              Space available for new URLs
            </div>
          </div>
        </MaterialCardContent>
      </MaterialCard>

      {/* URL Shortener Form */}
      <MaterialCard className="mb-8" elevation={2}>
        <MaterialCardHeader>
          <h3 className="text-xl font-semibold flex items-center" data-testid="form-title">
            <span className="material-icons mr-2 text-primary">add_link</span>
            Create Short URL
          </h3>
        </MaterialCardHeader>
        <MaterialCardContent>
          <form onSubmit={handleSubmit} className="space-y-6" data-testid="url-shortener-form">
            {/* URL Input */}
            <MaterialInput
              label="Original URL *"
              type="url"
              value={originalUrl}
              onChange={(e) => setOriginalUrl(e.target.value)}
              placeholder="https://example.com/very-long-url-that-needs-shortening"
              error={urlError}
              endIcon={<span className="material-icons">link</span>}
              data-testid="input-original-url"
            />

            {/* Custom Shortcode */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-foreground">
                Custom Shortcode (Optional)
              </label>
              <div className="flex">
                <div className="flex items-center px-3 bg-muted border border-r-0 border-input rounded-l-md text-muted-foreground text-sm">
                  short.ly/
                </div>
                <MaterialInput
                  value={customShortcode}
                  onChange={(e) => setCustomShortcode(e.target.value)}
                  placeholder="my-custom-code"
                  error={shortcodeError}
                  className="rounded-l-none border-l-0"
                  data-testid="input-custom-shortcode"
                />
              </div>
              <p className="text-muted-foreground text-sm">
                Leave empty for auto-generated code. Only alphanumeric characters, hyphens, and underscores allowed.
              </p>
            </div>

            {/* Validity Period */}
            <MaterialInput
              label="Validity Period (minutes)"
              type="number"
              value={validityMinutes}
              onChange={(e) => setValidityMinutes(Number(e.target.value))}
              min={1}
              max={10080}
              error={validityError}
              helperText="Default: 30 minutes (1-10080 minutes allowed)"
              endIcon={<span className="material-icons">schedule</span>}
              data-testid="input-validity-period"
            />

            {/* Submit Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <MaterialButton
                type="submit"
                className="flex-1"
                disabled={createUrlMutation.isPending}
                data-testid="button-shorten-url"
              >
                {createUrlMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2"></div>
                    <span>Shortening...</span>
                  </>
                ) : (
                  <>
                    <span className="material-icons mr-2">add_link</span>
                    <span>Shorten URL</span>
                  </>
                )}
              </MaterialButton>
              <MaterialButton
                type="button"
                variant="secondary"
                onClick={handleClear}
                data-testid="button-clear-form"
              >
                <span className="material-icons mr-2">clear</span>
                <span>Clear</span>
              </MaterialButton>
            </div>
          </form>
        </MaterialCardContent>
      </MaterialCard>

      {/* Recent Shortened URLs */}
      <MaterialCard elevation={2}>
        <MaterialCardHeader>
          <h3 className="text-xl font-semibold flex items-center" data-testid="urls-list-title">
            <span className="material-icons mr-2 text-primary">history</span>
            Your Shortened URLs
          </h3>
        </MaterialCardHeader>
        <MaterialCardContent>
          {urlsLoading ? (
            <div className="flex items-center justify-center py-8" data-testid="loading-state">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mr-3"></div>
              <span>Loading URLs...</span>
            </div>
          ) : !urls || urls.length === 0 ? (
            <div className="text-center py-12" data-testid="empty-state">
              <span className="material-icons text-6xl text-muted-foreground mb-4">link_off</span>
              <h4 className="text-lg font-medium text-muted-foreground mb-2">No URLs shortened yet</h4>
              <p className="text-muted-foreground">Create your first short URL using the form above.</p>
            </div>
          ) : (
            <div className="space-y-4" data-testid="urls-list">
              {urls.map((url) => {
                const statusInfo = getStatusInfo(url);
                return (
                  <div
                    key={url.id}
                    className="border border-border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                    data-testid={`url-item-${url.id}`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-3 lg:space-y-0">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center space-x-2">
                          <span className={`material-icons text-sm ${statusInfo.isExpired ? 'text-muted-foreground' : 'text-primary'}`}>
                            {statusInfo.isExpired ? 'link_off' : 'link'}
                          </span>
                          <code className={`bg-muted px-2 py-1 rounded text-sm font-mono font-medium ${statusInfo.isExpired ? 'text-muted-foreground line-through' : 'text-primary'}`}>
                            short.ly/{url.shortCode}
                          </code>
                          <MaterialButton
                            variant="text"
                            size="small"
                            onClick={() => copyToClipboard(url.shortCode)}
                            className="p-1 min-w-0"
                            title="Copy to clipboard"
                            data-testid={`button-copy-${url.id}`}
                          >
                            <span className="material-icons text-sm">content_copy</span>
                          </MaterialButton>
                        </div>
                        <div className="text-sm text-muted-foreground truncate max-w-md" title={url.originalUrl}>
                          Original: {url.originalUrl}
                        </div>
                        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                          <div className="flex items-center space-x-1">
                            <span className="material-icons text-xs">schedule</span>
                            <span>Created: {format(new Date(url.createdAt), "MMM dd, yyyy h:mm a")}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <span className="material-icons text-xs">timer_off</span>
                            <span>Expires: {format(new Date(url.expiresAt), "MMM dd, yyyy h:mm a")}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <span className="material-icons text-xs">mouse</span>
                            <span>{url.clickCount || 0} clicks</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className={`flex items-center px-2 py-1 rounded-full text-xs ${statusInfo.className}`}>
                          <span className="material-icons text-xs mr-1">{statusInfo.icon}</span>
                          {statusInfo.status}
                        </div>
                        <MaterialButton
                          variant="text"
                          size="small"
                          onClick={() => handleDelete(url.id)}
                          className="p-1 min-w-0 hover:text-destructive"
                          title="Delete URL"
                          disabled={deleteUrlMutation.isPending}
                          data-testid={`button-delete-${url.id}`}
                        >
                          <span className="material-icons text-sm">delete</span>
                        </MaterialButton>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </MaterialCardContent>
      </MaterialCard>
    </div>
  );
}
