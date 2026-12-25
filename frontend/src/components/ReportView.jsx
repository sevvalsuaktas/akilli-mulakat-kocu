import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from "recharts";
import { Download, Award, Check, Wrench, FileText } from "lucide-react";

export default function ReportView({ report, atsScore, pdfUrl }) {
  if (!report) {
    return (
      <div className="bg-white border border-stone-200/90 rounded-2xl p-14 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)] animate-soft">
        <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-500 flex items-center justify-center mx-auto mb-4">
          <Award className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-stone-900">
          Karne Henüz Hazırlanmadı
        </h3>
        <p className="text-sm text-stone-500 mt-2 max-w-md mx-auto leading-relaxed">
          Mülakat sekmesinde birkaç soruyu yanıtladıktan sonra sağ üstteki{" "}
          <span className="text-stone-900 font-medium">Bitir ve Karne Al</span>{" "}
          butonuna bastığınızda 5 eksenli performans grafiğiniz ve PDF karneniz burada
          oluşturulacaktır.
        </p>
      </div>
    );
  }

  const radarObj = report.radar || {};
  const radarData = [
    { subject: "Teknik Derinlik", score: radarObj.teknik_derinlik ?? 70 },
    { subject: "Problem Çözme", score: radarObj.problem_cozme ?? 70 },
    { subject: "Mimari Bilgi", score: radarObj.mimari_bilgi ?? 70 },
    { subject: "İletişim", score: radarObj.iletisim ?? 75 },
    { subject: "Pozisyon Uyumu", score: radarObj.pozisyon_uyumu ?? 70 },
  ];

  return (
    <div className="space-y-6 animate-soft">
      {/* ust satir: radar + ozet ve pdf */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-stone-200/90 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <h3 className="text-base font-semibold text-stone-900">
            Yetkinlik Radarı
          </h3>
          <p className="text-xs text-stone-500 mt-0.5 mb-4">
            Mülakat cevaplarınızdan elde edilen 5 eksenli performans dağılımı
          </p>
          <div className="w-full h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="74%" data={radarData}>
                <PolarGrid stroke="#e7e5e4" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: "#44403c", fontSize: 12, fontWeight: 500 }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tick={{ fill: "#a8a29e", fontSize: 10 }}
                />
                <Radar
                  name="Puan"
                  dataKey="score"
                  stroke="#0f766e"
                  strokeWidth={2}
                  fill="#0f766e"
                  fillOpacity={0.18}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #e7e5e4",
                    borderRadius: "12px",
                    color: "#1c1917",
                    fontSize: "13px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-stone-200/90 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col justify-between gap-6">
          <div>
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="bg-[#FAFAF8] border border-stone-200/80 rounded-xl p-4">
                <span className="text-xs font-medium text-stone-500">
                  Mülakat Skoru
                </span>
                <div className="text-3xl font-bold text-stone-900 font-mono mt-1">
                  {report.genel_skor ?? 0}
                  <span className="text-sm text-stone-400 font-normal">/100</span>
                </div>
              </div>
              <div className="bg-[#FAFAF8] border border-stone-200/80 rounded-xl p-4">
                <span className="text-xs font-medium text-stone-500">
                  ATS CV Uyumu
                </span>
                <div className="text-3xl font-bold text-teal-700 font-mono mt-1">
                  %{atsScore ?? 0}
                </div>
              </div>
            </div>

            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
              Genel Değerlendirme
            </h4>
            <p className="text-sm text-stone-700 leading-relaxed">
              {report.ozet}
            </p>
          </div>

          <a
            href={pdfUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-800 text-white text-sm font-medium py-3 px-5 rounded-xl transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>PDF Mülakat Karnesini İndir</span>
          </a>
        </div>
      </div>

      {/* alt satir: 3 sutunlu detaylar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-stone-200/90 rounded-2xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-2 text-stone-900 font-semibold text-sm mb-3.5">
            <span className="w-6 h-6 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
              <Check className="w-3.5 h-3.5" />
            </span>
            <span>Güçlü Yönler</span>
          </div>
          <ul className="space-y-2.5 text-sm text-stone-600 leading-relaxed">
            {(report.guclu_yonler || []).map((item, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-600 mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-stone-200/90 rounded-2xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-2 text-stone-900 font-semibold text-sm mb-3.5">
            <span className="w-6 h-6 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <Wrench className="w-3.5 h-3.5" />
            </span>
            <span>Geliştirme Alanları</span>
          </div>
          <ul className="space-y-2.5 text-sm text-stone-600 leading-relaxed">
            {(report.gelistirme_alanlari || []).map((item, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-stone-200/90 rounded-2xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-2 text-stone-900 font-semibold text-sm mb-3.5">
            <span className="w-6 h-6 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center">
              <FileText className="w-3.5 h-3.5" />
            </span>
            <span>CV İyileştirme Önerileri</span>
          </div>
          <ul className="space-y-2.5 text-sm text-stone-600 leading-relaxed">
            {(report.cv_onerileri || []).map((item, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-stone-400 mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}