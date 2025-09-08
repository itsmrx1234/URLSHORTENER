import { useState } from "react";
import { MaterialCard, MaterialCardHeader, MaterialCardContent } from "@/components/ui/material-card";
import { MaterialButton } from "@/components/ui/material-button";
import { MaterialInput } from "@/components/ui/material-input";
import { MaterialTable, MaterialTableHeader, MaterialTableBody, MaterialTableRow, MaterialTableHead, MaterialTableCell } from "@/components/ui/material-table";
import { useUrls, useStatistics, useUrlAnalytics } from "@/hooks/use-urls";
import { format } from "date-fns";

export default function StatisticsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("created_desc");
  const [selectedUrlId, setSelectedUrlId] = useState<string | null>(null);

  const { data: urls, isLoading: urlsLoading } = useUrls();
  const { data: statistics } = useStatistics();
  const { data: analytics } = useUrlAnalytics(selectedUrlId);

  const filteredUrls = urls?.filter((url) => {
    const matchesSearch = url.originalUrl.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         url.shortCode.toLowerCase().includes(searchTerm.toLowerCase());
    
    const now = new Date();
    const isExpired = new Date(url.expiresAt) <= now || url.isActive === 0;
    
    const matchesStatus = statusFilter === "all" ||
                         (statusFilter === "active" && !isExpired) ||
                         (statusFilter === "expired" && isExpired);
    
    return matchesSearch && matchesStatus;
  })?.sort((a, b) => {
    switch (sortBy) {
      case "created_desc":
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case "created_asc":
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case "clicks_desc":
        return (b.clickCount || 0) - (a.clickCount || 0);
      case "clicks_asc":
        return (a.clickCount || 0) - (b.clickCount || 0);
      default:
        return 0;
    }
  });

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

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/s/${text}`);
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-4" data-testid="statistics-title">
          URL Statistics & Analytics
        </h2>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto" data-testid="statistics-description">
          Detailed analytics for all your shortened URLs including click tracking, geographic data, and usage patterns.
        </p>
      </div>

      {/* Statistics Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MaterialCard elevation={1}>
          <MaterialCardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total URLs</p>
                <p className="text-2xl font-bold text-primary" data-testid="stat-total-urls">
                  {statistics?.totalUrls || 0}
                </p>
              </div>
              <span className="material-icons text-3xl text-primary">link</span>
            </div>
          </MaterialCardContent>
        </MaterialCard>

        <MaterialCard elevation={1}>
          <MaterialCardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Clicks</p>
                <p className="text-2xl font-bold text-secondary" data-testid="stat-total-clicks">
                  {statistics?.totalClicks || 0}
                </p>
              </div>
              <span className="material-icons text-3xl text-secondary">mouse</span>
            </div>
          </MaterialCardContent>
        </MaterialCard>

        <MaterialCard elevation={1}>
          <MaterialCardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active URLs</p>
                <p className="text-2xl font-bold text-green-600" data-testid="stat-active-urls">
                  {statistics?.activeUrls || 0}
                </p>
              </div>
              <span className="material-icons text-3xl text-green-600">check_circle</span>
            </div>
          </MaterialCardContent>
        </MaterialCard>

        <MaterialCard elevation={1}>
          <MaterialCardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg. Clicks/URL</p>
                <p className="text-2xl font-bold text-orange-600" data-testid="stat-avg-clicks">
                  {statistics?.avgClicksPerUrl || 0}
                </p>
              </div>
              <span className="material-icons text-3xl text-orange-600">trending_up</span>
            </div>
          </MaterialCardContent>
        </MaterialCard>
      </div>

      {/* Filters and Search */}
      <MaterialCard className="mb-8" elevation={1}>
        <MaterialCardHeader>
          <h3 className="text-lg font-semibold flex items-center" data-testid="filters-title">
            <span className="material-icons mr-2 text-primary">filter_list</span>
            Filters & Search
          </h3>
        </MaterialCardHeader>
        <MaterialCardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <MaterialInput
              label="Search URLs"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by URL or shortcode..."
              endIcon={<span className="material-icons">search</span>}
              data-testid="input-search"
            />

            <div className="space-y-2">
              <label className="block text-sm font-medium text-foreground">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                data-testid="select-status-filter"
              >
                <option value="all">All URLs</option>
                <option value="active">Active Only</option>
                <option value="expired">Expired Only</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-foreground">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                data-testid="select-sort-by"
              >
                <option value="created_desc">Newest First</option>
                <option value="created_asc">Oldest First</option>
                <option value="clicks_desc">Most Clicks</option>
                <option value="clicks_asc">Least Clicks</option>
              </select>
            </div>
          </div>
        </MaterialCardContent>
      </MaterialCard>

      {/* Detailed URL Statistics Table */}
      <MaterialCard elevation={2}>
        <MaterialCardHeader>
          <h3 className="text-lg font-semibold flex items-center" data-testid="analytics-table-title">
            <span className="material-icons mr-2 text-primary">table_chart</span>
            Detailed URL Analytics
          </h3>
        </MaterialCardHeader>
        <MaterialCardContent className="p-0">
          {urlsLoading ? (
            <div className="flex items-center justify-center py-8" data-testid="table-loading">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mr-3"></div>
              <span>Loading analytics...</span>
            </div>
          ) : !filteredUrls || filteredUrls.length === 0 ? (
            <div className="text-center py-12" data-testid="table-empty">
              <span className="material-icons text-6xl text-muted-foreground mb-4">analytics</span>
              <h4 className="text-lg font-medium text-muted-foreground mb-2">No URLs found</h4>
              <p className="text-muted-foreground">Try adjusting your filters or create some URLs first.</p>
            </div>
          ) : (
            <MaterialTable data-testid="analytics-table">
              <MaterialTableHeader>
                <MaterialTableRow>
                  <MaterialTableHead>Short URL</MaterialTableHead>
                  <MaterialTableHead>Original URL</MaterialTableHead>
                  <MaterialTableHead>Created</MaterialTableHead>
                  <MaterialTableHead>Expires</MaterialTableHead>
                  <MaterialTableHead>Status</MaterialTableHead>
                  <MaterialTableHead>Total Clicks</MaterialTableHead>
                  <MaterialTableHead>Actions</MaterialTableHead>
                </MaterialTableRow>
              </MaterialTableHeader>
              <MaterialTableBody>
                {filteredUrls.map((url) => {
                  const statusInfo = getStatusInfo(url);
                  return (
                    <MaterialTableRow key={url.id} data-testid={`table-row-${url.id}`}>
                      <MaterialTableCell>
                        <div className="flex items-center space-x-2">
                          <code className="bg-primary/10 text-primary px-2 py-1 rounded font-mono text-sm">
                            short.ly/{url.shortCode}
                          </code>
                          <MaterialButton
                            variant="text"
                            size="small"
                            onClick={() => copyToClipboard(url.shortCode)}
                            className="p-1 min-w-0"
                            title="Copy"
                            data-testid={`button-copy-table-${url.id}`}
                          >
                            <span className="material-icons text-sm">content_copy</span>
                          </MaterialButton>
                        </div>
                      </MaterialTableCell>
                      <MaterialTableCell>
                        <div className="max-w-xs truncate text-sm text-muted-foreground" title={url.originalUrl}>
                          {url.originalUrl}
                        </div>
                      </MaterialTableCell>
                      <MaterialTableCell className="text-sm text-muted-foreground">
                        {format(new Date(url.createdAt), "MMM dd, yyyy h:mm a")}
                      </MaterialTableCell>
                      <MaterialTableCell className="text-sm text-muted-foreground">
                        {format(new Date(url.expiresAt), "MMM dd, yyyy h:mm a")}
                      </MaterialTableCell>
                      <MaterialTableCell>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${statusInfo.className}`}>
                          <span className="material-icons text-xs mr-1">{statusInfo.icon}</span>
                          {statusInfo.status}
                        </span>
                      </MaterialTableCell>
                      <MaterialTableCell>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{url.clickCount || 0}</span>
                          {(url.clickCount || 0) > 0 && (
                            <MaterialButton
                              variant="text"
                              size="small"
                              onClick={() => setSelectedUrlId(selectedUrlId === url.id ? null : url.id)}
                              className="p-1 min-w-0"
                              title="View details"
                              data-testid={`button-view-details-${url.id}`}
                            >
                              <span className="material-icons text-sm">visibility</span>
                            </MaterialButton>
                          )}
                        </div>
                      </MaterialTableCell>
                      <MaterialTableCell>
                        <div className="flex items-center space-x-2">
                          <MaterialButton
                            variant="text"
                            size="small"
                            onClick={() => setSelectedUrlId(selectedUrlId === url.id ? null : url.id)}
                            className="p-1 min-w-0"
                            title="View Analytics"
                            data-testid={`button-analytics-${url.id}`}
                          >
                            <span className="material-icons text-sm">analytics</span>
                          </MaterialButton>
                        </div>
                      </MaterialTableCell>
                    </MaterialTableRow>
                  );
                })}
              </MaterialTableBody>
            </MaterialTable>
          )}
        </MaterialCardContent>
      </MaterialCard>

      {/* Click Analytics Details */}
      {selectedUrlId && analytics && (
        <MaterialCard className="mt-8" elevation={2} data-testid="analytics-details">
          <MaterialCardHeader>
            <h3 className="text-lg font-semibold flex items-center">
              <span className="material-icons mr-2 text-primary">analytics</span>
              Click Analytics for: 
              <code className="ml-2 bg-primary/10 text-primary px-2 py-1 rounded font-mono text-sm">
                short.ly/{analytics.url.shortCode}
              </code>
            </h3>
          </MaterialCardHeader>
          <MaterialCardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Clicks */}
              <div className="space-y-4">
                <h4 className="font-medium text-foreground" data-testid="recent-clicks-title">Recent Clicks</h4>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {analytics.analytics.slice(0, 10).map((click) => (
                    <div key={click.id} className="flex items-center justify-between p-3 border border-border rounded-md" data-testid={`click-${click.id}`}>
                      <div className="space-y-1">
                        <div className="text-sm font-medium">
                          {format(new Date(click.clickedAt), "MMM dd, yyyy h:mm a")}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Source: {click.source || "Direct"}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Location: {click.location?.city || "Unknown"}, {click.location?.country || "Unknown"}
                        </div>
                      </div>
                      <span className="material-icons text-muted-foreground">location_on</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Geographic Distribution */}
              <div className="space-y-4">
                <h4 className="font-medium text-foreground" data-testid="geo-distribution-title">Geographic Distribution</h4>
                <div className="space-y-3">
                  {Object.entries(analytics.locationStats).map(([country, count]) => (
                    <div key={country} className="flex items-center justify-between" data-testid={`geo-${country}`}>
                      <div className="flex items-center space-x-2">
                        <span className="material-icons text-sm text-muted-foreground">flag</span>
                        <span className="text-sm">{country}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary"
                            style={{ width: `${Math.min(100, (count / analytics.totalClicks) * 100)}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </MaterialCardContent>
        </MaterialCard>
      )}
    </div>
  );
}
