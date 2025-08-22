import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Home() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hola, soy tu bot. ¿Qué quieres construir hoy?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;

    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      setMessages([...next, { role: "assistant", content: data.reply || "Sin respuesta" }]);
    } catch (err) {
      setMessages([...next, { role: "assistant", content: "Error hablando con la IA." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="chat-container">
      <h1>Chat IA (Groq + Next.js)</h1>
      <p className="subtitle">Demo lista para hackathon.</p>

      <div className="chat-box">
        {messages.map((m, i) => {
          const isUser = m.role === "user";
          return (
            <div key={i} className={`message-row ${isUser ? "user" : "assistant"}`}>
              <div className={`message ${isUser ? "user-msg" : "assistant-msg"}`}>
                {isUser ? (
                  <span>{m.content}</span>
                ) : (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {m.content}
                  </ReactMarkdown>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={send} className="chat-form">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe tu mensaje…"
        />
        <button disabled={loading}>
          {loading ? "Enviando…" : "Enviar"}
        </button>
      </form>
    </div>
  );
}
