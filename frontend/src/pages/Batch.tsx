import { useState, useRef, useEffect } from "react";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  FileText,
  CheckCircle,
  Clock,
  XCircle,
  Pause,
  Play,
  Download,
  Upload,
} from "lucide-react";
import { api, JobStatus, BatchResult } from "@/lib/api";

interface FileWithProgress {
  file: File;
  status: "queued" | "processing" | "completed" | "failed";
  progress: number;
  result?: any;
  error?: string;
}

export default function Batch() {
  const [files, setFiles] = useState<FileWithProgress[]>([]);
  const [jobId, setJobId] = useState<string | null>(null);
  const [jobStatus, setJobStatus] = useState<JobStatus | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle file selection
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files).map((file) => ({
        file,
        status: "queued" as const,
        progress: 0,
      }));
      setFiles((prev) => [...prev, ...newFiles]);
    }
  };

  // Start batch processing
  const startBatchProcessing = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    try {
      const response = await api.detectBatch(files.map((f) => f.file));
      setJobId(response.job_id);

      // Start polling
      await api.pollBatchJob(
        response.job_id,
        (status) => {
          setJobStatus(status);

          // Update individual file progress
          if (status.processed > 0) {
            const progressPerFile = 100 / status.total_files;
            setFiles((prev) =>
              prev.map((f, i) => ({
                ...f,
                status:
                  i < status.processed
                    ? "completed"
                    : i === status.processed
                    ? "processing"
                    : "queued",
                progress:
                  i < status.processed
                    ? 100
                    : i === status.processed
                    ? 50
                    : 0,
              }))
            );
          }
        },
        2000
      );

      // Mark all as completed
      setFiles((prev) =>
        prev.map((f) => ({ ...f, status: "completed", progress: 100 }))
      );
    } catch (error) {
      console.error("Batch processing failed:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const overallProgress = jobStatus
    ? (jobStatus.processed / jobStatus.total_files) * 100
    : 0;

  const totalDetections = jobStatus?.results?.total_detections || 0;
  const completedCount = files.filter((f) => f.status === "completed").length;
  const processingCount = files.filter((f) => f.status === "processing").length;
  const queuedCount = files.filter((f) => f.status === "queued").length;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">Batch Processing Dashboard</h1>
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                isProcessing ? "bg-success animate-pulse-glow" : "bg-muted-foreground"
              }`}
            />
            <span className="text-sm text-muted-foreground">
              {isProcessing ? "Processing" : "Idle"}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
          >
            <Upload className="mr-2 h-4 w-4" />
            Upload Files
          </Button>
          <Button
            onClick={startBatchProcessing}
            disabled={files.length === 0 || isProcessing}
            className="bg-secondary hover:bg-secondary-hover"
          >
            <Play className="mr-2 h-4 w-4" />
            Start Processing
          </Button>
        </div>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept=".pdf,.png,.jpg,.jpeg"
        multiple
        onChange={handleFileSelect}
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Grid */}
        <div className="lg:col-span-3">
          {files.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <Upload className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Files Uploaded</h3>
              <p className="text-muted-foreground mb-6">
                Upload multiple documents to start batch processing
              </p>
              <Button onClick={() => fileInputRef.current?.click()}>
                Upload Files
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {files.map((fileItem, i) => (
                <div key={i} className="glass-card p-6 hover-lift">
                  <div className="aspect-[3/4] bg-muted/30 rounded-lg mb-4 flex items-center justify-center">
                    <FileText className="h-16 w-16 text-muted-foreground" />
                  </div>

                  <h3 className="font-semibold truncate mb-1">{fileItem.file.name}</h3>
                  <p className="text-xs text-muted-foreground mb-4">
                    {(fileItem.file.size / 1024 / 1024).toFixed(2)} MB
                  </p>

                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs mb-2">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{fileItem.progress}%</span>
                      </div>
                      <Progress
                        value={fileItem.progress}
                        className="h-2"
                        indicatorClassName={
                          fileItem.status === "completed"
                            ? "bg-success"
                            : "bg-primary"
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={
                          fileItem.status === "completed"
                            ? "text-success"
                            : fileItem.status === "processing"
                            ? "text-primary"
                            : "text-muted-foreground"
                        }
                      >
                        {fileItem.status === "completed" && (
                          <CheckCircle className="inline h-3 w-3 mr-1" />
                        )}
                        {fileItem.status === "processing" && (
                          <span className="inline-block mr-1">⚡</span>
                        )}
                        {fileItem.status === "queued" && (
                          <Clock className="inline h-3 w-3 mr-1" />
                        )}
                        {fileItem.status.charAt(0).toUpperCase() +
                          fileItem.status.slice(1)}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      disabled={fileItem.status !== "completed"}
                    >
                      View
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        setFiles((prev) => prev.filter((_, idx) => idx !== i))
                      }
                      disabled={isProcessing}
                    >
                      <XCircle className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Sidebar - Statistics */}
        <div className="space-y-6">
          <div className="glass-card p-6">
            <h2 className="text-lg font-bold mb-4">
              {jobId ? `Batch #${jobId.slice(0, 8)}` : "Batch Statistics"}
            </h2>
            {jobStatus?.created_at && (
              <p className="text-sm text-muted-foreground mb-6">
                Started: {new Date(jobStatus.created_at).toLocaleTimeString()}
              </p>
            )}

            <div className="space-y-4 mb-6">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Total Documents</span>
                  <span className="font-bold">{files.length}</span>
                </div>
                <div className="space-y-1 pl-4 text-sm">
                  <div className="flex justify-between">
                    <span className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-success" />
                      Completed
                    </span>
                    <span className="text-success font-medium">
                      {completedCount}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-2">
                      <span className="text-primary">⚡</span>
                      Processing
                    </span>
                    <span className="text-primary font-medium">
                      {processingCount}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-2">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      Queued
                    </span>
                    <span className="text-muted-foreground font-medium">
                      {queuedCount}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Overall Progress</span>
                  <span className="font-bold">{Math.round(overallProgress)}%</span>
                </div>
                <Progress
                  value={overallProgress}
                  className="h-3"
                  indicatorClassName="bg-success"
                />
              </div>
            </div>

            {totalDetections > 0 && (
              <div className="border-t border-border/50 pt-4 mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Total Detections</span>
                  <span className="font-bold">{totalDetections}</span>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Button
                className="w-full bg-secondary hover:bg-secondary-hover"
                disabled={!jobStatus?.results}
                onClick={() => {
                  if (jobStatus?.results) {
                    const blob = new Blob(
                      [JSON.stringify(jobStatus.results, null, 2)],
                      { type: "application/json" }
                    );
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `batch_results_${jobId}.json`;
                    a.click();
                  }
                }}
              >
                <Download className="mr-2 h-4 w-4" />
                Export All Results
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Banner */}
      {isProcessing && (
        <div className="glass-card p-4 mt-8 text-center">
          <span className="text-sm">
            🎉 Batch processing {Math.round(overallProgress)}% complete -{" "}
            {queuedCount + processingCount} documents remaining
          </span>
        </div>
      )}
    </div>
  );
}
