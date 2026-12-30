import io
import re
import html
from datetime import datetime
import requests
import pymupdf
import os


def cv_oku_bytes(pdf_bytes: bytes) -> str:
    # yuklenen pdf dosyasinin byte verisinden metni cikarir
    try:
        belge = pymupdf.open(stream=pdf_bytes, filetype="pdf")
        metin = "".join(sayfa.get_text() + "\n" for sayfa in belge)
        belge.close()
        return metin.strip()
    except Exception as e:
        return f"pdf okunurken hata olustu: {e}"


def ilan_hazirla(ilan_metni: str) -> str:
    # is ilani metnindeki fazla bosluklari temizler
    return " ".join(ilan_metni.split())


def github_kullanici_bul(cv_metni: str) -> str | None:
    # cv icinden github url veya 'github: kullanici' ifadesini yakalar
    url_eslesme = re.search(
        r"(?:https?://)?(?:www\.)?github\.com/([A-Za-z0-9-]+)",
        cv_metni,
        re.IGNORECASE,
    )
    if url_eslesme:
        aday = url_eslesme.group(1)
        if aday.lower() not in {"features", "topics", "explore", "login", "join"}:
            return aday

    etiket_eslesme = re.search(
        r"github\s*[:|/-]\s*@?([A-Za-z0-9-]+)",
        cv_metni,
        re.IGNORECASE,
    )
    if etiket_eslesme:
        return etiket_eslesme.group(1)

    return None

DIL_ESLESME_HARITASI = {
    "python": {"python", "fastapi", "django", "flask", "streamlit", "pandas", "pytorch", "tensorflow", "scikit-learn", "opencv", "ml", "ai", "yapay", "makine", "veri"},
    "java": {"java", "spring", "springboot", "hibernate", "maven", "gradle", "backend", "mikroservis"},
    "c#": {"c#", ".net", "dotnet", "asp.net", "entity", "unity", "backend", "oop"},
    "javascript": {"javascript", "js", "react", "node", "node.js", "next.js", "vue", "express", "frontend", "web"},
    "typescript": {"typescript", "ts", "react", "angular", "next.js", "node.js", "frontend"},
    "jupyter notebook": {"python", "veri", "data", "ml", "ai", "makine", "yapay", "analiz", "model"},
    "c++": {"c++", "cpp", "opencv", "ros", "gomulu", "gömülü", "embedded", "robotik"},
    "kotlin": {"kotlin", "android", "mobil", "mobile"},
    "swift": {"swift", "ios", "mobil", "mobile"},
    "dart": {"dart", "flutter", "mobil", "mobile"},
    "sql": {"sql", "postgresql", "mysql", "oracle", "veritabani", "veritabanı"},
}


def _ilan_kelimeleri(metin: str) -> set[str]:
    # ilan metnindeki teknik terimleri (c#, .net, c++ dahil) koruyarak anahtar kelime kumesi cikarir
    etkisiz = {
        "ve", "ile", "icin", "için", "bir", "bu", "da", "de", "en", "gibi", "olarak",
        "veya", "olan", "the", "and", "for", "with", "from", "that", "this", "are",
        "proje", "project", "uygulama", "sistem", "system", "yazilim", "yazılım", "app",
    }
    alt = metin.lower()
    kelimeler = set()
    for parca in re.findall(r"[a-z0-9çğıöşü+#.]+", alt):
        temiz = parca.strip(".-")
        if len(temiz) >= 2 and temiz not in etkisiz:
            kelimeler.add(temiz)

    for ozel in ("c#", "c++", ".net", "asp.net", "node.js", "next.js", "spring boot", "machine learning", "deep learning"):
        if ozel in alt:
            kelimeler.add(ozel)
    return kelimeler


