import { useState, useRef, useEffect } from "react";
import { Send, ArrowUp } from "lucide-react";

export default function MessageInput({ onSend, disabled }) {
  const [text, setText] = useState("");
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [text]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const canSend = text.trim().length > 0 && !disabled;

  return (
    <div className="border-t border-gray-800 bg-gray-950 p-4">
      <div className="max-w-3xl mx-auto">
        <div
          className="flex items-end gap-3 bg-gray-900 border border-gray-700 rounded-2xl px-4 py-3
          focus-within:border-indigo-500/50 transition"
        >
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message AI…"
            disabled={disabled}
            rows={1}
            className="flex-1 bg-transparent text-gray-100 text-sm resize-none outline-none
              placeholder-gray-600 disabled:opacity-50 max-h-48 leading-relaxed"
          />
          <button
            onClick={handleSend}
            disabled={!canSend}
            className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition
              ${
                canSend
                  ? "bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
                  : "bg-gray-800 text-gray-600 cursor-not-allowed"
              }`}
            aria-label="Send message"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-gray-700 text-center mt-2">Talk With AI</p>
      </div>
    </div>
  );
}
