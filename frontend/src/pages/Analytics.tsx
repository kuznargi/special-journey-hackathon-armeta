import { StatCard } from "@/components/ui/stat-card";
import {
  FileText,
  Clock,
  Target,
  TrendingUp,
  Activity,
} from "lucide-react";

export default function Analytics() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Analytics Dashboard</h1>

      {/* Top KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Documents Processed"
          value="12,456"
          icon={FileText}
          trend={{ value: "23% vs last week", isPositive: true }}
          iconColor="primary"
        />
        <StatCard
          title="Average Processing Time"
          value="1.24s"
          icon={Clock}
          trend={{ value: "0.3s improvement", isPositive: true }}
          iconColor="success"
        />
        <StatCard
          title="Detection Accuracy"
          value="96.5%"
          icon={Target}
          iconColor="success"
        />
        <StatCard
          title="Total Detections"
          value="45,789"
          icon={TrendingUp}
          trend={{ value: "1,234 today", isPositive: true }}
          iconColor="primary"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Detection Volume Chart */}
        <div className="glass-card p-6">
          <h2 className="text-xl font-bold mb-4">Detection Volume Over Time</h2>
          <div className="h-64 flex items-center justify-center border border-border/30 rounded-lg bg-muted/20">
            <div className="text-center text-muted-foreground">
              <Activity className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Chart visualization would go here</p>
              <p className="text-xs">Line chart showing 30-day trends</p>
            </div>
          </div>
          <div className="flex gap-4 mt-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-success" />
              <span>Signatures</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-secondary" />
              <span>Stamps</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-primary" />
              <span>QR Codes</span>
            </div>
          </div>
        </div>

        {/* Confidence Distribution */}
        <div className="glass-card p-6">
          <h2 className="text-xl font-bold mb-4">Confidence Distribution</h2>
          <div className="h-64 flex items-center justify-center border border-border/30 rounded-lg bg-muted/20">
            <div className="text-center text-muted-foreground">
              <Activity className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Histogram chart would go here</p>
              <p className="text-xs">Confidence ranges distribution</p>
            </div>
          </div>
        </div>

        {/* Detection Types Breakdown */}
        <div className="glass-card p-6">
          <h2 className="text-xl font-bold mb-4">Detection Types Breakdown</h2>
          <div className="h-64 flex items-center justify-center border border-border/30 rounded-lg bg-muted/20">
            <div className="text-center text-muted-foreground">
              <Activity className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Donut chart would go here</p>
              <p className="text-xs">Distribution by detection type</p>
            </div>
          </div>
        </div>

        {/* Processing Performance */}
        <div className="glass-card p-6">
          <h2 className="text-xl font-bold mb-4">Processing Performance</h2>
          <div className="h-64 flex items-center justify-center border border-border/30 rounded-lg bg-muted/20">
            <div className="text-center text-muted-foreground">
              <Activity className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Area chart would go here</p>
              <p className="text-xs">Latency trends (P50, P95, P99)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="glass-card p-6">
        <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/50">
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Timestamp
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Document
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Detections
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Time
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 10 }, (_, i) => (
                <tr
                  key={i}
                  className="border-b border-border/30 hover:bg-muted/20 transition-colors"
                >
                  <td className="py-3 px-4 text-sm">14:{32 - i}:15</td>
                  <td className="py-3 px-4 text-sm font-medium">
                    contract_{i + 1}.pdf
                  </td>
                  <td className="py-3 px-4 text-sm">
                    {Math.floor(Math.random() * 10) + 3}
                  </td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">
                    {(Math.random() * 2 + 0.5).toFixed(1)}s
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1 text-sm text-success">
                      ✅ Success
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