def github_analiz_et(kullanici_adi: str, ilan_metni: str = "") -> dict:
    # github public api uzerinden repolari ceker ve is ilaniyla en alakali 6 projeyi siralar
    if not kullanici_adi or not kullanici_adi.strip():
        return {"durum": "yok", "mesaj": "GitHub kullanıcı adı bulunamadı.", "ozet_metin": "", "repolar": [], "diller": {}}

    kullanici = kullanici_adi.strip().lstrip("@").split("/")[-1]
    headers = {
    "Accept": "application/vnd.github+json",
    "User-Agent": "MulakatAI-App",
    }

    token = os.getenv("GITHUB_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"

    try:
        profil_resp = requests.get(
            f"https://api.github.com/users/{kullanici}", headers=headers, timeout=8
        )
        if profil_resp.status_code == 404:
            return {"durum": "hata", "mesaj": f"'{kullanici}' GitHub profili bulunamadı.", "ozet_metin": "", "repolar": [], "diller": {}}
        if profil_resp.status_code != 200:
            return {"durum": "hata", "mesaj": "GitHub API geçici olarak yanıt vermedi.", "ozet_metin": "", "repolar": [], "diller": {}}

        profil = profil_resp.json()
        repo_resp = requests.get(
            f"https://api.github.com/users/{kullanici}/repos?sort=updated&per_page=30",
            headers=headers,
            timeout=8,
        )
        ham_repolar = repo_resp.json() if repo_resp.status_code == 200 else []

        ilan_set = _ilan_kelimeleri(ilan_metni)
        aday_repolar = []

        for r in ham_repolar:
            if r.get("fork"):
                continue

            ad = r.get("name", "")
            dil = r.get("language") or "Belirtilmemiş"
            aciklama = (r.get("description") or "Açıklama eklenmemiş").strip()
            yildiz = r.get("stargazers_count", 0)
            link = r.get("html_url", "")
            etiketler = [t.lower() for t in (r.get("topics") or [])]
            guncelleme = r.get("pushed_at") or ""

            # ilanla alaka puanini hesapla
            puan = 0
            if ilan_set:
                dil_alt = dil.lower()
                if dil_alt in ilan_set:
                    puan += 5
                elif dil_alt in DIL_ESLESME_HARITASI:
                    eslesen_dil = DIL_ESLESME_HARITASI[dil_alt] & ilan_set
                    puan += min(4, len(eslesen_dil) * 2)

                for t in etiketler:
                    if t in ilan_set:
                        puan += 3

                ad_parcalari = set(re.findall(r"[a-z0-9çğıöşü]+", ad.lower()))
                puan += len(ad_parcalari & ilan_set) * 2

                aciklama_parcalari = set(re.findall(r"[a-z0-9çğıöşü+#.]+", aciklama.lower()))
                puan += min(4, len(aciklama_parcalari & ilan_set))

            aday_repolar.append(
                {
                    "ad": ad,
                    "dil": dil,
                    "aciklama": aciklama,
                    "yildiz": yildiz,
                    "link": link,
                    "uyum_puani": puan,
                    "ilgili": puan > 0,
                    "guncelleme": guncelleme,
                }
            )

        # once ilan uyumu, sonra yildiz, sonra guncellik sirasina gore ilk 6 repoyu sec
        aday_repolar.sort(key=lambda x: (x["uyum_puani"], x["yildiz"], x["guncelleme"]), reverse=True)
        secilenler = aday_repolar[:6]

        diller = {}
        ozet_satirlari = []
        repolar = []
        for r in secilenler:
            if r["dil"] != "Belirtilmemiş":
                diller[r["dil"]] = diller.get(r["dil"], 0) + 1
            repolar.append(
                {
                    "ad": r["ad"],
                    "dil": r["dil"],
                    "aciklama": r["aciklama"],
                    "yildiz": r["yildiz"],
                    "link": r["link"],
                    "ilgili": r["ilgili"],
                }
            )
            ozet_satirlari.append(f"- {r['ad']} ({r['dil']}): {r['aciklama']}")

        return {
            "durum": "ok",
            "kullanici": kullanici,
            "avatar_url": profil.get("avatar_url", ""),
            "profil_url": profil.get("html_url", f"https://github.com/{kullanici}"),
            "toplam_repo": profil.get("public_repos", len(repolar)),
            "takipci": profil.get("followers", 0),
            "diller": diller,
            "repolar": repolar,
            "ozet_metin": "\n".join(ozet_satirlari) if ozet_satirlari else "Herkese açık orijinal repo bulunamadı.",
        }
    except Exception as e:
        return {"durum": "hata", "mesaj": f"GitHub bağlantı hatası: {e}", "ozet_metin": "", "repolar": [], "diller": {}}


def pdf_rapor_olustur(ats_veri: dict, rapor_veri: dict, github_veri: dict) -> bytes:
    # turkce karakter destekli profesyonel pdf karne uretir
    tarih = datetime.now().strftime("%d.%m.%Y %H:%M")
    e = lambda x: html.escape(str(x))

    eslesen = "".join(
        f"<span class='badge green'>{e(y)}</span> " for y in ats_veri.get("eslesen_yetkinlikler", [])
    ) or "Belirtilmedi"
    eksik = "".join(
        f"<span class='badge red'>{e(y)}</span> " for y in ats_veri.get("eksik_yetkinlikler", [])
    ) or "Yok"

    radar = rapor_veri.get("radar", {})
    radar_etiketleri = [
        ("Teknik Derinlik", radar.get("teknik_derinlik", 0)),
        ("Problem Çözme", radar.get("problem_cozme", 0)),
        ("Mimari Bilgi", radar.get("mimari_bilgi", 0)),
        ("İletişim Netliği", radar.get("iletisim", 0)),
        ("Pozisyon Uyumu", radar.get("pozisyon_uyumu", 0)),
    ]
    radar_satirlari = "".join(
        f"<tr><td>{e(ad)}</td><td style='text-align:right;'><b>{puan} / 100</b></td></tr>"
        for ad, puan in radar_etiketleri
    )

    liste_html = lambda ogeler: "".join(f"<li>{e(i)}</li>" for i in ogeler) or "<li>Veri yok</li>"

    github_blok = ""
    if github_veri and github_veri.get("durum") == "ok":
        repo_listesi = "".join(
            f"<li><b>{e(r['ad'])}</b> ({e(r['dil'])}): {e(r['aciklama'])}</li>"
            for r in github_veri.get("repolar", [])[:5]
        )
        github_blok = f"""
        <h2>GitHub Profil Analizi (@{e(github_veri.get('kullanici', ''))})</h2>
        <ul>{repo_listesi or '<li>Herkese açık repo bulunamadı.</li>'}</ul>
        """

    html_icerik = f"""
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {{ font-family: sans-serif; font-size: 10.5pt; color: #1f2937; line-height: 1.45; }}
        .header {{ background-color: #0f172a; color: white; padding: 16px 20px; border-radius: 8px; }}
        .header h1 {{ margin: 0; font-size: 16pt; }}
        .header p {{ margin: 4px 0 0 0; font-size: 9pt; color: #94a3b8; }}
        .skor-tablo {{ width: 100%; border-collapse: separate; border-spacing: 10px 0; margin: 14px -10px; }}
        .skor-kutu {{ background: #f8fafc; border: 1px solid #cbd5e1; padding: 12px; text-align: center; border-radius: 6px; }}
        .skor-deger {{ font-size: 18pt; font-weight: bold; color: #4f46e5; }}
        h2 {{ color: #0f172a; font-size: 12pt; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-top: 14px; }}
        table.metrik {{ width: 100%; border-collapse: collapse; margin-top: 6px; }}
        table.metrik td {{ border-bottom: 1px solid #e2e8f0; padding: 5px 4px; }}
        .badge {{ display: inline-block; padding: 2px 7px; border-radius: 4px; font-size: 9pt; margin: 2px; }}
        .green {{ background: #dcfce7; color: #166534; }}
        .red {{ background: #fee2e2; color: #991b1b; }}
        ul {{ margin-top: 4px; padding-left: 18px; }}
        li {{ margin-bottom: 4px; }}
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Akıllı Mülakat ve CV Koçu - Değerlendirme Karnesi</h1>
        <p>Oluşturulma Tarihi: {e(tarih)}</p>
      </div>

      <table class="skor-tablo">
        <tr>
          <td class="skor-kutu">
            <div>ATS CV-İlan Uyumu</div>
            <div class="skor-deger">%{ats_veri.get('ats_skoru', 0)}</div>
          </td>
          <td class="skor-kutu">
            <div>Genel Mülakat Skoru</div>
            <div class="skor-deger">{rapor_veri.get('genel_skor', 0)} / 100</div>
          </td>
        </tr>
      </table>

      <h2>Değerlendirme Özeti</h2>
      <p>{e(rapor_veri.get('ozet', ''))}</p>

      <h2>Yetkinlik Bazlı Performans</h2>
      <table class="metrik">{radar_satirlari}</table>

      <h2>ATS Yetkinlik Eşleşmesi</h2>
      <p><b>Eşleşenler:</b> {eslesen}</p>
      <p><b>Eksik / Test Edilen Alanlar:</b> {eksik}</p>

      {github_blok}

      <h2>Güçlü Yönler</h2>
      <ul>{liste_html(rapor_veri.get('guclu_yonler', []))}</ul>

      <h2>Geliştirilmesi Gereken Alanlar</h2>
      <ul>{liste_html(rapor_veri.get('gelistirme_alanlari', []))}</ul>

      <h2>CV İyileştirme Önerileri</h2>
      <ul>{liste_html(rapor_veri.get('cv_onerileri', []))}</ul>
    </body>
    </html>
    """

    buffer = io.BytesIO()
    story = pymupdf.Story(html=html_icerik)
    writer = pymupdf.DocumentWriter(buffer)
    mediabox = pymupdf.paper_rect("a4")
    where = mediabox + (36, 36, -36, -36)

    more = 1
    while more:
        device = writer.begin_page(mediabox)
        more, _ = story.place(where)
        story.draw(device)
        writer.end_page()
    writer.close()

    return buffer.getvalue()