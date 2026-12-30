import json
import re
import uuid
from typing import Optional
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
from langchain_groq import ChatGroq
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
from tools import (
    cv_oku_bytes,
    ilan_hazirla,
    github_kullanici_bul,
    github_analiz_et,
    pdf_rapor_olustur,
)

load_dotenv()

MODEL_ADI = "qwen/qwen3.8-27b"

ZORLUK_PROFILLERI = {
    "junior": {
        "etiket": "Stajyer / Junior",
        "talimat": (
            "Aday STAJYER / JUNIOR seviyesindedir. "
            "Temel programlama, OOP, veri yapıları, CRUD mantığı ve adayın projelerinde neyi neden seçtiği üzerine odaklan. "
            "Aşırı derin sistem tasarımı, düşük seviyeli bellek/threading veya kıdemli mimari tuzakları SORMA. "
            "Soru dilin anlaşılır, destekleyici ve temel yetkinliği ölçen düzeyde olsun."
        ),
    },
    "mid": {
        "etiket": "Mid-Level",
        "talimat": (
            "Aday MID-LEVEL seviyesindedir. "
            "Pratik uygulama deneyimi, hata ayıklama (debugging), temiz kod, temel mimari kararlar ve API/veritabanı kullanımı üzerine dengeli sorular sor. "
            "Ne çok yüzeysel ne de aşırı niş/akademik sorular üret."
        ),
    },
    "senior": {
        "etiket": "Senior",
        "talimat": (
            "Aday SENIOR seviyesindedir. "
            "Sistem tasarımı, ölçeklenebilirlik, performans optimizasyonu, eşzamanlılık (concurrency), güvenlik ve mimari trade-off'lar üzerine derin ve zorlayıcı teknik sorular sor."
        ),
    },
}

app = FastAPI(title="Akıllı Mülakat ve CV Koçu API", version="2.0.0")

# react uygulamasinin api'ye erisebilmesi icin cors ayari
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://akilli-mulakat-kocu.vercel.app",
        "http://localhost:5173",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# oturumlari bellekte tutan sozluk
SESSIONS: dict = {}


class ChatRequest(BaseModel):
    session_id: str
    message: str


class FinishRequest(BaseModel):
    session_id: str


def json_ayikla(metin: str) -> dict | None:
    # model ciktisindaki <think> veya markdown kod bloklarini temizleyip json parse eder
    temiz = re.sub(r"<think>.*?</think>", "", metin, flags=re.DOTALL).strip()
    temiz = re.sub(r"^```(?:json)?\s*|\s*```$", "", temiz, flags=re.IGNORECASE).strip()
    try:
        return json.loads(temiz)
    except json.JSONDecodeError:
        eslesme = re.search(r"\{.*\}", temiz, flags=re.DOTALL)
        if eslesme:
            try:
                return json.loads(eslesme.group(0))
            except json.JSONDecodeError:
                return None
    return None


def groq_hatasi_kontrol(e: Exception):
    if "429" in str(e) or "rate_limit" in str(e).lower():
        raise HTTPException(
            status_code=429,
            detail="Groq ücretsiz dakika limitine ulaşıldı. Lütfen 15-20 saniye bekleyip tekrar deneyin.",
        )
    raise HTTPException(status_code=500, detail=f"AI servis hatası: {e}")


@app.get("/api/health")
def health_check():
    return {"status": "ok", "model": MODEL_ADI}


