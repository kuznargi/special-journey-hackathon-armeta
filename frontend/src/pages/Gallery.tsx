import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Eye, Download, Share2, Trash2 } from "lucide-react";

const mockDocuments = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  name: `contract_v${i + 1}.pdf`,
  processedAt: `${Math.floor(Math.random() * 24)}h ago`,
  signatures: Math.floor(Math.random() * 5) + 1,
  stamps: Math.floor(Math.random() * 3),
  qrCodes: Math.floor(Math.random() * 2),
  confidence: (Math.random() * 20 + 80).toFixed(1),
}));

export default function Gallery() {
  const [selectedCount, setSelectedCount] = useState(0);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Results Gallery</h1>

      {/* Filters */}
      <div className="glass-card p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search documents..."
              className="pl-10 bg-background/50"
            />
          </div>

          <Select defaultValue="7days">
            <SelectTrigger className="bg-background/50">
              <SelectValue placeholder="Date Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="7days">Last 7 days</SelectItem>
              <SelectItem value="30days">Last 30 days</SelectItem>
              <SelectItem value="all">All time</SelectItem>
            </SelectContent>
          </Select>

          <Select defaultValue="all">
            <SelectTrigger className="bg-background/50">
              <SelectValue placeholder="Detection Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="signatures">Signatures</SelectItem>
              <SelectItem value="stamps">Stamps</SelectItem>
              <SelectItem value="qrcodes">QR Codes</SelectItem>
            </SelectContent>
          </Select>

          <Select defaultValue="date">
            <SelectTrigger className="bg-background/50">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date">Date</SelectItem>
              <SelectItem value="confidence">Confidence</SelectItem>
              <SelectItem value="name">Name</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            {mockDocuments.length} documents found
          </span>
          <div className="flex gap-2">
            <Badge variant="outline">✍️ Signatures</Badge>
            <Badge variant="outline">🔖 Stamps</Badge>
            <Badge variant="outline">📱 QR Codes</Badge>
          </div>
        </div>
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {mockDocuments.map((doc) => (
          <div
            key={doc.id}
            className="glass-card group hover-lift overflow-hidden"
          >
            {/* Thumbnail */}
            <div className="aspect-[3/4] bg-muted/30 flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary/10 to-success/10" />
              <span className="text-6xl opacity-20">📄</span>

              {/* Quick Actions Overlay */}
              <div className="absolute inset-0 bg-background/90 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <Button size="icon" variant="ghost" className="h-10 w-10">
                  <Eye className="h-5 w-5" />
                </Button>
                <Button size="icon" variant="ghost" className="h-10 w-10">
                  <Download className="h-5 w-5" />
                </Button>
                <Button size="icon" variant="ghost" className="h-10 w-10">
                  <Share2 className="h-5 w-5" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-10 w-10 text-destructive"
                >
                  <Trash2 className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Info */}
            <div className="p-4">
              <h3 className="font-semibold truncate mb-1">{doc.name}</h3>
              <p className="text-xs text-muted-foreground mb-3">
                Processed: {doc.processedAt}
              </p>

              <div className="flex gap-2 mb-3 flex-wrap">
                {doc.signatures > 0 && (
                  <Badge
                    variant="secondary"
                    className="bg-success/20 text-success border-success/30"
                  >
                    ✍️ {doc.signatures}
                  </Badge>
                )}
                {doc.stamps > 0 && (
                  <Badge
                    variant="secondary"
                    className="bg-secondary/20 text-secondary border-secondary/30"
                  >
                    🔖 {doc.stamps}
                  </Badge>
                )}
                {doc.qrCodes > 0 && (
                  <Badge
                    variant="secondary"
                    className="bg-primary/20 text-primary border-primary/30"
                  >
                    📱 {doc.qrCodes}
                  </Badge>
                )}
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  Avg Confidence: {doc.confidence}%
                </span>
                <Button variant="link" size="sm" className="h-auto p-0">
                  View Details →
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bulk Actions */}
      {selectedCount > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 glass-card px-6 py-4 flex items-center gap-4 animate-slide-in-right glow-primary">
          <span className="font-medium">✓ {selectedCount} documents selected</span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline">
              Export Selected
            </Button>
            <Button size="sm" variant="outline">
              Download ZIP
            </Button>
            <Button size="sm" variant="outline" className="text-destructive">
              Delete
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedCount(0)}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
