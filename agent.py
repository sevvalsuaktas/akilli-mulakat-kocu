from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
from tools import cv_oku, ilan_hazirla

load_dotenv()

# 1. Dil Modelini (Beyin) Başlat
llm = ChatGroq(model="qwen/qwen3.8-27b", temperature=0.7, max_tokens=600)

# 2. Araçlarla Verileri Al
cv_metni = cv_oku("ornek_cv.pdf")

ornek_ilan = """
Junior Backend Developer arıyoruz.
Aranan Nitelikler:
- Java veya Python ile REST API geliştirme tecrübesi
- İlişkisel veritabanları (PostgreSQL veya MySQL) bilgisi
- Git ve takım çalışmasına yatkınlık
- Temel sistem yönetimi veya Linux bilgisi artı puandır.
"""
ilan_metni = ilan_hazirla(ornek_ilan)

# 3. Ajanın Rolü ve Kuralları (System Prompt)
sistem_talimati = f"""
Sen kıdemli bir teknik mülakatçı ve kariyer koçusun.
Aşağıda adayın CV'si ve başvurduğu iş ilanı yer alıyor.

--- ADAYIN CV'Sİ ---
{cv_metni}

--- İŞ İLANI ---
{ilan_metni}

GÖREVİN:
1. Önce CV ile iş ilanını karşılaştır. Adayın güçlü olduğu ve ilana göre eksik/test edilmesi gereken noktaları zihninde belirle.
2. Mülakatı başlatırken kısaca kendini tanıt ve CV'deki projelerinden/stajlarından biriyle ilanı bağdaştıran İLK teknik soruyu sor.
3. Her seferinde SADECE TEK BİR SORU sor.
4. Adayın verdiği cevabı analiz et; cevabı eksikse veya yüzeysel kaldıysa aynı konuda derinleşen bir takip sorusu (follow-up) sor, iyiyse bir sonraki konuya geç.
5. Kullanıcı 'bitir' yazarsa mülakatı sonlandır ve şu başlıklarla detaylı bir rapor sun:
   - Genel Skor (100 üzerinden)
   - Güçlü Yönler
   - Geliştirilmesi Gereken Alanlar
   - CV İyileştirme Önerileri
"""

# 4. Kısa Süreli Bellek (Konuşma Geçmişi)
bellek = [
    SystemMessage(content=sistem_talimati),
    HumanMessage(content="Merhaba, mülakata hazırım. Başlayabiliriz.")
]

print("Mülakat Koçu başlatılıyor... (Çıkmak ve rapor almak için 'bitir' yazabilirsin)\n")

# İlk soruyu al
ilk_cevap = llm.invoke(bellek)
bellek.append(AIMessage(content=ilk_cevap.content))
print(f"Mülakatçı:\n{ilk_cevap.content}\n")

# 5. Mülakat Döngüsü
while True:
    aday_cevabi = input("Sen: ")
    
    if aday_cevabi.strip().lower() == "bitir":
        bellek.append(HumanMessage(content="Mülakatı bitir ve şimdiye kadarki cevaplarıma göre detaylı değerlendirme raporumu oluştur."))
        rapor = llm.invoke(bellek)
        print(f"\n--- MÜLAKAT DEĞERLENDİRME RAPORU ---\n{rapor.content}")
        break

    # Adayın cevabını belleğe ekle ve yeni soruyu üret
    bellek.append(HumanMessage(content=aday_cevabi))
    ajan_cevabi = llm.invoke(bellek)
    bellek.append(AIMessage(content=ajan_cevabi.content))
    
    print(f"\nMülakatçı:\n{ajan_cevabi.content}\n")