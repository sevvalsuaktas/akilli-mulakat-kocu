# 🎯 Akıllı Mülakat ve CV Koçu Ajanı

Adayların özgeçmişlerini (PDF) ve hedefledikleri iş ilanlarını analiz ederek kişiselleştirilmiş teknik mülakat simülasyonu gerçekleştiren yapay zeka ajanı.

## 🚀 Özellikler
* **Belge Analizi (Tools):** Yüklenen PDF özgeçmişleri ve iş ilanı metinlerini ayrıştırarak yetkinlik eşleştirmesi yapar.
* **Bağlamsal Bellek (Memory):** Mülakat boyunca sorulan soruları ve adayın verdiği cevapları hafızasında tutar; yüzeysel kalan cevaplarda derinleşen takip soruları (follow-up) üretir.
* **Performans Raporu:** Mülakat sonunda 100 üzerinden puanlama yaparak güçlü yönleri, geliştirilmesi gereken alanları ve CV iyileştirme önerilerini sunar.

## 🛠️ Kullanılan Teknolojiler
* **Dil:** Python
* **LLM & Ajan Çatısı:** LangChain, Groq API (`qwen/qwen3.8-27b`)
* **PDF İşleme:** PyMuPDF (`pymupdf`)
* **Arayüz:** Streamlit

## ⚙️ Kurulum ve Çalıştırma

1. Depoyu klonlayın:
   ```bash
   git clone [https://github.com/sevvalsuaktas/akilli-mulakat-kocu.git](https://github.com/sevvalsuaktas/akilli-mulakat-kocu.git)
   cd akilli-mulakat-kocu
   ```

2. Sanal ortam oluşturun ve aktif edin:
   ```bash
   python -m venv venv
   venv\Scripts\activate  # Windows
   # source venv/bin/activate  # Mac/Linux
   ```

3. Gerekli kütüphaneleri yükleyin:
   ```bash
   pip install -r requirements.txt
   ```

4. `.env.example` dosyasının adını `.env` olarak değiştirin ve içine kendi `GROQ_API_KEY` değerinizi ekleyin.

5. Uygulamayı başlatın:
   ```bash
   streamlit run app.py
   ```