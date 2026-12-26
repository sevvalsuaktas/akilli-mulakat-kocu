import {
  GitBranch,
  ArrowUpRight,
  Star,
  ArrowRight,
  Check,
  Minus,
} from "lucide-react";

export default function AtsGithubDashboard({ ats, github, onGoToInterview }) {
  const score = Math.min(100, Math.max(0, Number(ats?.ats_skoru || 0)));
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const scoreTone =
    score >= 75
      ? { stroke: "#0f766e", text: "text-teal-700", bg: "bg-teal-50", label: "Güçlü Uyum" }
      : score >= 50
      ? { stroke: "#b45309", text: "text-amber-700", bg: "bg-amber-50", label: "Orta Uyum" }
      : { stroke: "#be123c", text: "text-rose-700", bg: "bg-rose-50", label: "Geliştirilmeli" };

  const diller = github?.diller ? Object.entries(github.diller) : [];

  return (
    <div className="space-y-6 animate-soft">
      {/* ust satir: ats skoru + on degerlendirme */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* ats halka karti */}
        <div className="lg:col-span-4 bg-white border border-stone-200/90 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col items-center justify-between">
          <div className="w-full flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
              ATS Uyumu
            </span>
            <span
              className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${scoreTone.bg} ${scoreTone.text}`}
            >
              {scoreTone.label}
            </span>
          </div>

          <div className="relative flex items-center justify-center my-3">
            <svg className="w-36 h-36 -rotate-90">
              <circle
                cx="72"
                cy="72"
                r={radius}
                stroke="#f5f5f4"
                strokeWidth="9"
                fill="transparent"
              />
              <circle
                cx="72"
                cy="72"
                r={radius}
                stroke={scoreTone.stroke}
                strokeWidth="9"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold tracking-tight text-stone-900 font-mono">
                %{score}
              </span>
              <span className="text-[11px] text-stone-400 mt-0.5">
                ilan eşleşmesi
              </span>
            </div>
          </div>

          <button
            onClick={onGoToInterview}
            className="mt-4 w-full flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-800 text-white text-sm font-medium py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
          >
            <span>Mülakata Başla</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* ozet ve yetkinlikler */}
        <div className="lg:col-span-8 bg-white border border-stone-200/90 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col justify-between gap-6">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
              Ön Değerlendirme Özeti
            </h2>
            <p className="text-stone-700 leading-relaxed text-[15px]">
              {ats?.kisa_ozet || "CV ve iş ilanı eşleştirmesi tamamlandı."}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-stone-100">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-500 mb-3">
                <span className="w-4 h-4 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center">
                  <Check className="w-3 h-3" />
                </span>
                <span>Eşleşen Yetkinlikler</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ats?.eslesen_yetkinlikler?.length > 0 ? (
                  ats.eslesen_yetkinlikler.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium bg-teal-50/70 text-teal-800 border border-teal-200/60"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-stone-400">Belirtilmedi</span>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-500 mb-3">
                <span className="w-4 h-4 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center">
                  <Minus className="w-3 h-3" />
                </span>
                <span>Mülakatta Test Edilecekler</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ats?.eksik_yetkinlikler?.length > 0 ? (
                  ats.eksik_yetkinlikler.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium bg-stone-100 text-stone-700 border border-stone-200/80"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-stone-400">Eksik tespit edilmedi</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* alt satir: github analizi */}
      <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-100">
          <div className="flex items-center gap-3.5">
            {github?.avatar_url ? (
              <img
                src={github.avatar_url}
                alt={github.kullanici}
                className="w-11 h-11 rounded-full border border-stone-200 object-cover"
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-stone-100 border border-stone-200 flex items-center justify-center">
                <GitBranch className="w-5 h-5 text-stone-500" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-stone-900">
                  GitHub Portföy Taraması
                </h3>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 border border-stone-200/80">
                  Canlı API
                </span>
              </div>
              <p className="text-xs text-stone-500 mt-0.5">
                {github?.durum === "ok"
                  ? `@${github.kullanici} · ${github.toplam_repo} açık repo · ${github.takipci || 0} takipçi`
                  : github?.mesaj || "GitHub profili bulunamadı."}
              </p>
            </div>
          </div>

          {github?.durum === "ok" && (
            <a
              href={github.profil_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-700 hover:text-stone-950 bg-stone-50 hover:bg-stone-100 border border-stone-200 px-3.5 py-2 rounded-xl transition-colors"
            >
              <span>GitHub Profilini Aç</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        {github?.durum === "ok" ? (
          <div className="mt-5 space-y-5">
            {diller.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-stone-400 mr-1">Kullanılan Diller:</span>
                {diller.map(([dil, adet]) => (
                  <span
                    key={dil}
                    className="inline-flex items-center gap-1.5 text-xs font-mono bg-stone-50 text-stone-700 px-2.5 py-1 rounded-md border border-stone-200/80"
                  >
                    <span>{dil}</span>
                    <span className="text-stone-400">{adet}</span>
                  </span>
                ))}
              </div>
            )}

            {github.repolar?.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {github.repolar.map((repo, idx) => (
                  <a
                    key={idx}
                    href={repo.link}
                    target="_blank"
                    rel="noreferrer"
                    className="group bg-[#FAFAF8] hover:bg-white border border-stone-200/80 hover:border-stone-300 hover:shadow-sm rounded-xl p-4 transition-all flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-semibold text-sm text-stone-900 group-hover:text-teal-700 transition-colors truncate">
                          {repo.ad}
                        </h4>
                        <ArrowUpRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-stone-700 shrink-0 mt-0.5 transition-colors" />
                      </div>
                      <p className="text-xs text-stone-500 mt-1.5 line-clamp-2 leading-relaxed">
                        {repo.aciklama}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-xs text-stone-500 pt-2.5 border-t border-stone-200/60">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-stone-600">
                          {repo.dil}
                        </span>
                        {repo.ilgili && (
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200/70">
                            İlanla İlgili
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                        <Star className="w-3 h-3 text-amber-500" />
                        {repo.yildiz}
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-sm text-stone-500">
                Bu hesapta herkese açık orijinal repo bulunamadı.
              </p>
            )}
          </div>
        ) : (
          <div className="mt-4 text-sm text-stone-500 bg-stone-50 border border-stone-200/70 rounded-xl p-4">
            {github?.mesaj || "CV içinde GitHub adresi bulunamadığı için yalnızca özgeçmiş verisi kullanılıyor."}
          </div>
        )}
      </div>
    </div>
  );
}