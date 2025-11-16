import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code, Copy, Send } from "lucide-react";

export default function Docs() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">API Documentation</h1>
        <p className="text-muted-foreground">
          Interactive API reference and code examples
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Navigation */}
        <div className="lg:col-span-1">
          <div className="glass-card p-4 sticky top-24">
            <nav className="space-y-1">
              <div className="text-xs font-semibold text-muted-foreground uppercase mb-2">
                Getting Started
              </div>
              <a href="#intro" className="block py-2 px-3 rounded text-sm hover:bg-muted/50">
                Introduction
              </a>
              <a href="#auth" className="block py-2 px-3 rounded text-sm hover:bg-muted/50">
                Authentication
              </a>
              <a href="#quick" className="block py-2 px-3 rounded text-sm hover:bg-muted/50">
                Quick Start
              </a>

              <div className="text-xs font-semibold text-muted-foreground uppercase mt-4 mb-2">
                Endpoints
              </div>
              <a href="#detect" className="block py-2 px-3 rounded text-sm bg-primary/10 text-primary">
                POST /detect
              </a>
              <a href="#batch" className="block py-2 px-3 rounded text-sm hover:bg-muted/50">
                POST /batch
              </a>
              <a href="#results" className="block py-2 px-3 rounded text-sm hover:bg-muted/50">
                GET /results
              </a>

              <div className="text-xs font-semibold text-muted-foreground uppercase mt-4 mb-2">
                Resources
              </div>
              <a href="#examples" className="block py-2 px-3 rounded text-sm hover:bg-muted/50">
                Code Examples
              </a>
              <a href="#errors" className="block py-2 px-3 rounded text-sm hover:bg-muted/50">
                Error Codes
              </a>
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-8">
          {/* Interactive API Explorer */}
          <div className="glass-card p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="px-3 py-1 rounded bg-success/20 text-success font-mono text-sm">
                POST
              </div>
              <code className="text-lg font-mono">/api/v1/detect</code>
            </div>

            <p className="text-muted-foreground mb-6">
              Detect signatures, stamps, and QR codes in a single document.
              Returns annotated results with bounding box coordinates and
              confidence scores.
            </p>

            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-3">Request Body</h3>
                <div className="glass-card p-4 bg-muted/20 rounded-lg">
                  <pre className="text-sm font-mono overflow-x-auto">
                    <code>{`{
  "file": "<binary>",
  "confidence_threshold": 0.25,
  "draw_boxes": true,
  "classes": ["signature", "stamp", "qr_code"]
}`}</code>
                  </pre>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Try It Out</h3>
                <div className="space-y-3">
                  <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
                    <Code className="h-10 w-10 text-primary mx-auto mb-2" />
                    <p className="text-sm">Click to upload test file</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Authorization Header
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="password"
                        placeholder="Bearer YOUR_API_KEY"
                        className="flex-1 px-3 py-2 bg-background/50 border border-border rounded-lg text-sm"
                      />
                    </div>
                  </div>

                  <Button className="w-full bg-secondary hover:bg-secondary-hover">
                    <Send className="mr-2 h-4 w-4" />
                    Send Request
                  </Button>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Response (200 OK)</h3>
                <div className="glass-card p-4 bg-muted/20 rounded-lg">
                  <pre className="text-sm font-mono overflow-x-auto">
                    <code>{`{
  "status": "success",
  "document_id": "doc_abc123",
  "processing_time": 1.24,
  "detections": [
    {
      "class": "signature",
      "confidence": 0.942,
      "bbox": [120, 340, 280, 420],
      "page": 1
    },
    {
      "class": "stamp",
      "confidence": 0.897,
      "bbox": [450, 200, 580, 310],
      "page": 1
    }
  ],
  "metadata": {
    "total_detections": 2,
    "model_version": "yolov8x-ensemble-v1.0"
  }
}`}</code>
                  </pre>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-2"
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy Response
                  </Button>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Code Examples</h3>
                <Tabs defaultValue="python">
                  <TabsList>
                    <TabsTrigger value="python">Python</TabsTrigger>
                    <TabsTrigger value="javascript">JavaScript</TabsTrigger>
                    <TabsTrigger value="curl">cURL</TabsTrigger>
                  </TabsList>

                  <TabsContent value="python" className="mt-4">
                    <div className="glass-card p-4 bg-muted/20 rounded-lg relative">
                      <pre className="text-sm font-mono overflow-x-auto">
                        <code>{`import requests

url = "https://api.digitalinspector.ai/v1/detect"
headers = {
    "Authorization": "Bearer YOUR_API_KEY"
}

with open("document.pdf", "rb") as f:
    files = {"file": f}
    response = requests.post(url, headers=headers, files=files)
    
result = response.json()
print(f"Found {result['metadata']['total_detections']} detections")`}</code>
                      </pre>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute top-2 right-2"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </TabsContent>

                  <TabsContent value="javascript" className="mt-4">
                    <div className="glass-card p-4 bg-muted/20 rounded-lg relative">
                      <pre className="text-sm font-mono overflow-x-auto">
                        <code>{`const formData = new FormData();
formData.append('file', fileInput.files[0]);

const response = await fetch(
  'https://api.digitalinspector.ai/v1/detect',
  {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer YOUR_API_KEY'
    },
    body: formData
  }
);

const result = await response.json();
console.log(\`Found \${result.metadata.total_detections} detections\`);`}</code>
                      </pre>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute top-2 right-2"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </TabsContent>

                  <TabsContent value="curl" className="mt-4">
                    <div className="glass-card p-4 bg-muted/20 rounded-lg relative">
                      <pre className="text-sm font-mono overflow-x-auto">
                        <code>{`curl -X POST https://api.digitalinspector.ai/v1/detect \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -F "file=@document.pdf" \\
  -F "confidence_threshold=0.25"`}</code>
                      </pre>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute top-2 right-2"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </div>

          {/* Rate Limits */}
          <div className="glass-card p-6">
            <h2 className="text-2xl font-bold mb-4">Rate Limiting</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-border/30">
                <span className="text-muted-foreground">Requests per minute</span>
                <span className="font-mono">100</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border/30">
                <span className="text-muted-foreground">Documents per hour</span>
                <span className="font-mono">1,000</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-muted-foreground">Max file size</span>
                <span className="font-mono">50 MB</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
