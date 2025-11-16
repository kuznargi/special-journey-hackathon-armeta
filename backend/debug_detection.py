"""
DEBUGGING SCRIPT: Проверка детекции шаг за шагом
"""
import sys
from pathlib import Path
from ultralytics import YOLO
from pdf2image import convert_from_path
import cv2
import numpy as np

# Пути к моделям
SIGNATURE_MODEL = 'models/custom/signatures/train3/weights/best.pt'
STAMP_MODEL = 'models/custom/stamps/train_run/weights/best.pt'
PRETRAINED_MODEL = 'yolov8n.pt'

# Путь к тестовому PDF
PDF_PATH = Path(__file__).parent.parent / 'pdfs'
  # Will find first PDF

def find_test_pdf():
    """Найти первый PDF для тестирования"""
    pdf_dir = Path(PDF_PATH)
    if pdf_dir.exists():
        pdfs = list(pdf_dir.glob('*.pdf'))
        if pdfs:
            return str(pdfs[0])
    return None

def test_model(model_path, model_name):
    """Тестирование одной модели"""
    print(f"\n{'='*60}")
    print(f"ТЕСТИРОВАНИЕ МОДЕЛИ: {model_name}")
    print(f"Путь: {model_path}")
    print(f"{'='*60}")

    if not Path(model_path).exists():
        print(f"❌ Модель не найдена: {model_path}")
        return None

    try:
        model = YOLO(model_path)
        print(f"✅ Модель загружена")
        print(f"📊 Классы модели: {model.names}")
        print(f"🔢 Количество классов: {len(model.names)}")
        return model
    except Exception as e:
        print(f"❌ Ошибка загрузки модели: {e}")
        return None

def test_detection_on_image(model, image_path, model_name):
    """Тестирование детекции на изображении"""
    print(f"\n{'='*60}")
    print(f"ДЕТЕКЦИЯ С МОДЕЛЬЮ: {model_name}")
    print(f"{'='*60}")

    for conf in [0.1, 0.25, 0.5]:
        print(f"\n🔍 Confidence threshold = {conf}")
        results = model.predict(
            source=image_path,
            conf=conf,
            iou=0.45,
            verbose=False
        )

        detections_count = {}

        for r in results:
            boxes = r.boxes
            print(f"  Найдено {len(boxes)} boxes")

            for box in boxes:
                class_id = int(box.cls)
                class_name = model.names.get(class_id, f'class_{class_id}')
                confidence = float(box.conf)
                bbox = [int(x) for x in box.xyxy[0].tolist()]
                area = (bbox[2] - bbox[0]) * (bbox[3] - bbox[1])

                print(f"    - {class_name}: {confidence*100:.1f}% at {bbox}, area={area}")

                detections_count[class_name] = detections_count.get(class_name, 0) + 1

        print(f"📊 Итого: {detections_count}")

    # Визуализация с низким порогом
    print(f"\n💾 Сохранение визуализации...")
    results = model.predict(source=image_path, conf=0.1, save=False)

    if len(results) > 0:
        annotated = results[0].plot()
        output_name = f'debug_{model_name.replace(" ", "_")}_annotated.png'
        cv2.imwrite(output_name, annotated)
        print(f"✅ Результат сохранён: {output_name}")

def main():
    print("="*60)
    print("🔍 ARMETA DETECTION DEBUG SCRIPT")
    print("="*60)

    # Найти тестовый PDF
    pdf_path = find_test_pdf()
    if not pdf_path:
        print("❌ Не найден тестовый PDF в папке pdfs/")
        return

    print(f"\n📄 Используем PDF: {pdf_path}")

    # Конвертация первой страницы PDF
    print(f"\n{'='*60}")
    print("КОНВЕРТАЦИЯ PDF → IMAGE")
    print(f"{'='*60}")

    try:
        images = convert_from_path(pdf_path, dpi=300)
        print(f"✅ PDF конвертирован: {len(images)} страниц")

        # Сохрани первую страницу
        test_image = 'debug_page.png'
        images[0].save(test_image)
        print(f"💾 Первая страница сохранена: {test_image}")

        # Проверим размер
        img = cv2.imread(test_image)
        print(f"📐 Размер изображения: {img.shape}")

    except Exception as e:
        print(f"❌ Ошибка конвертации PDF: {e}")
        return

    # Тестирование моделей
    models_to_test = [
        (SIGNATURE_MODEL, 'Signatures Model'),
        (STAMP_MODEL, 'Stamps Model'),
        (PRETRAINED_MODEL, 'Pretrained YOLOv8n')
    ]

    for model_path, model_name in models_to_test:
        model = test_model(model_path, model_name)
        if model:
            test_detection_on_image(model, test_image, model_name)

    print(f"\n{'='*60}")
    print("✅ DEBUGGING ЗАВЕРШЁН")
    print(f"{'='*60}")
    print("\n📂 Проверь созданные файлы:")
    print("  1. debug_page.png - исходное изображение")
    print("  2. debug_*_annotated.png - с детекциями от разных моделей")
    print("\n🔍 АНАЛИЗ:")
    print("  - Если pretrained модель детектирует COCO классы → используется не та модель")
    print("  - Если custom модели детектируют только 1 класс → нужно объединить модели")
    print("  - Если детекций мало → понизить confidence threshold")

if __name__ == '__main__':
    main()
