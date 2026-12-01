import streamlit as st
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
from tools import cv_oku_bytes, ilan_hazirla

load_dotenv()

st.set_page_config(page_title="Akıllı Mülakat ve CV Koçu", page_icon="🎯", layout="wide")
st.title("🎯 Akıllı Mülakat ve CV Koçu Ajanı")
st.caption("CV'nizi ve hedeflediğiniz iş ilanını analiz ederek size özel teknik mülakat simülasyonu uygular.")

# Oturum belleğini (Session State) başlat
if "bellek" not in st.session_state:
    st.session_state.bellek = []
if "mesajlar" not in st.session_state:
    st.session_state.mesajlar = []
if "mulakat_aktif" not in st.session_state:
    st.session_state.mulakat_aktif = False

# Sol Menü: Belge Yükleme ve Kontroller
with st.sidebar:
    st.header("📄 Başvuru Bilgileri")
    yuklenen_cv = st.file_uploader("CV Yükle (PDF)", type=["pdf"])
    ilan_input = st.text_area(
        "İş İlanı Metni",
        height=200,
        placeholder="Başvurmak istediğiniz pozisyonun ilan metnini buraya yapıştırın..."
    )

    col1, col2 = st.columns(2)
    baslat_btn = col1.button("Mülakatı Başlat", use_container_width=True, type="primary")
    bitir_btn = col2.button("Bitir & Rapor Al", use_container_width=True, disabled=not st.session_state.mulakat_aktif)

    if baslat_btn:
        if not yuklenen_cv or not ilan_input.strip():
            st.warning("Lütfen hem PDF formatında bir CV yükleyin hem de iş ilanı metnini girin.")
        else:
            with st.spinner("Ajan CV ve ilanı analiz ediyor..."):
                cv_metni = cv_oku_bytes(yuklenen_cv.read())
                ilan_metni = ilan_hazirla(ilan_input)

                sistem_talimati = f"""
Sen kıdemli bir teknik mülakatçı ve kariyer koçusun.
Aşağıda adayın CV'si ve başvurduğu iş ilanı yer alıyor.

--- ADAYIN CV'Sİ ---
{cv_metni}

--- İŞ İLANI ---
{ilan_metni}

GÖREVİN:
1. CV ile iş ilanını karşılaştır, adayın güçlü ve test edilmesi gereken yönlerini belirle.
2. İlk mesajında kısaca kendini tanıt ve CV'deki tecrübelerle ilanı bağdaştıran İLK teknik soruyu sor.
3. Her seferinde SADECE TEK BİR SORU sor ve mesajlarını kısa/net tut.
4. Adayın cevabı yüzeysel kalırsa aynı konuda derinleşen bir takip sorusu sor, iyiyse yeni konuya geç.
5. Rapor istendiğinde yarıda kesilmemesi için en fazla 350-400 kelimeyle; Genel Skor (100 üzerinden), Güçlü Yönler, Geliştirilmesi Gereken Alanlar ve CV İyileştirme Önerileri başlıklarıyla net bir rapor sun.
"""
                st.session_state.bellek = [
                    SystemMessage(content=sistem_talimati),
                    HumanMessage(content="Merhaba, mülakata hazırım. Başlayabiliriz.")
                ]
                llm = ChatGroq(model="qwen/qwen3.8-27b", temperature=0.7, max_tokens=500)
                ilk_cevap = llm.invoke(st.session_state.bellek)

                st.session_state.bellek.append(AIMessage(content=ilk_cevap.content))
                st.session_state.mesajlar = [{"role": "assistant", "content": ilk_cevap.content}]
                st.session_state.mulakat_aktif = True
                st.rerun()

    if bitir_btn and st.session_state.mulakat_aktif:
        with st.spinner("Değerlendirme raporu hazırlanıyor..."):
            st.session_state.bellek.append(
                HumanMessage(content="Mülakatı bitir ve cevaplarıma göre öz, yapılandırılmış değerlendirme raporumu oluştur.")
            )
            rapor_llm = ChatGroq(model="qwen/qwen3.8-27b", temperature=0.5, max_tokens=950)
            rapor = rapor_llm.invoke(st.session_state.bellek)

            st.session_state.mesajlar.append({"role": "assistant", "content": f"### 📊 Mülakat Değerlendirme Raporu\n\n{rapor.content}"})
            st.session_state.mulakat_aktif = False
            st.rerun()

# Ana Ekran: Sohbet Akışı
for mesaj in st.session_state.mesajlar:
    with st.chat_message(mesaj["role"]):
        st.markdown(mesaj["content"])

if st.session_state.mulakat_aktif:
    if kullanici_cevabi := st.chat_input("Cevabınızı buraya yazın..."):
        st.session_state.mesajlar.append({"role": "user", "content": kullanici_cevabi})
        with st.chat_message("user"):
            st.markdown(kullanici_cevabi)

        with st.chat_message("assistant"):
            with st.spinner("Cevabınız değerlendiriliyor..."):
                st.session_state.bellek.append(HumanMessage(content=kullanici_cevabi))
                llm = ChatGroq(model="qwen/qwen3.8-27b", temperature=0.7, max_tokens=500)
                ajan_cevabi = llm.invoke(st.session_state.bellek)
                st.session_state.bellek.append(AIMessage(content=ajan_cevabi.content))
                st.markdown(ajan_cevabi.content)
                st.session_state.mesajlar.append({"role": "assistant", "content": ajan_cevabi.content})
elif not st.session_state.mesajlar:
    st.info("👈 Başlamak için sol menüden PDF formatındaki CV'nizi yükleyin, iş ilanını yapıştırın ve **Mülakatı Başlat** butonuna tıklayın.")