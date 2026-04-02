import React, { useState, useEffect } from "react";
import { useChat } from "./hooks/useChat";
import { Sidebar } from "./components/Sidebar";
import { ChatWindow } from "./components/ChatWindow";
import { InputBar } from "./components/InputBar";

const THEMES = {
  dark: {
    "--bg": "#0a0a0f",
    "--surface": "#111118",
    "--surface2": "#1a1a24",
    "--border": "#2a2a38",
    "--border-bright": "#3d3d55",
    "--accent": "#7c6fff",
    "--accent-dim": "rgba(124, 111, 255, 0.15)",
    "--accent-glow": "rgba(124, 111, 255, 0.4)",
    "--user-bubble": "#1e1e2e",
    "--ai-bubble": "#13131c",
    "--text-primary": "#e8e8f0",
    "--text-secondary": "#8888aa",
    "--text-dim": "#55556a",
    "--green": "#4ade80",
    "--red": "#f87171",
  },
  light: {
    "--bg": "#f4f4f8",
    "--surface": "#ffffff",
    "--surface2": "#ececf3",
    "--border": "#d8d8e8",
    "--border-bright": "#b8b8d0",
    "--accent": "#6055e8",
    "--accent-dim": "rgba(96, 85, 232, 0.1)",
    "--accent-glow": "rgba(96, 85, 232, 0.3)",
    "--user-bubble": "#eeeef8",
    "--ai-bubble": "#ffffff",
    "--text-primary": "#111120",
    "--text-secondary": "#55556a",
    "--text-dim": "#9999b0",
    "--green": "#16a34a",
    "--red": "#dc2626",
  },
};

function applyTheme(theme) {
  const root = document.documentElement;
  Object.entries(THEMES[theme]).forEach(([key, val]) => {
    root.style.setProperty(key, val);
  });
}

export default function App() {
  const {
    sessions,
    activeSession,
    messages,
    isStreaming,
    error,
    systemPrompt,
    sendMessage,
    clearChat,
    createSession,
    deleteSession,
    switchSession,
    setSystemPrompt,
  } = useChat();

  const [showSidebar, setShowSidebar] = useState(true);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("chat_theme") || "dark";
  });

  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem("chat_theme", theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        width: "100vw",
        background: "var(--bg)",
        overflow: "hidden",
        transition: "background 0.2s",
      }}
    >
      {showSidebar && (
        <Sidebar
          sessions={sessions}
          activeSession={activeSession}
          onSwitch={switchSession}
          onCreate={createSession}
          onDelete={deleteSession}
          systemPrompt={systemPrompt}
          onSystemPromptChange={setSystemPrompt}
          theme={theme}
        />
      )}

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          height: "100%",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0.75rem 1rem",
            borderBottom: "1px solid var(--border)",
            background: "var(--surface)",
            flexShrink: 0,
            transition: "background 0.2s, border-color 0.2s",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <button
              onClick={() => setShowSidebar((v) => !v)}
              style={{
                background: "transparent",
                border: "1px solid var(--border)",
                borderRadius: "7px",
                color: "var(--text-secondary)",
                cursor: "pointer",
                width: "30px",
                height: "30px",
                fontSize: "0.8rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              title="Toggle sidebar"
            >
              ☰
            </button>
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: "0.9rem",
                color: "var(--text-primary)",
                maxWidth: "260px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {activeSession?.name || "Chat"}
            </span>
          </div>

          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              style={{
                background: "var(--surface2)",
                border: "1px solid var(--border)",
                borderRadius: "7px",
                color: "var(--text-secondary)",
                cursor: "pointer",
                width: "30px",
                height: "30px",
                fontSize: "0.9rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--accent)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-secondary)")}
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>

            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.7rem",
                color: "var(--text-dim)",
                padding: "0.25rem 0.6rem",
                borderRadius: "20px",
                background: "var(--surface2)",
                border: "1px solid var(--border)",
              }}
            >
              llama-3.3-70b-versatile
            </span>

            {messages.length > 0 && (
              <button
                onClick={clearChat}
                disabled={isStreaming}
                style={{
                  background: "transparent",
                  border: "1px solid var(--border)",
                  borderRadius: "7px",
                  color: "var(--text-secondary)",
                  cursor: isStreaming ? "not-allowed" : "pointer",
                  padding: "0.3rem 0.65rem",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.72rem",
                  transition: "all 0.12s",
                }}
                onMouseEnter={(e) => {
                  if (!isStreaming) e.target.style.color = "var(--red)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.color = "var(--text-secondary)";
                }}
              >
                clear
              </button>
            )}
          </div>
        </div>

        <ChatWindow messages={messages} error={error} />
        <InputBar onSend={sendMessage} isStreaming={isStreaming} />

        <div
          style={{
            textAlign: "center",
            padding: "0.35rem",
            fontFamily: "var(--font-mono)",
            fontSize: "0.65rem",
            color: "var(--text-dim)",
            background: "var(--surface)",
            borderTop: "1px solid var(--border)",
            flexShrink: 0,
          }}
        >
          Grokai may make mistakes · Review important information
        </div>
      </div>
    </div>
  );
}