import { useState } from "react";
import { Link, useLocation } from "wouter";
import { MaterialButton } from "@/components/ui/material-button";
import { MaterialCard } from "@/components/ui/material-card";
import { cn } from "@/lib/utils";

export function Header() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { name: "Shortener", href: "/", icon: "add_link" },
    { name: "Statistics", href: "/statistics", icon: "analytics" },
  ];

  return (
    <MaterialCard className="bg-primary text-primary-foreground shadow-lg sticky top-0 z-50" elevation={4}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <span className="material-icons text-2xl" data-testid="logo-icon">link</span>
            <h1 className="text-xl font-medium" data-testid="app-title">URL Shortener</h1>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-6">
            {navigation.map((item) => (
              <Link key={item.name} href={item.href}>
                <MaterialButton
                  variant="text"
                  className={cn(
                    "text-primary-foreground hover:bg-primary-foreground/10",
                    location === item.href && "bg-primary-foreground/10"
                  )}
                  data-testid={`nav-${item.name.toLowerCase()}`}
                >
                  <span className="material-icons text-sm mr-2">{item.icon}</span>
                  {item.name}
                </MaterialButton>
              </Link>
            ))}
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <MaterialButton
              variant="text"
              className="text-primary-foreground hover:bg-primary-foreground/10 p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="mobile-menu-button"
            >
              <span className="material-icons">menu</span>
            </MaterialButton>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-primary-foreground/10 py-2 space-y-1" data-testid="mobile-menu">
            {navigation.map((item) => (
              <Link key={item.name} href={item.href}>
                <MaterialButton
                  variant="text"
                  className={cn(
                    "w-full justify-start text-primary-foreground hover:bg-primary-foreground/10",
                    location === item.href && "bg-primary-foreground/10"
                  )}
                  onClick={() => setMobileMenuOpen(false)}
                  data-testid={`mobile-nav-${item.name.toLowerCase()}`}
                >
                  <span className="material-icons text-sm mr-2">{item.icon}</span>
                  {item.name}
                </MaterialButton>
              </Link>
            ))}
          </div>
        )}
      </div>
    </MaterialCard>
  );
}
