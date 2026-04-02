import { useState, useCallback, useRef, useEffect } from "react";
import { sendMessageStream } from "../api/grokai";

const STORAGE_KEY = "ai_chat_sessions";
const SYSTEM_KEY = "ai_chat_system_prompt";

function newSession(name = "New Chat") {
  return {
    id: crypto.randomUUID(),
    name,
    messages: [],
    createdAt: Date.now(),
  };
}

function loadSessions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const sessions = JSON.parse(raw);
      if (sessions.length > 0) return sessions;
    }
  } catch {}
  return [newSession("Chat 1")];
}

function saveSessions(sessions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch {}
}

function loadSystemPrompt() {
  return localStorage.getItem(SYSTEM_KEY) || "";
}

function saveSystemPrompt(prompt) {
  localStorage.setItem(SYSTEM_KEY, prompt);
}

export function useChat() {
  const [sessions, setSessions] = useState(loadSessions);
  const [activeId, setActiveId] = useState(() => loadSessions()[0].id);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);
  const [systemPrompt, setSystemPromptState] = useState(loadSystemPrompt);
  const abortRef = useRef(false);

  // Persist sessions on change
  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  const activeSession = sessions.find((s) => s.id === activeId) || sessions[0];
  const messages = activeSession?.messages || [];

  function updateMessages(sessionId, updater) {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId ? { ...s, messages: updater(s.messages) } : s,
      ),
    );
  }

  function autoNameSession(sessionId, firstUserText) {
    const name = firstUserText.slice(0, 40).trim() || "Chat";
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId && s.name === "New Chat" ? { ...s, name } : s,
      ),
    );
  }

  const sendMessage = useCallback(
    async (text) => {
      if (!text.trim() || isStreaming) return;
      setError(null);
      abortRef.current = false;

      const userMsg = {
        id: crypto.randomUUID(),
        role: "user",
        content: text.trim(),
        timestamp: Date.now(),
      };

      const sessionId = activeId;

      updateMessages(sessionId, (prev) => {
        if (prev.length === 0) autoNameSession(sessionId, text);
        return [...prev, userMsg];
      });

      const assistantId = crypto.randomUUID();
      updateMessages(sessionId, (prev) => [
        ...prev,
        {
          id: assistantId,
          role: "assistant",
          content: "",
          timestamp: Date.now(),
          streaming: true,
        },
      ]);

      setIsStreaming(true);

      try {
        // ✅ Build messages from local variable, not stale state
        const currentMessages = [...messages, userMsg];

        await sendMessageStream(currentMessages, systemPrompt, (partial) => {
          if (abortRef.current) return;
          updateMessages(sessionId, (prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: partial } : m,
            ),
          );
        });

        updateMessages(sessionId, (prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, streaming: false } : m,
          ),
        );
      } catch (err) {
        updateMessages(sessionId, (prev) =>
          prev.filter((m) => m.id !== assistantId),
        );
        if (err.message === "NO_API_KEY") {
          setError("no_api_key");
        } else {
          setError(err.message || "Something went wrong");
        }
      } finally {
        setIsStreaming(false);
      }
    },
    [activeId, isStreaming, sessions, systemPrompt],
  );

  function clearChat() {
    setSessions((prev) =>
      prev.map((s) => (s.id === activeId ? { ...s, messages: [] } : s)),
    );
  }

  function createSession() {
    const session = newSession("New Chat");
    setSessions((prev) => [...prev, session]);
    setActiveId(session.id);
  }

  function deleteSession(id) {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (next.length === 0) {
        const fresh = newSession("Chat 1");
        setActiveId(fresh.id);
        return [fresh];
      }
      if (id === activeId) setActiveId(next[0].id);
      return next;
    });
  }

  function switchSession(id) {
    setActiveId(id);
    setError(null);
  }

  function setSystemPrompt(val) {
    setSystemPromptState(val);
    saveSystemPrompt(val);
  }

  return {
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
  };
}
