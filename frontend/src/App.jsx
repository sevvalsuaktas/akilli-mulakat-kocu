import { useState } from "react";
import {
  Upload,
  FileText,
  GitBranch,
  Briefcase,
  BarChart2,
  MessageSquare,
  Award,
  RotateCcw,
  Loader2,
  AlertCircle,
  ArrowRight,
  Layers,
} from "lucide-react";
import AtsGithubDashboard from "./components/AtsGithubDashboard";
import InterviewChat from "./components/InterviewChat";
import ReportView from "./components/ReportView";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const DIFFICULTY_OPTIONS = [
  { id: "junior", label: "Stajyer / Junior", desc: "Temel kavramlar ve proje odaklı" },
  { id: "mid", label: "Mid-Level", desc: "Pratik deneyim ve mimari" },
  { id: "senior", label: "Senior", desc: "Ölçeklenebilirlik ve derin teknik" },
];

export default function App() {
  const [cvFile, setCvFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [githubUsername, setGithubUsername] = useState("");
  const [difficulty, setDifficulty] = useState("junior");
  const [sessionId, setSessionId] = useState(null);
  const [atsData, setAtsData] = useState(null);
  const [githubData, setGithubData] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reportData, setReportData] = useState(null);
  const [isInterviewActive, setIsInterviewActive] = useState(false);

  const [activeTab, setActiveTab] = useState("dashboard");
  const [isStarting, setIsStarting] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleStart = async (e) => {
    e.preventDefault();
    if (!cvFile || !jobDescription.trim()) {
      setErrorMsg("Lütfen hem PDF CV dosyanızı yükleyin hem de iş ilanı metnini girin.");
      return;
    }

    setErrorMsg("");
    setIsStarting(true);

    try {
      const formData = new FormData();
      formData.append("cv_file", cvFile);
      formData.append("job_description", jobDescription);
      if (githubUsername.trim()) {
        formData.append("github_username", githubUsername.trim());
      }
      formData.append("difficulty", difficulty);

      const res = await fetch(`${API_BASE}/api/start`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Mülakat başlatılırken bir hata oluştu.");
      }

      setSessionId(data.session_id);
      setAtsData(data.ats);
      setGithubData(data.github);
      setMessages([{ role: "assistant", content: data.first_question }]);
      setReportData(null);
      setIsInterviewActive(true);
      setActiveTab("dashboard");
    } catch (err) {
      setErrorMsg(err.message || "Sunucuya bağlanılamadı. Backend'in çalıştığından emin olun.");
    } finally {
      setIsStarting(false);
    }
  };

  const handleSendMessage = async (text) => {
    setErrorMsg("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setIsSending(true);

    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId, message: text }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Yanıt alınamadı.");
      }

      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setErrorMsg(err.message);
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsSending(false);
    }
  };

  const handleFinish = async () => {
    setErrorMsg("");
    setIsFinishing(true);

    try {
      const res = await fetch(`${API_BASE}/api/finish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Rapor oluşturulamadı.");
      }

      setReportData(data.report);
      setIsInterviewActive(false);
      setActiveTab("report");
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsFinishing(false);
    }
  };

  const handleReset = () => {
    setSessionId(null);
    setAtsData(null);
    setGithubData(null);
    setMessages([]);
    setReportData(null);
    setIsInterviewActive(false);
    setErrorMsg("");
    setActiveTab("dashboard");
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-stone-900">
      {/* ust navigasyon */}
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FAFAF8]/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-stone-900 flex items-center justify-center">
              <Layers className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold tracking-tight text-stone-900 text-[15px]">
              MülakatAI
            </span>
            <span className="hidden sm:inline-block text-xs text-stone-400 border-l border-stone-200 pl-2.5">
              CV & Teknik Mülakat Simülatörü
            </span>
          </div>

          {sessionId && (
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-950 bg-white hover:bg-stone-100 border border-stone-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Yeni Analiz</span>
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {errorMsg && (
          <div className="mb-6 flex items-center gap-2.5 bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl text-sm">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {!sessionId ? (
          /* baslangic ekrani */
          <div className="max-w-2xl mx-auto animate-soft">
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-teal-700 mb-2">
                ATS · GitHub Analizi · Performans Karnesi
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-stone-900 leading-tight">
                Özgeçmişine özel teknik mülakat simülasyonu.
              </h1>
              <p className="text-stone-500 mt-3 text-[15px] leading-relaxed">
                PDF özgeçmişini ve hedef iş ilanını yükle. Sistem GitHub projelerini
                tarayıp ATS uyumunu çıkarsın, ardından pozisyona özel teknik mülakatı
                başlatsın.
              </p>
            </div>

            <form
              onSubmit={handleStart}
              className="bg-white border border-stone-200/90 rounded-2xl p-6 sm:p-8 space-y-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)]"
            >
              {/* pdf yukleme */}
              <div>
                <label className="block text-sm font-medium text-stone-800 mb-2">
                  Özgeçmiş Dosyası (PDF)
                </label>
                <label className="flex flex-col items-center justify-center w-full h-32 border border-dashed border-stone-300 hover:border-stone-500 rounded-xl bg-[#FAFAF8] hover:bg-stone-50 transition-colors cursor-pointer px-4 text-center">
                  {cvFile ? (
                    <div className="flex items-center gap-3 text-stone-900">
                      <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-semibold">{cvFile.name}</p>
                        <p className="text-xs text-stone-500">
                          {(cvFile.size / 1024).toFixed(1)} KB · Değiştirmek için tıklayın
                        </p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-5 h-5 text-stone-400 mb-2" />
                      <p className="text-sm text-stone-700 font-medium">
                        PDF CV dosyanızı seçin veya buraya sürükleyin
                      </p>
                      <p className="text-xs text-stone-400 mt-1">
                        CV içindeki GitHub linki otomatik olarak algılanır
                      </p>
                    </>
                  )}
                  <input
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              {/* opsiyonel github */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-stone-800 mb-2">
                  <GitBranch className="w-4 h-4 text-stone-400" />
                  <span>GitHub Kullanıcı Adı</span>
                  <span className="text-xs text-stone-400 font-normal">(Opsiyonel)</span>
                </label>
                <input
                  type="text"
                  value={githubUsername}
                  onChange={(e) => setGithubUsername(e.target.value)}
                  placeholder="Boş bırakırsanız CV'den otomatik bulunur"
                  className="w-full bg-[#FAFAF8] focus:bg-white border border-stone-200 focus:border-stone-500 focus:outline-none rounded-xl px-4 py-2.5 text-sm text-stone-900 placeholder-stone-400 transition-colors"
                />
              </div>

              {/* is ilani */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-stone-800 mb-2">
                  <Briefcase className="w-4 h-4 text-stone-400" />
                  <span>İş İlanı Metni</span>
                </label>
                <textarea
                  rows={5}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Başvurmak istediğiniz pozisyonun görev tanımı ve aranan niteliklerini buraya yapıştırın..."
                  className="w-full bg-[#FAFAF8] focus:bg-white border border-stone-200 focus:border-stone-500 focus:outline-none rounded-xl px-4 py-3 text-sm text-stone-900 placeholder-stone-400 resize-y transition-colors"
                />
              </div>

              {/* zorluk seviyesi secici */}
              <div>
                <label className="block text-sm font-medium text-stone-800 mb-2">
                  Mülakat Zorluk Seviyesi
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {DIFFICULTY_OPTIONS.map((opt) => {
                    const selected = difficulty === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDifficulty(opt.id)}
                        className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                          selected
                            ? "bg-stone-900 text-white border-stone-900"
                            : "bg-[#FAFAF8] text-stone-800 border-stone-200 hover:border-stone-400"
                        }`}
                      >
                        <div className="text-sm font-semibold">{opt.label}</div>
                        <div
                          className={`text-xs mt-0.5 ${
                            selected ? "text-stone-300" : "text-stone-500"
                          }`}
                        >
                          {opt.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={isStarting}
                className="w-full flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-800 disabled:opacity-60 text-white font-medium text-sm py-3.5 px-6 rounded-xl transition-colors cursor-pointer"
              >
                {isStarting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>CV ve GitHub Analiz Ediliyor...</span>
                  </>
                ) : (
                  <>
                    <span>Analiz Et ve Mülakatı Başlat</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          /* aktif oturum */
          <div className="space-y-6">
            {/* sade segmented sekme cubugu */}
            <div className="inline-flex flex-wrap gap-1 bg-stone-200/60 p-1 rounded-xl">
              <button
                onClick={() => setActiveTab("dashboard")}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                  activeTab === "dashboard"
                    ? "bg-white text-stone-900 shadow-xs"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                <BarChart2 className="w-4 h-4" />
                <span>ATS & GitHub</span>
              </button>

              <button
                onClick={() => setActiveTab("chat")}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                  activeTab === "chat"
                    ? "bg-white text-stone-900 shadow-xs"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Teknik Mülakat</span>
                {isInterviewActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                )}
              </button>

              <button
                onClick={() => setActiveTab("report")}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                  activeTab === "report"
                    ? "bg-white text-stone-900 shadow-xs"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                <Award className="w-4 h-4" />
                <span>Performans Karnesi</span>
                {reportData && (
                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-teal-50 text-teal-700 font-semibold">
                    Hazır
                  </span>
                )}
              </button>
            </div>

            {activeTab === "dashboard" && (
              <AtsGithubDashboard
                ats={atsData}
                github={githubData}
                onGoToInterview={() => setActiveTab("chat")}
              />
            )}

            {activeTab === "chat" && (
              <InterviewChat
                messages={messages}
                isActive={isInterviewActive}
                isSending={isSending}
                isFinishing={isFinishing}
                onSendMessage={handleSendMessage}
                onFinish={handleFinish}
              />
            )}

            {activeTab === "report" && (
              <ReportView
                report={reportData}
                atsScore={atsData?.ats_skoru}
                pdfUrl={`${API_BASE}/api/report/${sessionId}/pdf`}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}