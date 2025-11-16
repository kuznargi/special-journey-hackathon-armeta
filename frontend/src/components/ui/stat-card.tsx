import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  className?: string;
  iconColor?: "primary" | "secondary" | "success";
}

export function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  className,
  iconColor = "primary",
}: StatCardProps) {
  const iconColorClasses = {
    primary: "text-primary",
    secondary: "text-secondary",
    success: "text-success",
  };

  return (
    <div
      className={cn(
        "glass-card p-6 hover-lift transition-all duration-300",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-muted-foreground mb-1">{title}</p>
          <h3 className="text-3xl font-bold mb-2">{value}</h3>
          {trend && (
            <div className="flex items-center gap-1">
              <span
                className={cn(
                  "text-sm font-medium",
                  trend.isPositive ? "text-success" : "text-destructive"
                )}
              >
                {trend.isPositive ? "↑" : "↓"} {trend.value}
              </span>
            </div>
          )}
        </div>
        <div
          className={cn(
            "p-3 rounded-lg bg-background/50",
            iconColorClasses[iconColor]
          )}
        >
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}