@app.post("/api/start")
async def start_interview(
    cv_file: UploadFile = File(...),
    job_description: str = Form(...),
    github_username: Optional[str] = Form(None),
    difficulty: str = Form("junior"),
):
    if not cv_file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Lütfen sadece PDF formatında CV yükleyin.")
    if not job_description.strip():
        raise HTTPException(status_code=400, detail="İş ilanı metni boş bırakılamaz.")

    pdf_bytes = await cv_file.read()
    cv_metni = cv_oku_bytes(pdf_bytes)
    ilan_metni = ilan_hazirla(job_description)

    tespit_edilen_gh = (github_username or "").strip() or github_kullanici_bul(cv_metni)
    github_veri = (
        github_analiz_et(tespit_edilen_gh, ilan_metni)
        if tespit_edilen_gh
        else {"durum": "yok", "mesaj": "CV içinde GitHub profili tespit edilmedi.", "ozet_metin": "", "repolar": [], "diller": {}}
    )

    seviye = ZORLUK_PROFILLERI.get(difficulty, ZORLUK_PROFILLERI["mid"])
    ats_prompt = f"""
Aşağıdaki CV, GitHub özeti ve iş ilanını analiz et.
SADECE geçerli bir JSON objesi döndür, başka hiçbir açıklama veya markdown ekleme.

--- CV ---
{cv_metni[:3500]}

--- GITHUB REPOLARI ---
{github_veri.get('ozet_metin', 'Yok')[:1000]}

--- İŞ İLANI ---
{ilan_metni[:1500]}

--- HEDEF ZORLUK SEVİYESİ ({seviye['etiket']}) ---
{seviye['talimat']}

İstenen JSON şeması:
{{
  "ats_skoru": 78,
  "eslesen_yetkinlikler": ["Java", "Spring Boot"],
  "eksik_yetkinlikler": ["Docker", "Kubernetes"],
  "kisa_ozet": "CV ile ilan arasındaki uyumu özetleyen 2 net Türkçe cümle.",
  "ilk_soru": "Kısa bir selamlamanın ardından adayın CV'sindeki veya GitHub repolarındaki gerçek bir projeyi iş ilanıyla bağdaştıran TEK bir teknik mülakat sorusu."
}}
"""
    try:
        ats_llm = ChatGroq(model=MODEL_ADI, temperature=0.3, max_tokens=650)
        ats_ham = ats_llm.invoke([HumanMessage(content=ats_prompt)]).content
    except Exception as e:
        groq_hatasi_kontrol(e)

    ats_veri = json_ayikla(ats_ham) or {
        "ats_skoru": 72,
        "eslesen_yetkinlikler": ["CV Analiz Edildi"],
        "eksik_yetkinlikler": ["Mülakatta Test Edilecek"],
        "kisa_ozet": "CV ve iş ilanı incelendi, teknik mülakata başlanabilir.",
        "ilk_soru": "Merhaba! CV'nizi ve başvurduğunuz ilanı inceledim. Özgeçmişinizde yer alan en kritik teknik projeden ve üstlendiğiniz rolden bahseder misiniz?",
    }

    sistem_talimati = f"""
Sen bir teknik mülakatçı ve kariyer koçusun.
Aşağıda adayın CV'si, GitHub projeleri, başvurduğu iş ilanı ve hedef zorluk seviyesi yer alıyor.

--- ZORLUK SEVİYESİ: {seviye['etiket']} ---
{seviye['talimat']}

--- ADAYIN CV'Sİ ---
{cv_metni[:3500]}

--- GITHUB PROJELERİ ---
{github_veri.get('ozet_metin', 'Yok')[:1000]}

--- İŞ İLANI ---
{ilan_metni[:1500]}

KURALLAR:
1. Kesinlikle yukarıdaki ZORLUK SEVİYESİ sınırları içinde kal.
2. Her seferinde SADECE TEK BİR teknik soru sor ve yanıtlarını kısa, net tut (en fazla 4-5 cümle).
3. Mümkünse adayın GitHub repolarından veya CV projelerinden somut referanslar ver.
4. Adayın cevabı yüzeysel kalırsa aynı seviyede açıklayıcı bir takip sorusu sor; tatmin ediciyse yeni bir konuya geç.
"""
    
    ilk_soru = ats_veri.get("ilk_soru", "Merhaba, mülakata hazırsanız ilk projenizden bahseder misiniz?")
    session_id = str(uuid.uuid4())

    SESSIONS[session_id] = {
        "bellek": [
            SystemMessage(content=sistem_talimati),
            HumanMessage(content="Merhaba, mülakata hazırım."),
            AIMessage(content=ilk_soru),
        ],
        "ats": ats_veri,
        "github": github_veri,
        "rapor": None,
        "pdf_bytes": None,
        "aktif": True,
        "zorluk": seviye["etiket"],
    }

    return {
        "session_id": session_id,
        "ats": ats_veri,
        "github": github_veri,
        "first_question": ilk_soru,
    }


