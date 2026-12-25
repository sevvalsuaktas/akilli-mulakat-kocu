import { useState, useRef, useEffect } from "react";
import { Send, Loader2, Award } from "lucide-react";

export default function InterviewChat({
  messages,
  isActive,
  isSending,
  isFinishing,
  onSendMessage,
  onFinish,
}) {
  const [input, setInput] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isSending || !isActive) return;
    onSendMessage(input.trim());
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="bg-white border border-stone-200/90 rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col h-[72vh] min-h-[540px] overflow-hidden animate-soft">
      {/* ust baslik */}
      <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-stone-900">
            Teknik Mülakat Oturumu
          </h3>
          <div className="flex items-center gap-2 text-xs text-stone-500 mt-0.5">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isActive ? "bg-teal-600" : "bg-stone-300"
              }`}
            />
            <span>
              {isActive
                ? "Oturum devam ediyor · Bağlam aktif"
                : "Mülakat tamamlandı"}
            </span>
          </div>
        </div>

        {isActive && (
          <button
            onClick={onFinish}
            disabled={isFinishing || isSending}
            className="inline-flex items-center gap-2 bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-xs sm:text-sm font-medium px-4 py-2 rounded-xl transition-colors cursor-pointer"
          >
            {isFinishing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Award className="w-4 h-4" />
            )}
            <span>{isFinishing ? "Değerlendiriliyor..." : "Bitir ve Karne Al"}</span>
          </button>
        )}
      </div>

      {/* mesaj akisi */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 bg-[#FAFAF8]/60">
        {messages.map((msg, idx) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={idx}
              className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
            >
              <span className="text-[11px] font-medium text-stone-400 mb-1.5 px-1">
                {isUser ? "Siz" : "Mülakatçı"}
              </span>
              <div
                className={`max-w-[85%] sm:max-w-[78%] rounded-2xl px-4 py-3.5 text-[14.5px] leading-relaxed whitespace-pre-wrap ${
                  isUser
                    ? "bg-stone-900 text-stone-50 rounded-tr-sm"
                    : "bg-white border border-stone-200/90 text-stone-800 rounded-tl-sm shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
                }`}
              >
                {msg.content}
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="flex flex-col items-start">
            <span className="text-[11px] font-medium text-stone-400 mb-1.5 px-1">
              Mülakatçı
            </span>
            <div className="bg-white border border-stone-200/90 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2.5 text-sm text-stone-500">
              <Loader2 className="w-4 h-4 animate-spin text-teal-700" />
              <span>Cevabınız inceleniyor...</span>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* mesaj kutusu */}
      <form
        onSubmit={handleSubmit}
        className="p-4 border-t border-stone-100 bg-white"
      >
        {isActive ? (
          <div className="flex items-end gap-2.5 bg-[#FAFAF8] border border-stone-200 focus-within:border-stone-400 focus-within:bg-white rounded-xl p-2 transition-colors">
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isSending || isFinishing}
              placeholder="Cevabınızı buraya yazın... (Göndermek için Enter, alt satır için Shift+Enter)"
              className="flex-1 bg-transparent px-2.5 py-1.5 text-sm text-stone-900 placeholder-stone-400 focus:outline-none resize-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending || isFinishing}
              className="h-10 px-4 rounded-lg bg-stone-900 hover:bg-stone-800 disabled:bg-stone-200 disabled:text-stone-400 text-white flex items-center justify-center gap-1.5 font-medium text-sm transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Gönder</span>
            </button>
          </div>
        ) : (
          <p className="text-center text-xs text-stone-500 py-2">
            Mülakat sonlandırıldı. Sonuçlarınızı ve PDF karnenizi{" "}
            <span className="text-stone-900 font-semibold">Performans Karnesi</span>{" "}
            sekmesinden görüntüleyebilirsiniz.
          </p>
        )}
      </form>
    </div>
  );
}