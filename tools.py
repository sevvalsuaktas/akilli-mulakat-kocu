import pymupdf

def cv_oku(pdf_yolu: str) -> str:
    """Verilen yoldaki PDF CV dosyasını okur ve içindeki tüm metni döndürür."""
    try:
        belge = pymupdf.open(pdf_yolu)
        metin = "".join(sayfa.get_text() + "\n" for sayfa in belge)
        belge.close()
        return metin.strip()
    except Exception as e:
        return f"PDF okunurken hata oluştu: {e}"

def cv_oku_bytes(pdf_bytes: bytes) -> str:
    """Arayüzden yüklenen PDF dosyasının byte verisini okur."""
    try:
        belge = pymupdf.open(stream=pdf_bytes, filetype="pdf")
        metin = "".join(sayfa.get_text() + "\n" for sayfa in belge)
        belge.close()
        return metin.strip()
    except Exception as e:
        return f"PDF okunurken hata oluştu: {e}"

def ilan_hazirla(ilan_metni: str) -> str:
    """Kullanıcının yapıştırdığı iş ilanı metnini temizler."""
    return " ".join(ilan_metni.split())