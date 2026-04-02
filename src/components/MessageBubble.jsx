import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function formatTime(ts) {
  if (!ts) return "";
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function MessageBubble({ message }) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  function copyText() {
    navigator.clipboard.writeText(message.content).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: isUser ? "flex-end" : "flex-start",
        marginBottom: "1.25rem",
        animation: "fadeSlideIn 0.25s ease",
      }}
    >
      {/* Label row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          marginBottom: "0.35rem",
          padding: isUser ? "0 0.25rem 0 0" : "0 0 0 0.25rem",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.68rem",
            fontWeight: 500,
            color: isUser ? "var(--accent)" : "var(--text-dim)",
            textTransform: "uppercase",
            letterSpacing: "0.08em",
          }}
        >
          {isUser ? "you" : "grokai"}
        </span>
        <span style={{ color: "var(--text-dim)", fontSize: "0.65rem", fontFamily: "var(--font-mono)" }}>
          {formatTime(message.timestamp)}
        </span>
      </div>

      {/* Bubble */}
      <div
        style={{
          position: "relative",
          maxWidth: "82%",
          background: isUser ? "var(--user-bubble)" : "var(--ai-bubble)",
          border: `1px solid ${isUser ? "var(--border-bright)" : "var(--border)"}`,
          borderRadius: isUser ? "16px 4px 16px 16px" : "4px 16px 16px 16px",
          padding: "0.85rem 1.1rem",
          boxShadow: isUser
            ? "0 2px 12px rgba(124,111,255,0.08)"
            : "0 2px 8px rgba(0,0,0,0.2)",
        }}
        className="bubble-wrap"
        onMouseEnter={(e) => e.currentTarget.querySelector(".copy-btn")?.classList.add("visible")}
        onMouseLeave={(e) => e.currentTarget.querySelector(".copy-btn")?.classList.remove("visible")}
      >
        {/* Copy button */}
        <button
          className="copy-btn"
          onClick={copyText}
          title="Copy"
          style={{
            position: "absolute",
            top: "0.5rem",
            right: isUser ? "0.5rem" : "auto",
            left: isUser ? "auto" : "0.5rem",
            opacity: 0,
            transition: "opacity 0.15s",
            background: "var(--surface2)",
            border: "1px solid var(--border)",
            borderRadius: "6px",
            color: copied ? "var(--green)" : "var(--text-secondary)",
            cursor: "pointer",
            padding: "0.2rem 0.45rem",
            fontSize: "0.68rem",
            fontFamily: "var(--font-mono)",
          }}
        >
          {copied ? "✓ copied" : "copy"}
        </button>

        {/* Content */}
        {isUser ? (
          <p
            style={{
              color: "var(--text-primary)",
              fontSize: "0.93rem",
              lineHeight: 1.6,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {message.content}
          </p>
        ) : (
          <div className="md-content">
            {message.content ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
            ) : (
              <TypingDots />
            )}
          </div>
        )}

        {/* Streaming cursor */}
        {message.streaming && message.content && (
          <span
            style={{
              display: "inline-block",
              width: "2px",
              height: "1em",
              background: "var(--accent)",
              marginLeft: "2px",
              verticalAlign: "text-bottom",
              animation: "blink 1s step-end infinite",
            }}
          />
        )}
      </div>

      <style>{`
        .copy-btn.visible { opacity: 1 !important; }
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}

function TypingDots() {
  return (
    <div style={{ display: "flex", gap: "5px", padding: "4px 0", alignItems: "center" }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: "6px",
            height: "6px",
            borderRadius: "50%",
            background: "var(--text-dim)",
            display: "inline-block",
            animation: `dotPulse 1.2s ease-in-out ${i * 0.2}s infinite`,
          }}
        />
      ))}
      <style>{`
        @keyframes dotPulse {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
