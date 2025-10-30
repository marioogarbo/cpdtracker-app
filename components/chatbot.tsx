"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X, Loader2, User, AlertTriangle } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { WebSocketChat, getAuthToken, WebSocketResponse } from "@/lib/api/websocket-chat";

interface ChatMessage {
  text: string;
  sender: "user" | "ai" | "error";
  timestamp: string;
}

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wsChat, setWsChat] = useState<WebSocketChat | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Simple loading dots
  const [dots, setDots] = useState("");

  // Update loading dots
  useEffect(() => {
    if (!isLoading) return;

    const interval = setInterval(() => {
      setDots((prev) => (prev === "..." ? "" : prev + "."));
    }, 500);

    return () => clearInterval(interval);
  }, [isLoading]);

  // Handle WebSocket messages
  const handleMessage = (response: WebSocketResponse) => {
    if (response.type === "delta" && response.content) {
      // Add streaming text
      setMessages((prev) => {
        const newMessages = [...prev];
        const lastMessage = newMessages[newMessages.length - 1];

        if (lastMessage && lastMessage.sender === "ai") {
          // Create a new message object instead of mutating
          const updatedMessage = {
            ...lastMessage,
            text: lastMessage.text + (response.content || ""),
          };
          newMessages[newMessages.length - 1] = updatedMessage;
        } else {
          // Create new message
          setIsLoading(false);
          setDots("");
          newMessages.push({
            text: response.content || "",
            sender: "ai",
            timestamp: formatTime(),
          });
        }
        return newMessages;
      });
    } else if (response.type === "complete") {
      // Streaming finished
      setIsLoading(false);
      setDots("");
    } else if (response.type === "error" && response.error) {
      // Show error
      setError(response.error);
      setMessages((prev) => [
        ...prev,
        {
          text: response.error || "An error occurred",
          sender: "error",
          timestamp: formatTime(),
        },
      ]);
      setIsLoading(false);
      setDots("");
    }
  };

  // WebSocket handlers
  const handleConnect = () => {
    setIsConnected(true);
    setError(null);
  };

  const handleDisconnect = () => {
    setIsConnected(false);
  };

  const handleError = (error: string) => {
    setError(error);
  };

  // Connect to chat
  const connectToChat = async () => {
    try {
      const token = await getAuthToken();
      if (!token) {
        setError("Please log in to chat.");
        return null;
      }

      const chat = new WebSocketChat(
        undefined,
        handleMessage,
        handleConnect,
        handleDisconnect,
        handleError
      );

      await chat.connect(token);
      return chat;
    } catch (error) {
      console.error("Connection failed:", error);
      setError("Failed to connect. Please try again.");
      return null;
    }
  };

  // Toggle chat
  const toggleChat = () => {
    setIsOpen(!isOpen);
    if (isOpen) setError(null);
  };

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Mobile responsive
  useEffect(() => {
    const handleResize = () => {
      if (!chatContainerRef.current) return;

      if (window.innerWidth < 768) {
        chatContainerRef.current.style.width = "95vw";
        chatContainerRef.current.style.right = "2.5vw";
      } else {
        chatContainerRef.current.style.width = "500px";
        chatContainerRef.current.style.right = "1rem";
      }
    };

    if (isOpen) {
      window.addEventListener("resize", handleResize);
      handleResize();
    }
    return () => window.removeEventListener("resize", handleResize);
  }, [isOpen]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wsChat) wsChat.disconnect();
    };
  }, [wsChat]);

  // Format time
  const formatTime = () => {
    return new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Send message
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setError(null);

    // Add user message
    const userMessage = {
      text: input,
      sender: "user" as const,
      timestamp: formatTime(),
    };

    const currentInput = input;
    setInput("");
    setMessages((prev) => [...prev, userMessage]);

    // Start loading
    setIsLoading(true);
    setDots("");

    try {
      // Connect if needed
      let chat = wsChat;
      if (!chat || !isConnected) {
        chat = await connectToChat();
        if (!chat) {
          setIsLoading(false);
          return;
        }
        setWsChat(chat);
      }

      // Send message
      const success = chat.sendMessage(currentInput);
      if (!success) {
        setError("Failed to send message. Please try again.");
        setIsLoading(false);
        setDots("");
      }
    } catch {
      setError("Failed to send message. Please try again.");
      setIsLoading(false);
      setDots("");
    }
  };

  return (
    <>
      {/* Chat button */}
      <button
        onClick={toggleChat}
        className="fixed bottom-4 right-4 bg-gradient-to-r from-red-500 to-red-700 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 z-50"
        aria-label={isOpen ? "Close chat" : "Open chat"}
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      {/* Chat window */}
      {isOpen && (
        <div
          ref={chatContainerRef}
          className="fixed bottom-20 right-4 w-full md:w-[500px] bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200 z-40 flex flex-col"
          style={{ maxHeight: "calc(100vh - 100px)", height: "600px" }}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-red-500 to-red-700 text-white p-4 flex justify-between items-center">
            <h2 className="text-lg font-semibold">Chat Assistant</h2>
            <div className="flex items-center gap-2">
              {/* Connection status */}
              <div
                className={`w-2 h-2 rounded-full ${
                  isConnected ? "bg-green-400" : "bg-gray-400"
                }`}
                title={isConnected ? "Connected" : "Not connected"}
              />
              <button
                onClick={toggleChat}
                className="text-white hover:text-gray-200 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-gray-50">
            {/* Empty state */}
            {messages.length === 0 && !isLoading && (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <MessageCircle size={48} className="mb-2" />
                <p>Send a message to start chatting!</p>
                <p className="text-sm text-gray-400 mt-1">
                  Connection will be established automatically
                </p>
              </div>
            )}

            {/* Message list */}
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex items-end gap-2 ${
                  message.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {/* AI avatar */}
                {message.sender === "ai" && (
                  <div className="flex-shrink-0 self-start">
                    <div className="h-8 w-8 rounded-full bg-red-500 flex items-center justify-center">
                      <p className="text-white font-bold text-sm">AI</p>
                    </div>
                  </div>
                )}

                {/* Error avatar */}
                {message.sender === "error" && (
                  <div className="flex-shrink-0 self-start">
                    <div className="h-8 w-8 rounded-full bg-yellow-400 flex items-center justify-center">
                      <AlertTriangle size={18} className="text-yellow-800" />
                    </div>
                  </div>
                )}

                {/* Message bubble */}
                <div
                  className={`max-w-[75%] p-3 rounded-2xl shadow-sm break-words ${
                    message.sender === "user"
                      ? "bg-gradient-to-r from-red-500 to-red-700 text-white"
                      : message.sender === "ai"
                      ? "bg-white text-gray-800 border border-gray-200"
                      : "bg-yellow-100 text-yellow-800 border border-yellow-300"
                  }`}
                >
                  {/* Message content */}
                  {message.sender === "ai" || message.sender === "error" ? (
                    <div className="prose prose-sm max-w-none">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {message.text}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{message.text}</p>
                  )}

                  {/* Time */}
                  <div
                    className={`text-xs mt-1 ${
                      message.sender === "user"
                        ? "text-red-100 text-right"
                        : "text-gray-500 text-left"
                    }`}
                  >
                    {message.timestamp}
                  </div>
                </div>

                {/* User avatar */}
                {message.sender === "user" && (
                  <div className="flex-shrink-0 self-start">
                    <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                      <User className="h-5 w-5 text-gray-500" />
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Loading animation */}
            {isLoading && (
              <div className="flex justify-start items-end gap-2">
                <div className="flex-shrink-0 self-start">
                  <div className="h-8 w-8 rounded-full bg-red-500 flex items-center justify-center">
                    <p className="text-white font-bold text-sm">AI</p>
                  </div>
                </div>
                <div className="bg-white text-gray-800 p-3 rounded-2xl shadow-sm border border-gray-200">
                  <p className="text-gray-600">Thinking{dots}</p>
                </div>
              </div>
            )}

            {/* Scroll anchor */}
            <div ref={messagesEndRef} />
          </div>

          {/* Error message */}
          {error && (
            <div className="p-3 border-t border-gray-200 bg-yellow-50 text-yellow-700 text-sm flex items-center gap-2">
              <AlertTriangle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* Input form */}
          <form onSubmit={handleSubmit} className="border-t p-3 flex bg-white">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              disabled={isLoading}
              className="flex-grow px-4 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-gradient-to-r from-red-500 to-red-700 text-white px-4 py-2 rounded-r-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <Send size={20} />
              )}
            </button>
          </form>
        </div>
      )}
    </>
  );
}

export default Chatbot;
