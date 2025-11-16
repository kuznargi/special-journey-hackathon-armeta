import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";
import { Link } from "react-router-dom";
import Hero from "../components/Hero";
import Team from "../components/Team";
import Problems from "../components/Problems";
import Solution from "../components/Solution";

import {
  FileText,
  Zap,
  Target,
  Rocket,
  Upload,
  Cpu,
  CheckCircle,
  TrendingUp,
  Clock,
  Award,
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen">
    <Hero />
    <Team />
       {/* How It Works */}
 <section className="container mx-auto px-4 py-20">
  <div className="text-center mb-16">
    <h2 className="text-4xl font-bold mb-4">Как это работает</h2>
    <p className="text-xl text-muted-foreground">
      Три простых шага для интеллектуальной проверки документов
    </p>
  </div>

  <div className="max-w-4xl mx-auto">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {/* Step 1 */}
      <div className="text-center">
        <div className="mb-6 mx-auto w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center glow-primary">
          <Upload className="h-12 w-12 text-primary" />
        </div>
        <h3 className="text-xl font-bold mb-2">1. Загрузка</h3>
        <p className="text-muted-foreground">
          Загрузите PDF или изображения документов для анализа
        </p>
      </div>

      {/* Step 2 */}
      <div className="text-center">
        <div className="mb-6 mx-auto w-24 h-24 rounded-full bg-secondary/10 flex items-center justify-center glow-secondary">
          <Cpu className="h-12 w-12 text-secondary" />
        </div>
        <h3 className="text-xl font-bold mb-2">2. AI Обработка</h3>
        <p className="text-muted-foreground">
          Нейросети проверяют подписи, печати и QR-коды на документах
        </p>
      </div>

      {/* Step 3 */}
      <div className="text-center">
        <div className="mb-6 mx-auto w-24 h-24 rounded-full bg-success/10 flex items-center justify-center glow-success">
          <CheckCircle className="h-12 w-12 text-success" />
        </div>
        <h3 className="text-xl font-bold mb-2">3. Результаты</h3>
        <p className="text-muted-foreground">
          Получите точные результаты проверки мгновенно
        </p>
      </div>
    </div>
  </div>
</section>

    <Problems />
    <Solution />




     <footer className="px-6 py-8 border-t border-primary/10">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              © 2025 SoloStack. Все права защищены.
            </div>

          </div>
        </footer>
    </div>
  );
}
