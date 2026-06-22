import { useState, useRef, useEffect, useCallback } from "react";
import { Menu, Bot, Sparkles, Brain } from "lucide-react";
import Sidebar from "../components/Sidebar";
import MessageBubble, { TypingIndicator } from "../components/MessageBubble";
import MessageInput from "../components/MessageInput";
import api from "../api/axios";

const STARTERS = [
  "Hi, How Are You",
  "What is AI",
  "What is React",
  "crack a joke",
];

export default function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const startNewChat = useCallback(() => {
    setMessages([]);
    setConversationId(null);
    setError("");
  }, []);

  const loadConversation = useCallback(async (id) => {
    try {
      const { data } = await api.get(`/conversations/${id}`);
      setMessages(data.conversation.messages);
      setConversationId(id);
      setError("");
    } catch {
      setError("Failed to load conversation.");
    }
  }, []);

  const sendMessage = useCallback(
    async (text) => {
      if (isTyping) return;

      const userMsg = { role: "user", content: text };
      const updatedMessages = [...messages, userMsg];
      setMessages(updatedMessages);
      setIsTyping(true);
      setError("");

      try {
        const { data } = await api.post("/chat", {
          message: text,
          conversationId,
          messages: messages,
        });

        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.reply },
        ]);
        setConversationId(data.conversationId);
      } catch (err) {
        const errMsg =
          err.response?.data?.error ||
          "Something went wrong. Please try again.";
        setError(errMsg);
        setMessages((prev) => prev.slice(0, -1));
      } finally {
        setIsTyping(false);
      }
    },
    [messages, conversationId, isTyping],
  );

  const isEmpty = messages.length === 0;

  return (
    <div className="flex h-full bg-gray-950">
      <Sidebar
        currentConvId={conversationId}
        onSelectConv={loadConversation}
        onNewChat={startNewChat}
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar (mobile only) */}
        <div className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-gray-800">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-gray-400 hover:text-gray-200 transition"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-medium text-gray-200 text-sm">AI Chat</span>
        </div>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto">
          {isEmpty ? (
            <div className="flex flex-col items-center justify-center h-full px-4 pb-8">
              <div
                className="w-14 h-14 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl
                flex items-center justify-center mb-4"
              >
                <Brain className="w-7 h-7 text-indigo-400" />
              </div>
              <h2 className="text-xl font-semibold text-white mb-1">
                What can I help you with?
              </h2>
              <p className="text-gray-500 text-sm mb-8">Ask me anything</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-xl">
                {STARTERS.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="text-left px-4 py-3 rounded-xl bg-gray-900 border border-gray-800
                      hover:border-gray-700 hover:bg-gray-800/80 text-gray-300 text-sm transition"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-6">
              {messages.map((msg, i) => (
                <MessageBubble key={i} message={msg} />
              ))}
              {isTyping && <TypingIndicator />}
              {error && (
                <div className="max-w-3xl mx-auto px-4 py-2">
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-3">
                    {error}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <MessageInput onSend={sendMessage} disabled={isTyping} />
      </div>
    </div>
  );
}
