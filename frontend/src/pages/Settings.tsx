// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { Button } from "@/components/ui/button";
// import { Slider } from "@/components/ui/slider";
// import { Checkbox } from "@/components/ui/checkbox";
// import { Input } from "@/components/ui/input";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Settings as SettingsIcon, Cpu, Zap, Key, Bell } from "lucide-react";
//
// export default function Settings() {
//   return (
//     <div className="container mx-auto px-4 py-8 max-w-5xl">
//       <h1 className="text-4xl font-bold mb-8">Settings & Configuration</h1>
//
//       <Tabs defaultValue="model" className="w-full">
//         <TabsList className="grid w-full grid-cols-5 glass-card mb-8">
//           <TabsTrigger value="model">Model</TabsTrigger>
//           <TabsTrigger value="detection">Detection</TabsTrigger>
//           <TabsTrigger value="performance">Performance</TabsTrigger>
//           <TabsTrigger value="api">API Keys</TabsTrigger>
//           <TabsTrigger value="notifications">Notifications</TabsTrigger>
//         </TabsList>
//
//         {/* Model Configuration */}
//         <TabsContent value="model">
//           <div className="glass-card p-8 space-y-6">
//             <div>
//               <h2 className="text-2xl font-bold mb-2">Model Configuration</h2>
//               <p className="text-muted-foreground">
//                 Manage AI model selection and performance settings
//               </p>
//             </div>
//
//             <div className="space-y-4">
//               <div>
//                 <label className="text-sm font-medium mb-2 block">
//                   Current Model
//                 </label>
//                 <div className="glass-card p-4 border-primary/50">
//                   <div className="flex items-center justify-between mb-2">
//                     <span className="font-semibold">YOLOv8x Ensemble</span>
//                     <span className="text-success text-sm flex items-center gap-1">
//                       ✅ Loaded
//                     </span>
//                   </div>
//                   <div className="text-sm text-muted-foreground">
//                     Last Updated: 2024-01-15
//                   </div>
//                 </div>
//               </div>
//
//               <div>
//                 <label className="text-sm font-medium mb-3 block">
//                   Available Models
//                 </label>
//                 <div className="space-y-3">
//                   <div className="glass-card p-4 hover:border-primary/50 transition-colors cursor-pointer">
//                     <div className="flex items-start gap-3">
//                       <input
//                         type="radio"
//                         name="model"
//                         className="mt-1"
//                       />
//                       <div className="flex-1">
//                         <div className="font-medium mb-1">
//                           YOLOv8x (High Accuracy)
//                         </div>
//                         <div className="text-sm text-muted-foreground">
//                           mAP: 96.5% | Speed: 1.2s | Size: 220MB
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//
//                   <div className="glass-card p-4 hover:border-primary/50 transition-colors cursor-pointer">
//                     <div className="flex items-start gap-3">
//                       <input
//                         type="radio"
//                         name="model"
//                         className="mt-1"
//                       />
//                       <div className="flex-1">
//                         <div className="font-medium mb-1">YOLOv8n (Fast)</div>
//                         <div className="text-sm text-muted-foreground">
//                           mAP: 91.2% | Speed: 0.4s | Size: 6MB
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//
//                   <div className="glass-card p-4 border-primary/50">
//                     <div className="flex items-start gap-3">
//                       <input
//                         type="radio"
//                         name="model"
//                         defaultChecked
//                         className="mt-1"
//                       />
//                       <div className="flex-1">
//                         <div className="font-medium mb-1 flex items-center gap-2">
//                           Ensemble (Recommended)
//                           <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded">
//                             Active
//                           </span>
//                         </div>
//                         <div className="text-sm text-muted-foreground">
//                           mAP: 97.1% | Speed: 1.5s | Size: 250MB
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//
//               <div className="flex gap-3">
//                 <Button className="bg-secondary hover:bg-secondary-hover">
//                   Update Model
//                 </Button>
//                 <Button variant="outline">Upload Custom Model</Button>
//               </div>
//             </div>
//           </div>
//         </TabsContent>
//
//         {/* Detection Settings */}
//         <TabsContent value="detection">
//           <div className="glass-card p-8 space-y-6">
//             <div>
//               <h2 className="text-2xl font-bold mb-2">Detection Parameters</h2>
//               <p className="text-muted-foreground">
//                 Configure detection thresholds and post-processing options
//               </p>
//             </div>
//
//             <div className="space-y-6">
//               <div>
//                 <label className="text-sm font-medium mb-3 block">
//                   Confidence Thresholds
//                 </label>
//                 <div className="space-y-4">
//                   <div>
//                     <div className="flex justify-between mb-2 text-sm">
//                       <span>Signatures</span>
//                       <span className="text-primary">25%</span>
//                     </div>
//                     <Slider defaultValue={[25]} max={100} />
//                   </div>
//                   <div>
//                     <div className="flex justify-between mb-2 text-sm">
//                       <span>Stamps</span>
//                       <span className="text-primary">30%</span>
//                     </div>
//                     <Slider defaultValue={[30]} max={100} />
//                   </div>
//                   <div>
//                     <div className="flex justify-between mb-2 text-sm">
//                       <span>QR Codes</span>
//                       <span className="text-primary">20%</span>
//                     </div>
//                     <Slider defaultValue={[20]} max={100} />
//                   </div>
//                 </div>
//               </div>
//
//               <div>
//                 <label className="text-sm font-medium mb-3 block">
//                   IoU Threshold for NMS
//                 </label>
//                 <div className="flex justify-between mb-2 text-sm">
//                   <span className="text-muted-foreground">
//                     Non-Maximum Suppression threshold
//                   </span>
//                   <span className="text-primary">45%</span>
//                 </div>
//                 <Slider defaultValue={[45]} max={100} />
//               </div>
//
//               <div>
//                 <label className="text-sm font-medium mb-3 block">
//                   Post-Processing Options
//                 </label>
//                 <div className="space-y-3">
//                   <div className="flex items-center gap-2">
//                     <Checkbox id="nms" defaultChecked />
//                     <label htmlFor="nms" className="text-sm">
//                       Apply Non-Maximum Suppression
//                     </label>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <Checkbox id="size" defaultChecked />
//                     <label htmlFor="size" className="text-sm">
//                       Size-based filtering
//                     </label>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <Checkbox id="aspect" defaultChecked />
//                     <label htmlFor="aspect" className="text-sm">
//                       Aspect ratio validation
//                     </label>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <Checkbox id="spatial" defaultChecked />
//                     <label htmlFor="spatial" className="text-sm">
//                       Spatial reasoning
//                     </label>
//                   </div>
//                 </div>
//               </div>
//
//               <div className="flex gap-3">
//                 <Button className="bg-secondary hover:bg-secondary-hover">
//                   Save Changes
//                 </Button>
//                 <Button variant="outline">Reset to Defaults</Button>
//               </div>
//             </div>
//           </div>
//         </TabsContent>
//
//         {/* Performance */}
//         <TabsContent value="performance">
//           <div className="glass-card p-8 space-y-6">
//             <div>
//               <h2 className="text-2xl font-bold mb-2">
//                 Performance Optimization
//               </h2>
//               <p className="text-muted-foreground">
//                 Configure hardware acceleration and caching
//               </p>
//             </div>
//
//             <div className="space-y-6">
//               <div className="glass-card p-4 bg-muted/20">
//                 <h3 className="font-semibold mb-3">Hardware Status</h3>
//                 <div className="space-y-2 text-sm">
//                   <div className="flex justify-between">
//                     <span className="text-muted-foreground">GPU</span>
//                     <span className="text-success">NVIDIA RTX 4090 ✅</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-muted-foreground">VRAM Usage</span>
//                     <span>8.2 / 24 GB</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-muted-foreground">CPU Usage</span>
//                     <span>34%</span>
//                   </div>
//                 </div>
//               </div>
//
//               <div>
//                 <label className="text-sm font-medium mb-3 block">
//                   Optimization Features
//                 </label>
//                 <div className="space-y-3">
//                   <div className="flex items-center gap-2">
//                     <Checkbox id="tensorrt" defaultChecked />
//                     <label htmlFor="tensorrt" className="text-sm">
//                       TensorRT Acceleration
//                     </label>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <Checkbox id="onnx" defaultChecked />
//                     <label htmlFor="onnx" className="text-sm">
//                       ONNX Runtime
//                     </label>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <Checkbox id="batch" defaultChecked />
//                     <label htmlFor="batch" className="text-sm">
//                       Batch Inference
//                     </label>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <Checkbox id="fp16" defaultChecked />
//                     <label htmlFor="fp16" className="text-sm">
//                       Mixed Precision (FP16)
//                     </label>
//                   </div>
//                 </div>
//               </div>
//
//               <div className="flex gap-3">
//                 <Button className="bg-secondary hover:bg-secondary-hover">
//                   Apply Settings
//                 </Button>
//                 <Button variant="outline">Benchmark Performance</Button>
//               </div>
//             </div>
//           </div>
//         </TabsContent>
//
//         {/* API Keys */}
//         <TabsContent value="api">
//           <div className="glass-card p-8 space-y-6">
//             <div>
//               <h2 className="text-2xl font-bold mb-2">API Configuration</h2>
//               <p className="text-muted-foreground">
//                 Manage API access and rate limits
//               </p>
//             </div>
//
//             <div className="space-y-6">
//               <div>
//                 <label className="text-sm font-medium mb-2 block">
//                   REST API Endpoint
//                 </label>
//                 <div className="flex gap-2">
//                   <Input
//                     value="https://api.digitalinspector.ai/v1"
//                     readOnly
//                     className="bg-muted/30"
//                   />
//                   <Button variant="outline">Copy</Button>
//                 </div>
//               </div>
//
//               <div>
//                 <label className="text-sm font-medium mb-2 block">
//                   API Key
//                 </label>
//                 <div className="flex gap-2">
//                   <Input
//                     type="password"
//                     value="sk_live_xxxxxxxxxxxxx"
//                     readOnly
//                     className="bg-muted/30"
//                   />
//                   <Button variant="outline">Show</Button>
//                   <Button variant="outline">Regenerate</Button>
//                 </div>
//               </div>
//
//               <div className="glass-card p-4 bg-muted/20">
//                 <h3 className="font-semibold mb-3">Usage This Month</h3>
//                 <div className="space-y-2">
//                   <div className="flex justify-between text-sm mb-2">
//                     <span className="text-muted-foreground">
//                       6,789 / 10,000 requests
//                     </span>
//                     <span>67.9%</span>
//                   </div>
//                   <div className="h-2 bg-muted rounded-full overflow-hidden">
//                     <div className="h-full w-2/3 bg-primary" />
//                   </div>
//                 </div>
//               </div>
//
//               <Button variant="outline">View API Documentation</Button>
//             </div>
//           </div>
//         </TabsContent>
//
//         {/* Notifications */}
//         <TabsContent value="notifications">
//           <div className="glass-card p-8 space-y-6">
//             <div>
//               <h2 className="text-2xl font-bold mb-2">Notification Preferences</h2>
//               <p className="text-muted-foreground">
//                 Configure alerts and notifications
//               </p>
//             </div>
//
//             <div className="space-y-6">
//               <div>
//                 <label className="text-sm font-medium mb-3 block">
//                   Email Notifications
//                 </label>
//                 <div className="space-y-3">
//                   <div className="flex items-center gap-2">
//                     <Checkbox id="batch-complete" defaultChecked />
//                     <label htmlFor="batch-complete" className="text-sm">
//                       Batch processing completed
//                     </label>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <Checkbox id="errors" defaultChecked />
//                     <label htmlFor="errors" className="text-sm">
//                       Detection errors
//                     </label>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <Checkbox id="daily" />
//                     <label htmlFor="daily" className="text-sm">
//                       Daily summary reports
//                     </label>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <Checkbox id="weekly" />
//                     <label htmlFor="weekly" className="text-sm">
//                       Weekly analytics
//                     </label>
//                   </div>
//                 </div>
//               </div>
//
//               <div>
//                 <label className="text-sm font-medium mb-2 block">
//                   Webhook URL
//                 </label>
//                 <Input
//                   placeholder="https://your-webhook.com/notifications"
//                   className="bg-background/50"
//                 />
//               </div>
//
//               <div className="flex gap-3">
//                 <Button className="bg-secondary hover:bg-secondary-hover">
//                   Save Preferences
//                 </Button>
//                 <Button variant="outline">Send Test Notification</Button>
//               </div>
//             </div>
//           </div>
//         </TabsContent>
//       </Tabs>
//     </div>
//   );
// }
