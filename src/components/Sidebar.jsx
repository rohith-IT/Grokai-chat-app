import React, { useState } from "react";

export function Sidebar({
  sessions,
  activeSession,
  onSwitch,
  onCreate,
  onDelete,
  systemPrompt,
  onSystemPromptChange,
}) {
  const [showPromptEditor, setShowPromptEditor] = useState(false);

  return (
    <div
      style={{
        width: "220px",
        flexShrink: 0,
        background: "var(--surface)",
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding: "1rem 1rem 0.75rem",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          gap: "0.6rem",
        }}
      >
        <span
          style={{
            width: "28px",
            height: "28px",
            borderRadius: "8px",
            background: "var(--accent-dim)",
            border: "1px solid rgba(124,111,255,0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "0.9rem",
            flexShrink: 0,
          }}
        >
          ◈
        </span>
        <span
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: "0.95rem",
            color: "var(--text-primary)",
            letterSpacing: "-0.01em",
          }}
        >
          Grokai AI
        </span>
      </div>

      {/* New Chat button */}
      <div style={{ padding: "0.75rem 0.75rem 0.5rem" }}>
        <button
          onClick={onCreate}
          style={{
            width: "100%",
            padding: "0.5rem 0.75rem",
            background: "transparent",
            border: "1px dashed var(--border-bright)",
            borderRadius: "8px",
            color: "var(--text-secondary)",
            cursor: "pointer",
            fontFamily: "var(--font-display)",
            fontWeight: 600,
            fontSize: "0.8rem",
            transition: "all 0.15s",
            textAlign: "left",
          }}
          onMouseEnter={(e) => {
            e.target.style.background = "var(--surface2)";
            e.target.style.color = "var(--text-primary)";
          }}
          onMouseLeave={(e) => {
            e.target.style.background = "transparent";
            e.target.style.color = "var(--text-secondary)";
          }}
        >
          + New chat
        </button>
      </div>

      {/* Sessions list */}
      <div style={{ flex: 1, overflowY: "auto", padding: "0 0.5rem" }}>
        {sessions.map((s) => {
          const isActive = s.id === activeSession?.id;
          return (
            <div
              key={s.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
                marginBottom: "0.2rem",
              }}
            >
              <button
                onClick={() => onSwitch(s.id)}
                style={{
                  flex: 1,
                  textAlign: "left",
                  padding: "0.5rem 0.65rem",
                  borderRadius: "8px",
                  background: isActive ? "var(--accent-dim)" : "transparent",
                  border: `1px solid ${isActive ? "rgba(124,111,255,0.3)" : "transparent"}`,
                  color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
                  cursor: "pointer",
                  fontFamily: "var(--font-display)",
                  fontSize: "0.78rem",
                  fontWeight: isActive ? 600 : 400,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  transition: "all 0.12s",
                  minWidth: 0,
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.background = "var(--surface2)";
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.background = "transparent";
                }}
              >
                {s.name}
              </button>

              {sessions.length > 1 && (
                <button
                  onClick={() => onDelete(s.id)}
                  style={{
                    flexShrink: 0,
                    width: "20px",
                    height: "20px",
                    borderRadius: "5px",
                    background: "transparent",
                    border: "none",
                    color: "var(--text-dim)",
                    cursor: "pointer",
                    fontSize: "0.75rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: 0.5,
                    transition: "opacity 0.12s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
                  onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.5")}
                  title="Delete session"
                >
                  ✕
                </button>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
}
