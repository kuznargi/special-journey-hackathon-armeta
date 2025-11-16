import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Upload,
  Settings,
  ZoomIn,
  ZoomOut,
  FileText,
  Loader2,
  Download,
  X,
} from "lucide-react";
import { api, DetectionResult, PDFDetectionResult, Detection } from "@/lib/api";

export default function Detect() {
  const [files, setFiles] = useState<File[]>([]);
  const [processing, setProcessing] = useState(false);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [result, setResult] = useState<DetectionResult | PDFDetectionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);
  const [confidence, setConfidence] = useState(25);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // File handling
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      setFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const newFiles = Array.from(e.dataTransfer.files);
      setFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Process single file
  const processFile = async (file: File) => {
    setProcessing(true);
    setError(null);
    setCurrentFile(file);

    try {
      const result = await api.detectSingle(file, true);
      setResult(result);
      drawResults(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Processing failed");
    } finally {
      setProcessing(false);
    }
  };

  // Draw results on canvas
  const drawResults = (result: DetectionResult | PDFDetectionResult) => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle PDF vs single image
    const annotatedImage = "annotated_image" in result
      ? result.annotated_image
      : ("pages" in result && result.pages.length > 0
        ? result.pages[0].annotated_image
        : null);

    if (!annotatedImage) return;

    const img = new Image();
    img.src = `data:image/jpeg;base64,${annotatedImage}`;

    img.onload = () => {
      // Set canvas size
      canvas.width = img.width;
      canvas.height = img.height;

      // Draw image
      ctx.drawImage(img, 0, 0);

      // Get detections
      const detections = "detections" in result
        ? result.detections
        : ("pages" in result && result.pages.length > 0
          ? result.pages[0].detections
          : []);

      // Draw bounding boxes
      detections.forEach((det: Detection) => {
        const [x, y, w, h] = det.bbox;

        // Color by class
        const colors: Record<string, string> = {
          signature: "#00ff00",
          stamp: "#ff0000",
          qr_code: "#0000ff",
        };

        ctx.strokeStyle = colors[det.class] || "#ffffff";
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, w, h);

        // Draw label
        const label = `${det.class} ${(det.confidence * 100).toFixed(1)}%`;
        ctx.fillStyle = colors[det.class] || "#ffffff";
        ctx.font = "14px sans-serif";

        // Background for text
        const textMetrics = ctx.measureText(label);
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(x, y - 20, textMetrics.width + 8, 20);

        // Text
        ctx.fillStyle = colors[det.class] || "#ffffff";
        ctx.fillText(label, x + 4, y - 5);
      });
    };
  };

  // Zoom controls
  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 10, 200));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 10, 50));

  return (
    <div className="h-[calc(100vh-4rem)] flex">
      {/* Left Sidebar */}
      <div className="w-80 glass-card border-r border-border/50 flex flex-col">
        {/* Upload Zone */}
        <div className="p-6 border-b border-border/50">
          <div
            className="border-2 border-dashed border-primary/30 rounded-lg p-8 text-center hover:border-primary/60 transition-colors cursor-pointer group"
            onDrop={handleFileDrop}
            onDragOver={handleDragOver}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-12 w-12 text-primary mx-auto mb-4 group-hover:scale-110 transition-transform" />
            <p className="text-sm font-medium mb-2">Drop PDF or images here</p>
            <p className="text-xs text-muted-foreground mb-4">
              or click to browse
            </p>
            <Button size="sm" className="bg-secondary hover:bg-secondary-hover" onClick={(e) => e.stopPropagation()}>
              Browse Files
            </Button>
            <p className="text-xs text-muted-foreground mt-4">
              Up to 50MB • PDF, PNG, JPG, JPEG
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept=".pdf,.png,.jpg,.jpeg"
            multiple
            onChange={handleFileSelect}
          />
        </div>

        {/* File Queue */}
        <div className="flex-1 p-6 overflow-y-auto">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <FileText className="h-4 w-4" />
            File Queue ({files.length})
          </h3>
          {files.length === 0 ? (
            <div className="text-center text-sm text-muted-foreground py-8">
              No files uploaded yet
            </div>
          ) : (
            <div className="space-y-2">
              {files.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 rounded-lg bg-secondary/20 hover:bg-secondary/30 cursor-pointer group"
                  onClick={() => processFile(file)}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(index);
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Detection Settings */}
        <div className="p-6 border-t border-border/50">
          <details className="group">
            <summary className="flex items-center justify-between cursor-pointer mb-4">
              <span className="text-sm font-semibold flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Detection Settings
              </span>
            </summary>

            <div className="space-y-4">
              <div>
                <label className="text-xs text-muted-foreground mb-2 block">
                  Confidence Threshold: 25%
                </label>
                <Slider defaultValue={[25]} max={100} step={1} />
              </div>

              <div className="space-y-2">
                <label className="text-xs text-muted-foreground block">
                  Detection Classes
                </label>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Checkbox id="sig" defaultChecked />
                    <label htmlFor="sig" className="text-sm">
                      Signatures
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="stamp" defaultChecked />
                    <label htmlFor="stamp" className="text-sm">
                      Stamps
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="qr" defaultChecked />
                    <label htmlFor="qr" className="text-sm">
                      QR Codes
                    </label>
                  </div>
                </div>
              </div>

              <Button className="w-full bg-secondary hover:bg-secondary-hover">
                Apply Settings
              </Button>
            </div>
          </details>
        </div>

        {/* Batch Actions */}
        <div className="p-6 border-t border-border/50 space-y-2">
          <Button
            className="w-full bg-secondary hover:bg-secondary-hover"
            disabled={files.length === 0 || processing}
            onClick={() => files.forEach(processFile)}
          >
            {processing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              "Process All"
            )}
          </Button>
          <Button
            variant="outline"
            className="w-full"
            disabled={!result}
            onClick={() => {
              if (result) {
                const blob = new Blob([JSON.stringify(result, null, 2)], {
                  type: "application/json",
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `results_${Date.now()}.json`;
                a.click();
              }
            }}
          >
            Export Results
          </Button>
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <div className="glass-card p-4 border-b border-border/50 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {currentFile ? currentFile.name : "No document loaded"}
            </span>
            {processing && <Loader2 className="h-4 w-4 animate-spin" />}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              disabled={!currentFile}
              onClick={handleZoomOut}
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <span className="text-sm font-mono px-2">{zoom}%</span>
            <Button
              variant="ghost"
              size="icon"
              disabled={!currentFile}
              onClick={handleZoomIn}
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 flex items-center justify-center p-8 overflow-auto bg-secondary/5">
          {!currentFile ? (
            <div className="text-center">
              <div className="mb-6 mx-auto w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center">
                <FileText className="h-16 w-16 text-primary opacity-50" />
              </div>
              <h3 className="text-2xl font-bold mb-2">No Document Loaded</h3>
              <p className="text-muted-foreground mb-6">
                Upload a document to start detection
              </p>
              <div className="text-sm text-muted-foreground">
                ← Upload files using the sidebar
              </div>
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              className="max-w-full max-h-full shadow-lg"
              style={{ transform: `scale(${zoom / 100})`, transformOrigin: "center" }}
            />
          )}
          {error && (
            <div className="absolute top-4 right-4 bg-destructive text-destructive-foreground p-4 rounded-lg shadow-lg max-w-md">
              <p className="font-semibold mb-1">Error</p>
              <p className="text-sm">{error}</p>
            </div>
          )}
        </div>

        {/* Bottom Results Panel */}
        <div className="glass-card border-t border-border/50 p-4">
          <Tabs defaultValue="summary" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="summary">Summary</TabsTrigger>
              <TabsTrigger value="detections">Detections</TabsTrigger>
              <TabsTrigger value="json">JSON</TabsTrigger>
              <TabsTrigger value="metrics">Metrics</TabsTrigger>
            </TabsList>

            <TabsContent value="summary" className="p-4">
              {!result ? (
                <div className="text-center text-muted-foreground py-8">
                  No detection results yet
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-4">
                  <div className="p-4 rounded-lg bg-green-500/10">
                    <p className="text-sm text-muted-foreground">Signatures</p>
                    <p className="text-2xl font-bold text-green-500">
                      {"aggregated_statistics" in result
                        ? result.aggregated_statistics.total_signatures
                        : result.metadata.statistics.signatures}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-red-500/10">
                    <p className="text-sm text-muted-foreground">Stamps</p>
                    <p className="text-2xl font-bold text-red-500">
                      {"aggregated_statistics" in result
                        ? result.aggregated_statistics.total_stamps
                        : result.metadata.statistics.stamps}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-blue-500/10">
                    <p className="text-sm text-muted-foreground">QR Codes</p>
                    <p className="text-2xl font-bold text-blue-500">
                      {"aggregated_statistics" in result
                        ? result.aggregated_statistics.total_qr_codes
                        : result.metadata.statistics.qr_codes}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-primary/10">
                    <p className="text-sm text-muted-foreground">Total</p>
                    <p className="text-2xl font-bold text-primary">
                      {"aggregated_statistics" in result
                        ? result.aggregated_statistics.total_detections
                        : result.metadata.total_detections}
                    </p>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="detections" className="p-4 max-h-64 overflow-y-auto">
              {!result || (("detections" in result && result.detections.length === 0) || ("pages" in result && result.pages.length === 0)) ? (
                <div className="text-center text-muted-foreground py-8">
                  No detections to display
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Class</th>
                      <th className="text-left p-2">Confidence</th>
                      <th className="text-left p-2">BBox</th>
                      <th className="text-left p-2">Area</th>
                    </tr>
                  </thead>
                  <tbody>
                    {("detections" in result
                      ? result.detections
                      : "pages" in result
                      ? result.pages[0]?.detections || []
                      : []
                    ).map((det, i) => (
                      <tr key={i} className="border-b hover:bg-secondary/20">
                        <td className="p-2">
                          <span
                            className={`inline-block w-3 h-3 rounded-full mr-2 ${
                              det.class === "signature"
                                ? "bg-green-500"
                                : det.class === "stamp"
                                ? "bg-red-500"
                                : "bg-blue-500"
                            }`}
                          />
                          {det.class}
                        </td>
                        <td className="p-2">{(det.confidence * 100).toFixed(1)}%</td>
                        <td className="p-2 font-mono text-xs">
                          [{det.bbox.map((v) => v.toFixed(0)).join(", ")}]
                        </td>
                        <td className="p-2">{det.area.toFixed(0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </TabsContent>

            <TabsContent value="json" className="p-4 max-h-64 overflow-y-auto">
              {!result ? (
                <div className="text-center text-muted-foreground py-8">
                  No JSON data available
                </div>
              ) : (
                <pre className="text-xs bg-secondary/20 p-4 rounded-lg overflow-x-auto">
                  {JSON.stringify(result, null, 2)}
                </pre>
              )}
            </TabsContent>

            <TabsContent value="metrics" className="p-4">
              {!result ? (
                <div className="text-center text-muted-foreground py-8">
                  No metrics available
                </div>
              ) : (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Avg Confidence:</span>
                    <span className="font-mono">
                      {(
                        ("aggregated_statistics" in result
                          ? result.aggregated_statistics.avg_confidence
                          : result.metadata.statistics.avg_confidence) * 100
                      ).toFixed(1)}
                      %
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Models Used:</span>
                    <span className="font-mono">
                      {result.metadata?.models_used?.join(", ") ?? "N/A"}
                    </span>
                  </div>
                  {"total_pages" in result && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Pages:</span>
                      <span className="font-mono">{result.total_pages}</span>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
