import React, { useEffect, useRef } from "react";
import { MessageBubble } from "./MessageBubble";

export function ChatWindow({ messages, error }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0 && !error) {
    return (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
          padding: "2rem",
          color: "var(--text-dim)",
        }}
      >
        <div
          style={{
            width: "56px",
            height: "56px",
            borderRadius: "16px",
            background: "var(--accent-dim)",
            border: "1px solid rgba(124,111,255,0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1.6rem",
          }}
        >
          ◈
        </div>
        <p
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "1rem",
            fontWeight: 600,
            color: "var(--text-secondary)",
            textAlign: "center",
          }}
        >
          Start a conversation
        </p>
        <p
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.75rem",
            color: "var(--text-dim)",
            textAlign: "center",
            maxWidth: "300px",
            lineHeight: 1.6,
          }}
        >
          Ask anything — code, analysis, creative writing, math, or just chat.
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        flex: 1,
        overflowY: "auto",
        padding: "1.5rem 1.25rem 0.5rem",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}

      {error && (
        <div
          style={{
            background: "rgba(248,113,113,0.08)",
            border: "1px solid rgba(248,113,113,0.25)",
            borderRadius: "12px",
            padding: "0.85rem 1rem",
            marginBottom: "1rem",
            color: "var(--red)",
            fontSize: "0.85rem",
            fontFamily: "var(--font-mono)",
          }}
        >
          {error === "no_api_key"
            ? "⚠ No API key found. Create a .env file with VITE_ANTHROPIC_API_KEY=your_key"
            : `⚠ ${error}`}
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
