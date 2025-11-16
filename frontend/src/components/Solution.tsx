import { Zap, Leaf, Shield } from "lucide-react";

const Solution = () => {
  const features = [
    {
      icon: Zap,
      title: "Автоматическая детекция",
      description: "Система находит подписи, печати и QR-коды за секунды на странице, исключая человеческие ошибки.",
    },
    {
      icon: Leaf,
      title: "Интеллектуальная проверка",
      description: "Ensemble моделей и умная пост-обработка оценивают уверенность и фильтруют ложные срабатывания.",
    },
    {
      icon: Shield,
      title: "Скорость и масштабируемость",
      description: "Обработка тысяч документов в час, поддержка batch-режима, стабильная работа на низкокачественных сканах.",
    },
  ];

  return (
    <section className="py-20 px-4 relative">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-heading font-bold text-center text-[#F8FAFC] mb-8 animate-fade-in">
          РЕШЕНИЕ
        </h2>

        <p className="text-lg text-[#94A3B8] text-center max-w-3xl mx-auto mb-16">
          Armeta Digital Inspector автоматизирует проверку строительных документов: подписи, печати и QR-коды проверяются мгновенно с высокой точностью. Эксперты освобождаются от монотонной работы и могут сосредоточиться на анализе содержания.
        </p>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="glass glass-hover rounded-2xl p-8 text-center transition-all duration-300 animate-fade-in-up"
              style={{ animationDelay: `${index * 0.2}s` }}
            >
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-[#10B981]/20 to-[#00D9FF]/20 flex items-center justify-center mb-6 glow-emerald">
                <feature.icon size={40} className="text-[#10B981]" />
              </div>

              <h3 className="text-2xl font-heading font-semibold text-[#F8FAFC] mb-4">
                {feature.title}
              </h3>

              <p className="text-[#94A3B8]">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Mockup placeholder with glow effect */}
        <div
          className="mt-16 glass rounded-3xl p-8 animate-fade-in-up"
          style={{ animationDelay: '0.6s' }}
        >
          <div className="aspect-video rounded-2xl overflow-hidden border border-[#00D9FF]/30 glow-cyan">
            <img
              src="/photo.png"
              alt="Armeta Dashboard Preview"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

      </div>
    </section>
  );
};

export default Solution;
