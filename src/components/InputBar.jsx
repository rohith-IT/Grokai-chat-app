import React, { useRef, useEffect, useState } from "react";

export function InputBar({ onSend, isStreaming }) {
  const [value, setValue] = useState("");
  const textareaRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 180) + "px";
  }, [value]);

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  function submit() {
    const text = value.trim();
    if (!text || isStreaming) return;
    setValue("");
    onSend(text);
  }

  return (
    <div
      style={{
        padding: "0.85rem 1rem",
        borderTop: "1px solid var(--border)",
        background: "var(--surface)",
        display: "flex",
        gap: "0.65rem",
        alignItems: "flex-end",
      }}
    >
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={isStreaming ? "Grokai is thinking…" : "Message Grokai (Shift+Enter for newline)"}
        disabled={isStreaming}
        rows={1}
        style={{
          flex: 1,
          resize: "none",
          background: "var(--surface2)",
          border: "1px solid var(--border)",
          borderRadius: "10px",
          color: "var(--text-primary)",
          fontFamily: "var(--font-display)",
          fontSize: "0.9rem",
          lineHeight: 1.55,
          padding: "0.65rem 0.9rem",
          outline: "none",
          transition: "border-color 0.15s",
          overflowY: "auto",
          maxHeight: "180px",
        }}
        onFocus={(e) => (e.target.style.borderColor = "var(--border-bright)")}
        onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
      />

      <button
        onClick={submit}
        disabled={!value.trim() || isStreaming}
        style={{
          width: "40px",
          height: "40px",
          borderRadius: "10px",
          background: value.trim() && !isStreaming ? "var(--accent)" : "var(--surface2)",
          border: `1px solid ${value.trim() && !isStreaming ? "var(--accent)" : "var(--border)"}`,
          color: value.trim() && !isStreaming ? "#fff" : "var(--text-dim)",
          cursor: value.trim() && !isStreaming ? "pointer" : "not-allowed",
          transition: "all 0.15s",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          fontSize: "1rem",
        }}
        title="Send (Enter)"
      >
        {isStreaming ? (
          <span
            style={{
              width: "14px",
              height: "14px",
              borderRadius: "50%",
              border: "2px solid var(--text-dim)",
              borderTopColor: "var(--accent)",
              animation: "spin 0.7s linear infinite",
              display: "block",
            }}
          />
        ) : (
          "↑"
        )}
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </button>
    </div>
  );
}
