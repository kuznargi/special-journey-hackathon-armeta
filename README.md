# SoloStack — Цифровой Инспектор

Автоматическое обнаружение **подписей**, **печати** и **QR-кодов** в строительных документах с использованием передового компьютерного зрения.

---

##  Основные возможности

-  **Подписи** — точность 95%+  
-  **Печати** — корпоративные штампы  
-  **QR-коды** — 99% детекции  
-  **PDF** — поддержка многостраничных документов
---


##  Быстрый старт

### Docker
```bash
git clone https://github.com/kuznargi/special-journey-hackathon-armeta.git
docker-compose up --build
````
Frontend: http://localhost:3000

Backend API: http://localhost:8000

API Docs: http://localhost:8000/docs

Локальная разработка
Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python run_dev.py
```
Frontend

```bash
cd frontend
npm install
npm run dev
```

##  Производительность

| Метрика                | Значение    |
|------------------------|------------|
| Подписи mAP@0.5        | 93.5%      |
| Печати mAP@0.5         | 91.2%      |
| QR-коды                | 99%        |
| Среднее время обработки | 1.8 с      |
| Производительность GPU | 15 img/sec |
| Ложные срабатывания    | <2%        |


 Устранение проблем
Backend не стартует: ```pip install -r requirements.txt```
Frontend не собирается: ``` rm -rf node_modules package-lock.json && npm install && npm run build```
Docker: ```docker-compose down -v && docker-compose build --no-cache && docker-compose up```