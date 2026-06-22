import { useEffect, useState } from "react";
import { MessageSquare, Plus, Trash2, LogOut, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

export default function Sidebar({
  currentConvId,
  onSelectConv,
  onNewChat,
  mobileOpen,
  onClose,
}) {
  const { user, logout } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchConversations = async () => {
    try {
      const { data } = await api.get("/conversations");
      setConversations(data.conversations);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, [currentConvId]);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    try {
      await api.delete(`/conversations/${id}`);
      setConversations((prev) => prev.filter((c) => c._id !== id));
      if (currentConvId === id) onNewChat();
    } catch {
      // silently fail
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now - d;
    if (diff < 86400000) return "Today";
    if (diff < 172800000) return "Yesterday";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-gray-900 border-r border-gray-800">
      <div className="p-4 flex items-center justify-between border-b border-gray-800">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <MessageSquare className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-white text-sm">
            Chat With Your AI
          </span>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden text-gray-500 hover:text-gray-300 transition"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-3">
        <button
          onClick={() => {
            onNewChat();
            onClose();
          }}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500
            text-white text-sm font-medium transition"
        >
          <Plus className="w-4 h-4" />
          New chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-3">
        {loading ? (
          <div className="space-y-2 mt-1">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-9 bg-gray-800 rounded-lg animate-pulse"
              />
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <p className="text-gray-600 text-xs text-center mt-6 px-4">
            Your conversations will appear here
          </p>
        ) : (
          <div className="space-y-0.5">
            {conversations.map((conv, idx) => {
              const showDate =
                idx === 0 ||
                formatDate(conv.updatedAt) !==
                  formatDate(conversations[idx - 1].updatedAt);
              return (
                <div key={conv._id}>
                  {showDate && (
                    <p className="text-xs text-gray-600 px-2 pt-3 pb-1 font-medium">
                      {formatDate(conv.updatedAt)}
                    </p>
                  )}
                  <button
                    onClick={() => {
                      onSelectConv(conv._id);
                      onClose();
                    }}
                    className={`group w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-sm transition
                      ${
                        currentConvId === conv._id
                          ? "bg-gray-800 text-gray-100"
                          : "text-gray-400 hover:bg-gray-800/60 hover:text-gray-200"
                      }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 flex-shrink-0 opacity-50" />
                    <span className="flex-1 truncate text-xs">
                      {conv.title}
                    </span>
                    <span
                      onClick={(e) => handleDelete(e, conv._id)}
                      className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 transition cursor-pointer p-0.5 rounded"
                      role="button"
                      aria-label="Delete conversation"
                    >
                      <Trash2 className="w-3 h-3" />
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="p-3 border-t border-gray-800">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-medium text-white">
              {user?.name?.[0]?.toUpperCase() || "?"}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-200 truncate">
              {user?.name}
            </p>
            <p className="text-xs text-gray-600 truncate">{user?.email}</p>
          </div>
          <button
            onClick={logout}
            className="text-gray-600 hover:text-red-400 transition p-1 rounded"
            aria-label="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <div className="hidden lg:block w-64 flex-shrink-0 h-full">
        {sidebarContent}
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-72 h-full">{sidebarContent}</div>
          <div className="flex-1 bg-black/50" onClick={onClose} />
        </div>
      )}
    </>
  );
}
