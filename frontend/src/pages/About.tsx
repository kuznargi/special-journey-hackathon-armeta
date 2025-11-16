import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Github, Mail, ExternalLink, Zap, Target, Cpu } from "lucide-react";

export default function About() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Hero */}
      <div className="text-center mb-16">
        <div className="inline-block mb-4 px-4 py-2 rounded-full glass-card">
          <span className="text-sm font-medium text-primary">
            Built for Armeta AI Hackathon 2024
          </span>
        </div>
        <h1 className="text-5xl font-bold mb-4">
          Revolutionizing Document Verification
        </h1>
        <p className="text-xl text-muted-foreground mb-8">
          with AI-Powered Computer Vision
        </p>
        <div className="flex gap-4 justify-center">
          <Button size="lg" className="bg-secondary hover:bg-secondary-hover">
            <ExternalLink className="mr-2 h-5 w-5" />
            Watch Demo Video
          </Button>
          <Button size="lg" variant="outline">
            <Github className="mr-2 h-5 w-5" />
            View on GitHub
          </Button>
        </div>
      </div>

      {/* Architecture Diagram Placeholder */}
      <div className="glass-card p-8 mb-16">
        <h2 className="text-3xl font-bold mb-6 text-center">System Architecture</h2>
        <div className="aspect-video bg-muted/20 rounded-lg flex items-center justify-center border border-border/30">
          <div className="text-center">
            <Cpu className="h-16 w-16 mx-auto mb-4 text-primary opacity-50" />
            <p className="text-muted-foreground">
              Interactive architecture diagram would be displayed here
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Frontend → API → ML Pipeline flow visualization
            </p>
          </div>
        </div>
      </div>

      {/* Tech Stack Grid */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold mb-8 text-center">Technology Stack</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Frontend */}
          <div className="glass-card p-6">
            <h3 className="text-xl font-bold mb-4 text-primary">Frontend</h3>
            <div className="space-y-2">
              {["React 18", "TypeScript", "TailwindCSS", "Framer Motion", "React Query"].map(
                (tech) => (
                  <Badge key={tech} variant="secondary" className="mr-2 mb-2">
                    {tech}
                  </Badge>
                )
              )}
            </div>
          </div>

          {/* Backend */}
          <div className="glass-card p-6">
            <h3 className="text-xl font-bold mb-4 text-secondary">Backend</h3>
            <div className="space-y-2">
              {["FastAPI", "Python 3.10", "Pydantic", "Uvicorn", "Redis"].map(
                (tech) => (
                  <Badge key={tech} variant="secondary" className="mr-2 mb-2">
                    {tech}
                  </Badge>
                )
              )}
            </div>
          </div>

          {/* ML/AI */}
          <div className="glass-card p-6">
            <h3 className="text-xl font-bold mb-4 text-success">ML/AI</h3>
            <div className="space-y-2">
              {["YOLOv8", "PyTorch", "OpenCV", "ONNX Runtime", "TensorRT"].map(
                (tech) => (
                  <Badge key={tech} variant="secondary" className="mr-2 mb-2">
                    {tech}
                  </Badge>
                )
              )}
            </div>
          </div>
        </div>

        {/* Infrastructure & Tools */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="glass-card p-6">
            <h3 className="text-xl font-bold mb-4">Infrastructure</h3>
            <div className="space-y-2">
              {["Docker", "DigitalOcean", "Nginx", "PostgreSQL"].map((tech) => (
                <Badge key={tech} variant="secondary" className="mr-2 mb-2">
                  {tech}
                </Badge>
              ))}
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="text-xl font-bold mb-4">Tools</h3>
            <div className="space-y-2">
              {["GitHub Actions", "Pytest", "Black", "ESLint"].map((tech) => (
                <Badge key={tech} variant="secondary" className="mr-2 mb-2">
                  {tech}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Performance Highlights */}
      <div className="glass-card p-8 mb-16">
        <h2 className="text-3xl font-bold mb-8 text-center">Performance Highlights</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 text-center">
          <div>
            <div className="text-4xl font-bold text-primary mb-2">1.2s</div>
            <p className="text-sm text-muted-foreground">Avg Processing Time</p>
          </div>
          <div>
            <div className="text-4xl font-bold text-success mb-2">96.5%</div>
            <p className="text-sm text-muted-foreground">Detection Accuracy</p>
          </div>
          <div>
            <div className="text-4xl font-bold text-secondary mb-2">3000+</div>
            <p className="text-sm text-muted-foreground">Pages Per Hour</p>
          </div>
          <div>
            <div className="text-4xl font-bold text-primary mb-2">250MB</div>
            <p className="text-sm text-muted-foreground">Optimized Model</p>
          </div>
          <div>
            <div className="text-4xl font-bold text-success mb-2">&lt;100ms</div>
            <p className="text-sm text-muted-foreground">API Response</p>
          </div>
          <div>
            <div className="text-4xl font-bold text-secondary mb-2">99.9%</div>
            <p className="text-sm text-muted-foreground">Uptime SLA</p>
          </div>
        </div>
      </div>

      {/* Contact */}
      <div className="glass-card p-8 text-center gradient-border">
        <h2 className="text-3xl font-bold mb-4">Get in Touch</h2>
        <p className="text-muted-foreground mb-6">
          Questions? Feedback? We'd love to hear from you!
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Button variant="outline">
            <Github className="mr-2 h-4 w-4" />
            GitHub Repository
          </Button>
          <Button variant="outline">
            <Mail className="mr-2 h-4 w-4" />
            team@digitalinspector.ai
          </Button>
          <Button variant="outline">
            <ExternalLink className="mr-2 h-4 w-4" />
            Live Demo
          </Button>
        </div>
        <p className="text-sm text-muted-foreground mt-8">
          Built with ❤️ using cutting-edge AI for construction industry
        </p>
      </div>
    </div>
  );
}
