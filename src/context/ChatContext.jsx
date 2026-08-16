import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "./AuthContext";
import { isStaffRole } from "../utils/roles";

const ChatContext = createContext(null);

const buildWelcomeMessage = (user) => ({
  id: "welcome",
  text:
    isStaffRole(user?.role)
      ? "Hello! I am your SmartMart admin assistant. I can help with user profiles, sales, inventory, expiry risk, and customer targeting."
      : user
        ? "Hello! I am your SmartMart shopping assistant. Ask me about products, prices, recommendations, categories, or your recent orders."
        : "Hello! I am your SmartMart assistant. You can browse products, prices, categories, and offers now, then sign in for order history and personalized help.",
  sender: "bot",
  timestamp: new Date(),
  data: {
    quickActions:
      isStaffRole(user?.role)
        ? [
            "Show AI decision center",
            "Which products should I reorder today?",
            "Show top performing products",
            "Find user by email",
          ]
        : user
          ? [
            "Recommend products for me",
            "Show my recent orders",
            "Find fruits and vegetables",
            "What is on offer today?",
          ]
          : [
            "Find dairy products",
            "Show grocery offers",
            "Browse categories",
            "Help",
          ],
  },
});

export function ChatProvider({ children }) {
  const { user, token } = useAuth();
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const resetMessages = useCallback(
    (history = []) => {
      const welcome = buildWelcomeMessage(user);
      if (!history.length) {
        setMessages([welcome]);
        return;
      }

      const mapped = history.flatMap((entry) => {
        const createdAt = entry.createdAt ? new Date(entry.createdAt) : new Date();
        return [
          {
            id: `${entry._id}-user`,
            text: entry.message,
            sender: "user",
            timestamp: createdAt,
          },
          {
            id: `${entry._id}-bot`,
            text: entry.response?.message || "Here is the result.",
            sender: "bot",
            timestamp: createdAt,
            data: entry.response,
          },
        ];
      });

      setMessages([welcome, ...mapped]);
    },
    [user],
  );

  useEffect(() => {
    if (!user || !token) {
      setMessages([buildWelcomeMessage(null)]);
      setError(null);
      return;
    }

    let cancelled = false;
    setMessages([buildWelcomeMessage(user)]);

    const loadHistory = async () => {
      try {
        const response = await fetch("/api/chatbot/history", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();
        if (!response.ok || cancelled) return;
        resetMessages(Array.isArray(data.history) ? data.history : []);
      } catch {
        if (!cancelled) {
          setMessages([buildWelcomeMessage(user)]);
        }
      }
    };

    loadHistory();

    return () => {
      cancelled = true;
    };
  }, [resetMessages, token, user]);

  const sendMessage = useCallback(
    async (userMessage) => {
      const trimmed = String(userMessage || "").trim();
      if (!trimmed) return;

      const userMsg = {
        id: `user-${Date.now()}`,
        text: trimmed,
        sender: "user",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);
      setError(null);

      try {
        const endpoint = token && user ? "/api/chatbot/query" : "/api/chatbot/guest-query";
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token && user ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ message: trimmed }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || `Server error: ${response.status}`);
        }

        const botMessage = {
          id: `bot-${Date.now() + 2}`,
          text: data.response?.message || "I processed your request.",
          sender: "bot",
          timestamp: new Date(),
          data: data.response || null,
          role: data.role,
        };

        setMessages((prev) => [...prev, botMessage]);

        if (typeof window !== "undefined" && botMessage.data) {
          const products = Array.isArray(botMessage.data.products)
            ? botMessage.data.products
            : [];

          if (products.length > 0) {
            window.dispatchEvent(
              new CustomEvent("smartmart:search-request", {
                detail: { query: trimmed, source: "chatbot" },
              }),
            );
          }
        }
      } catch (err) {
        const message = err.message || "Error communicating with chatbot";
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now() + 3}`,
            text: `Sorry, ${message}.`,
            sender: "bot",
            timestamp: new Date(),
            error: true,
          },
        ]);
        setError(message);
      } finally {
        setIsLoading(false);
      }
    },
    [token, user],
  );

  const clearChat = useCallback(() => {
    setMessages([buildWelcomeMessage(user)]);
    setError(null);
  }, [user]);

  const value = useMemo(
    () => ({
      messages,
      isLoading,
      error,
      sendMessage,
      clearChat,
    }),
    [clearChat, error, isLoading, messages, sendMessage],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used within ChatProvider");
  }
  return context;
}
