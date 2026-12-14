import { useEffect, useRef, useState } from "react";
import "./ChatWidget.css";

// Widget chat AI yang bisa dipasang di aplikasi React mana pun.
// Butuh server AI yang menyediakan POST /api/chat → { reply, id } atau { error }.

let nextId = 1;

function toMessage(err) {
  if (err.name === "TimeoutError") return "Server terlalu lama merespons. Coba lagi.";
  if (err.name === "TypeError") return "Tidak bisa terhubung ke server. Pastikan server AI sudah jalan.";
  return err.message;
}

function ChatBubble({ role, text }) {
  // Jawaban AI ditampilkan sebagai teks biasa (bukan HTML) supaya aman
  return <div className={`aichat-bubble aichat-${role}`}>{text}</div>;
}

function TypingIndicator() {
  return <div className="aichat-typing">Asisten sedang mengetik…</div>;
}

function ErrorMessage({ message, onRetry }) {
  return (
    <div className="aichat-error" role="alert">
      <span>{message}</span>
      <button type="button" onClick={onRetry}>Coba lagi</button>
    </div>
  );
}

function ChatInput({ disabled, onSend }) {
  const [text, setText] = useState("");

  function submit(e) {
    e.preventDefault();
    if (!text.trim() || disabled) return;
    onSend(text);
    setText("");
  }

  return (
    <form className="aichat-input" onSubmit={submit}>
      <input
        value={text}
        maxLength={500}
        placeholder="Tulis pertanyaanmu…"
        aria-label="Pesan untuk asisten"
        onChange={(e) => setText(e.target.value)}
      />
      <button disabled={disabled || !text.trim()}>Kirim</button>
    </form>
  );
}

export default function ChatWidget({
  title = "Tanya Toko Kita",
  greeting = "Halo! Ada yang bisa saya bantu soal layanan Toko Kita?",
  endpoint = "/api/chat",
}) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ id: 0, role: "ai", text: greeting }]);
  const [status, setStatus] = useState("idle"); // idle | loading | error
  const [error, setError] = useState("");
  const [previousId, setPreviousId] = useState(null);
  const [lastMessage, setLastMessage] = useState("");
  const listRef = useRef(null);

  // Gulir ke pesan terbaru
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, status]);

  async function send(text) {
    const message = text.trim();
    if (!message || status === "loading") return;

    setLastMessage(message);
    setError("");
    setStatus("loading");
    setMessages((prev) => [...prev, { id: nextId++, role: "user", text: message }]);

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, previousId }),
        signal: AbortSignal.timeout(20000),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal menghubungi server.");

      setMessages((prev) => [...prev, { id: nextId++, role: "ai", text: data.reply }]);
      setPreviousId(data.id); // supaya pertanyaan berikutnya nyambung
      setStatus("idle");
    } catch (err) {
      setError(toMessage(err));
      setStatus("error");
    }
  }

  function retry() {
    // Hapus pesan user yang gagal (dan sisa jawaban), lalu kirim ulang
    setMessages((prev) => prev.slice(0, prev.findLastIndex((m) => m.role === "user")));
    setStatus("idle");
    send(lastMessage);
  }

  function reset() {
    setMessages([{ id: 0, role: "ai", text: greeting }]);
    setPreviousId(null);
    setError("");
    setStatus("idle");
  }

  if (!open) {
    return (
      <button className="aichat-launcher" onClick={() => setOpen(true)} aria-label="Buka chat">
        💬 {title}
      </button>
    );
  }

  return (
    <section className="aichat-window" aria-label={title}>
      <header className="aichat-header">
        <strong>{title}</strong>
        <div>
          <button type="button" onClick={reset} title="Mulai obrolan baru">Baru</button>
          <button type="button" onClick={() => setOpen(false)} aria-label="Tutup chat">✕</button>
        </div>
      </header>
      <div className="aichat-list" ref={listRef}>
        {messages.map((m) => (
          <ChatBubble key={m.id} role={m.role} text={m.text} />
        ))}
        {status === "loading" && <TypingIndicator />}
        {status === "error" && <ErrorMessage message={error} onRetry={retry} />}
      </div>
      <ChatInput disabled={status === "loading"} onSend={send} />
    </section>
  );
}