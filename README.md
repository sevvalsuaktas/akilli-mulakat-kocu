# MülakatAI — Akıllı Mülakat ve CV Koçu Ajanı

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![LangChain](https://img.shields.io/badge/LangChain-1C3C3C?style=flat&logo=langchain&logoColor=white)
![Groq](https://img.shields.io/badge/Groq_API-Qwen_3.8_27B-F55036?style=flat)

**MülakatAI**, PDF formatındaki özgeçmişleri hedef iş ilanı ve adayın gerçek GitHub projeleriyle birleştirerek kişiselleştirilmiş teknik mülakat simülasyonu sunan tam yığın (full-stack) bir yapay zeka uygulamasıdır. Mülakat öncesi ATS uyumluluk analizi çıkarır, seçilen deneyim seviyesine göre bağlamsal teknik sorular sorar ve süreç sonunda 5 eksenli yetkinlik radarıyla indirilebilir PDF performans karnesi üretir.

---

## Öne Çıkan Özellikler

* **ATS Uyumluluk Analizi:** Yüklenen PDF CV ile iş ilanı metnini karşılaştırarak yüzdelik ATS skoru, eşleşen yetkinlikler, mülakatta test edilecek eksik alanlar ve ön değerlendirme özeti üretir.
* **İlana Göre Akıllı GitHub Portföy Taraması (Harici Ajan Aracı):** CV içerisindeki GitHub bağlantısını veya kullanıcı adını otomatik tespit eder. GitHub Public API üzerinden son 30 herkese açık repoyu çeker (fork'ları eler); programlama dili, teknoloji eş anlamlıları (ör. *Java ↔ Spring*, *C# ↔ .NET*, *Python ↔ FastAPI/ML*), proje adı, açıklama ve `topics` etiketlerine göre ilanla en alakalı ilk **6 projeyi** puanlayıp sıralar (eşitlik durumunda yıldız sayısı ve güncellik baz alınır). Eşleşen kartlarda **`İlanla İlgili`** etiketi gösterilir ve bu projeler doğrudan mülakat bağlamına aktarılır.
* **3 Kademeli Zorluk Seviyesi Seçici:** Adayın hedefine göre **Stajyer / Junior**, **Mid-Level** veya **Senior** modu seçilebilir. Seçilen seviye hem sorulan ilk sorunun ve takip sorularının derinliğini hem de mülakat sonu puanlama kriterlerini dinamik olarak belirler.
* **Bağlamsal Teknik Mülakat Simülatörü:** LangChain oturum belleği ve Groq (`qwen/qwen3.8-27b`) modeliyle adayın gerçek projelerine ve cevaplarının derinliğine göre takip soruları sorar.
* **5 Eksenli Performans Radarı:** Mülakat bitiminde adayı seçilen zorluk seviyesinin beklentilerine göre *Teknik Derinlik, Problem Çözme, Mimari Bilgi, İletişim* ve *Pozisyon Uyumu* boyutlarında 100 üzerinden puanlayıp interaktif Recharts radar grafiğinde görselleştirir.
* **Türkçe Karakter Destekli PDF Karne:** ATS skoru, genel değerlendirme, güçlü yönler, geliştirme alanları, GitHub özeti ve pozisyona özel CV iyileştirme önerilerini tek tıkla indirilebilir A4 PDF raporu olarak oluşturur.
* **Sade ve Aydınlık SaaS Arayüzü:** Açık tema (`#FAFAF8` sıcak zemin), `Plus Jakarta Sans` ve `JetBrains Mono` tipografisiyle odaklı, modern bir kullanıcı deneyimi sunar.

---

## Teknoloji Yığını

| Katman | Teknolojiler |
| :--- | :--- |
| **Backend** | Python, FastAPI, Uvicorn, Pydantic |
| **Yapay Zeka & Ajan** | LangChain, Groq API (`qwen/qwen3.8-27b`) |
| **Belge & Dış Veri Araçları** | PyMuPDF (`pymupdf`), GitHub Public REST API (`requests`) |
| **Frontend** | React, Vite, Tailwind CSS v4 |
| **Görselleştirme & İkonlar** | Recharts, Lucide React |

---

## Proje Yapısı

```text
mulakat-kocu/
├── backend/
│   ├── main.py                # FastAPI sunucusu, zorluk profilleri, oturum yönetimi ve REST endpoint'leri
│   ├── tools.py               # PDF okuma, ilana göre GitHub repo sıralama ve HTML-to-PDF karne motoru
│   ├── requirements.txt       # Python bağımlılıkları
│   └── .env                   # GROQ_API_KEY (GitHub'a yüklenmez)
├── frontend/
│   ├── index.html             # Uygulama giriş noktası ve font tanımları
│   ├── vite.config.js         # Vite ve Tailwind v4 yapılandırması
│   ├── package.json           # Node.js bağımlılıkları
│   └── src/
│       ├── App.jsx            # Ana uygulama akışı, zorluk seçici ve sekme yönetimi
│       ├── index.css          # Tema ve tipografi stilleri
│       └── components/
│           ├── AtsGithubDashboard.jsx   # ATS skoru, rozetler ve "İlanla İlgili" etiketli GitHub kartları
│           ├── InterviewChat.jsx        # Canlı teknik mülakat sohbet arayüzü
│           └── ReportView.jsx           # 5 eksenli radar grafiği ve PDF karne indirme
├── .gitignore
└── README.md
```

---

## API Endpoint'leri

| Metod | Endpoint | Açıklama |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Servis sağlık durumunu ve aktif modeli döndürür. |
| `POST` | `/api/start` | PDF CV, iş ilanı, opsiyonel GitHub kullanıcı adı ve `difficulty` (`junior` \| `mid` \| `senior`, varsayılan `junior`) bilgisini alır; ATS/GitHub analizini ve ilk mülakat sorusunu üretir. |
| `POST` | `/api/chat` | Oturum geçmişini koruyarak adayın cevabına ve seçili zorluk seviyesine göre yeni teknik takip sorusu döndürür. |
| `POST` | `/api/finish` | Mülakatı sonlandırır; seçilen seviyeye uygun 5 eksenli performans değerlendirmesini ve PDF karne verisini oluşturur. |
| `GET` | `/api/report/{session_id}/pdf` | Oluşturulan mülakat değerlendirme karnesini PDF dosyası olarak indirir. |

---

## Kurulum ve Çalıştırma

### Gereksinimler
* Python 3.10+
* Node.js 20+
* Ücretsiz [Groq API Anahtarı](https://console.groq.com/)

### 1. Projeyi Klonlayın
```bash
git clone https://github.com/sevvalsuaktas/akilli-mulakat-kocu
cd mulakat-kocu
```

### 2. Backend Kurulumu (FastAPI)
```bash
# Sanal ortam oluşturun ve aktif edin
python -m venv venv

# Windows:
venv\Scripts\activate
# macOS / Linux:
source venv/bin/activate

# Bağımlılıkları kurun
pip install -r backend/requirements.txt
```

`backend/` klasörü içinde `.env` adında bir dosya oluşturup Groq API anahtarınızı ekleyin:
```env
GROQ_API_KEY=gsk_senin_api_anahtarin
```

Backend sunucusunu başlatın:
```bash
cd backend
uvicorn main:app --reload
```
API dokümantasyonuna (Swagger UI) `http://127.0.0.1:8000/docs` adresinden ulaşabilirsiniz.

### 3. Frontend Kurulumu (React + Vite)
Yeni bir terminal açarak `frontend` dizinine geçin ve uygulamayı başlatın:
```bash
cd frontend
npm install
npm run dev
```
Uygulama `http://localhost:5173` adresinde açılacaktır.

---

## Canlıya Alma (Deployment) Yapılandırması

Proje, backend ve frontend bağımsız dağıtılacak şekilde hazırlanmıştır (ör. **Render** + **Vercel**):
* **Backend (`backend/`):** Start komutu `uvicorn main:app --host 0.0.0.0 --port $PORT`; gerekli ortam değişkeni `GROQ_API_KEY`.
* **Frontend (`frontend/`):** Build komutu `npm run build`, çıktı dizini `dist`; gerekli ortam değişkeni `VITE_API_URL` *(sonunda `/` olmadan canlı backend adresi)*.

---

## Notlar
* API anahtarları ve test amacıyla kullanılan PDF özgeçmişler `.gitignore` üzerinden versiyon kontrolü dışında tutulmaktadır.
* Groq ücretsiz katmanındaki dakika başına token sınırlarına karşı istek optimizasyonu ve kullanıcı dostu hız limiti (HTTP 429) yönetimi uygulanmıştır.
* Oturum verileri bellekte (RAM) tutulur; sunucu yeniden başladığında mevcut aktif oturumlar sıfırlanır.