@app.post("/api/chat")
async def chat_interview(req: ChatRequest):
    oturum = SESSIONS.get(req.session_id)
    if not oturum:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı. Lütfen yeni bir mülakat başlatın.")
    if not oturum["aktif"]:
        raise HTTPException(status_code=400, detail="Bu mülakat zaten sonlandırılmış.")

    oturum["bellek"].append(HumanMessage(content=req.message))
    try:
        llm = ChatGroq(model=MODEL_ADI, temperature=0.7, max_tokens=450)
        ajan_cevabi = llm.invoke(oturum["bellek"]).content
    except Exception as e:
        oturum["bellek"].pop()
        groq_hatasi_kontrol(e)

    oturum["bellek"].append(AIMessage(content=ajan_cevabi))
    return {"reply": ajan_cevabi}


@app.post("/api/finish")
async def finish_interview(req: FinishRequest):
    oturum = SESSIONS.get(req.session_id)
    if not oturum:
        raise HTTPException(status_code=404, detail="Oturum bulunamadı.")

    zorluk_etiketi = oturum.get("zorluk", "Mid-Level")
    rapor_istegi = (
        f"Mülakatı bitir. Adayı '{zorluk_etiketi}' seviyesi beklentilerine göre adil biçimde değerlendir ve SADECE geçerli bir JSON döndür (ekstra metin yazma)."
        """JSON şeması:
    {
    "genel_skor": 82,
    "radar": {
        "teknik_derinlik": 80,
        "problem_cozme": 78,
        "mimari_bilgi": 85,
        "iletisim": 88,
        "pozisyon_uyumu": 79
    },
    "ozet": "Adayın genel performansını özetleyen 3 cümlelik değerlendirme.",
    "guclu_yonler": ["Madde 1", "Madde 2", "Madde 3"],
    "gelistirme_alanlari": ["Madde 1", "Madde 2"],
    "cv_onerileri": ["İlana özel somut CV iyileştirme önerisi 1", "Öneri 2"]
    }"""
    ) 

    oturum["bellek"].append(HumanMessage(content=rapor_istegi))
    try:
        rapor_llm = ChatGroq(model=MODEL_ADI, temperature=0.3, max_tokens=850)
        rapor_ham = rapor_llm.invoke(oturum["bellek"]).content
    except Exception as e:
        oturum["bellek"].pop()
        groq_hatasi_kontrol(e)

    rapor_veri = json_ayikla(rapor_ham) or {
        "genel_skor": 75,
        "radar": {
            "teknik_derinlik": 75,
            "problem_cozme": 75,
            "mimari_bilgi": 75,
            "iletisim": 80,
            "pozisyon_uyumu": 75,
        },
        "ozet": rapor_ham[:400],
        "guclu_yonler": ["Mülakata aktif katılım"],
        "gelistirme_alanlari": ["Daha derin teknik örnekler eklenebilir"],
        "cv_onerileri": ["İlandaki anahtar teknolojileri projelerle ilişkilendirin"],
    }

    oturum["rapor"] = rapor_veri
    oturum["pdf_bytes"] = pdf_rapor_olustur(oturum["ats"], rapor_veri, oturum["github"])
    oturum["aktif"] = False

    return {"report": rapor_veri}


@app.get("/api/report/{session_id}/pdf")
def download_pdf(session_id: str):
    oturum = SESSIONS.get(session_id)
    if not oturum or not oturum.get("pdf_bytes"):
        raise HTTPException(status_code=404, detail="PDF karne henüz oluşturulmamış.")

    return Response(
        content=oturum["pdf_bytes"],
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="mulakat_karnesi.pdf"'},
    )