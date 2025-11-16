import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Scan, Github } from "lucide-react";
import { Button } from "@/components/ui/button";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/detect", label: "Detect" },
//   { href: "/batch", label: "Batch" },
//   { href: "/gallery", label: "Gallery" },


];

export function Navbar() {
  const location = useLocation();

  return (
    <nav className="sticky top-0 z-50 glass-card border-b border-border/50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">

            <span className="text-xl font-bold gradient-text">
              SoloStack
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                  location.pathname === link.href
                    ? "bg-primary/10 text-primary"
                    : "text-foreground-muted hover:text-foreground hover:bg-muted/50"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>


        </div>
      </div>
    </nav>
  );
}
