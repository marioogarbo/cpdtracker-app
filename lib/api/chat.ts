import api from "./api";

// Type definitions
export interface ApiError {
  detail?: string;
  [key: string]: unknown; // Allows for additional error properties
}

export type ApiResponse<T> =
  | { status: "success"; data: T; error?: null }
  | { status: "error"; data: null; error: ApiError };

export interface ChatMessage {
  id: string;
  session: string; // Session ID (UUID)
  sender: "user" | "ai";
  content: string;
  created_at: string; // ISO date string
}

export interface ChatSession {
  id: string;
  // user: string; // Assuming user is represented by its ID or a simplified object
  title: string;
  created_at: string;
  updated_at: string;
  messages: ChatMessage[];
  last_message: ChatMessage | null;
}

export interface ChatSessionListItem {
  id: string;
  title: string;
  updated_at: string;
  last_message: {
    content: string;
    sender: "user" | "ai";
    created_at: string;
  } | null;
}

// Streaming response interfaces
export interface StreamDelta {
  delta: string;
}

export interface StreamComplete {
  type: "complete";
  session_id: string;
  message_id: string;
  final_content: string;
}

export interface StreamError {
  type: "error";
  error: string;
  session_id?: string;
}

export interface StreamSessionInfo {
  session_id: string;
  session_title: string;
}

export type StreamEvent = StreamDelta | StreamComplete | StreamError | StreamSessionInfo;

// Helper for consistent error handling
function handleError(
  error: unknown,
  defaultMessage: string,
  consoleMessage: string
): { status: "error"; data: null; error: ApiError } {
  console.error(consoleMessage, error);
  let errorMessage = defaultMessage;
  let errorDetails: ApiError | null = null;

  if (typeof error === "object" && error !== null && "response" in error) {
    const responseError = error as { response?: { data?: ApiError | string } };
    if (responseError.response && responseError.response.data) {
      if (
        typeof responseError.response.data === "object" &&
        responseError.response.data !== null
      ) {
        errorDetails = responseError.response.data as ApiError;
        errorMessage = errorDetails?.detail || errorMessage;
      } else if (typeof responseError.response.data === "string") {
        errorMessage = responseError.response.data;
        errorDetails = { detail: errorMessage };
      }
    }
  }
  return {
    status: "error" as const,
    data: null,
    error: errorDetails || { detail: errorMessage },
  };
}

/**
 * Stream a chat message and get real-time responses
 * @param content The message content
 * @param sessionId Optional session ID for existing conversations
 * @param onDelta Callback for streaming text chunks
 * @param onComplete Callback when streaming is complete
 * @param onError Callback for errors
 * @param onSessionInfo Callback for session information (new sessions)
 */
export async function streamChatMessage({
  content,
  sessionId,
  onDelta,
  onComplete,
  onError,
  onSessionInfo,
}: {
  content: string;
  sessionId?: string;
  onDelta?: (delta: string) => void;
  onComplete?: (data: StreamComplete) => void;
  onError?: (error: StreamError) => void;
  onSessionInfo?: (info: StreamSessionInfo) => void;
}): Promise<void> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://cpdtracker-backend-api-712513641417.australia-southeast1.run.app/api/v1";
  const endpoint = sessionId
    ? `${apiUrl}/chats/${sessionId}/messages/`
    : `${apiUrl}/chats/messages/`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include", // This uses cookies for authentication like your axios config
      body: JSON.stringify({ content }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.error || errorData.detail || errorMessage;
      } catch {
        // Use the default error message if JSON parsing fails
      }
      onError?.({ type: "error", error: errorMessage });
      return;
    }

    const reader = response.body?.getReader();
    if (!reader) {
      onError?.({ type: "error", error: "Failed to get response reader" });
      return;
    }

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // Process complete lines
      const lines = buffer.split("\n");
      buffer = lines.pop() || ""; // Keep the incomplete line in buffer

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          try {
            const jsonStr = line.slice(6); // Remove 'data: ' prefix
            if (jsonStr.trim()) {
              const data = JSON.parse(jsonStr) as StreamEvent;

              if ("delta" in data && data.delta) {
                onDelta?.(data.delta);
              } else if ("type" in data) {
                if (data.type === "complete") {
                  onComplete?.(data);
                } else if (data.type === "error") {
                  onError?.(data);
                }
              } else if ("session_id" in data && "session_title" in data) {
                onSessionInfo?.(data);
              }
            }
          } catch (parseError) {
            console.warn("Failed to parse streaming data:", parseError);
          }
        } else if (line === "event: end") {
          // End of stream
          break;
        }
      }
    }
  } catch (error) {
    console.error("Streaming error:", error);
    onError?.({
      type: "error",
      error: error instanceof Error ? error.message : "Network error occurred",
    });
  }
}

/**
 * Starts a new chat session with an initial message using streaming.
 * @param content The initial message content from the user.
 * @param onDelta Callback for streaming text chunks
 * @param onComplete Callback when streaming is complete
 * @param onError Callback for errors
 * @param onSessionInfo Callback for session information
 */
export async function startNewChatWithMessageStream({
  content,
  onDelta,
  onComplete,
  onError,
  onSessionInfo,
}: {
  content: string;
  onDelta?: (delta: string) => void;
  onComplete?: (data: StreamComplete) => void;
  onError?: (error: StreamError) => void;
  onSessionInfo?: (info: StreamSessionInfo) => void;
}): Promise<void> {
  return streamChatMessage({
    content,
    onDelta,
    onComplete,
    onError,
    onSessionInfo,
  });
}

/**
 * Sends a message to an existing chat session using streaming.
 * @param sessionId The ID of the existing chat session.
 * @param content The content of the message to send.
 * @param onDelta Callback for streaming text chunks
 * @param onComplete Callback when streaming is complete
 * @param onError Callback for errors
 */
export async function sendMessageToSessionStream({
  sessionId,
  content,
  onDelta,
  onComplete,
  onError,
}: {
  sessionId: string;
  content: string;
  onDelta?: (delta: string) => void;
  onComplete?: (data: StreamComplete) => void;
  onError?: (error: StreamError) => void;
}): Promise<void> {
  return streamChatMessage({
    content,
    sessionId,
    onDelta,
    onComplete,
    onError,
  });
}

// Legacy non-streaming functions (kept for backwards compatibility)
/**
 * Starts a new chat session with an initial message.
 * Uses POST /api/chats/messages/ (as per your current urls.py).
 * The backend should create a new ChatSession, the user's message, then the AI's first message.
 * @param content The initial message content from the user.
 * @returns The AI's first message, which includes the new session ID.
 */
export async function startNewChatWithMessage(
  content: string
): Promise<ApiResponse<ChatMessage & { session_id: string }>> {
  try {
    // Your current backend POST /chats/messages/ seems to be for new sessions.
    const response = await api.post(`/chats/messages/`, { content });
    const aiMessage = response.data as ChatMessage;

    if (!aiMessage.session) {
      console.error("AI message received without a session ID after starting new chat.");
      return handleError(
        null, // No direct HTTP error object here, it's a data validation issue
        "Failed to start new chat: AI response did not include session ID.",
        "AI message missing session ID:"
      );
    }
    // The AI's message object (ChatMessage) should contain the `session` field (the new session ID).
    // We explicitly add session_id to the return type for clarity for the calling component.
    return {
      status: "success" as const,
      data: { ...aiMessage, session_id: aiMessage.session },
    };
  } catch (error) {
    return handleError(
      error,
      "Failed to start new chat. Ensure POST /api/chats/messages/ is configured to create a new session and return the AI's first message.",
      "Error starting new chat:"
    );
  }
}

/**
 * Sends a message to an existing chat session.
 * @param sessionId The ID of the existing chat session.
 * @param content The content of the message to send.
 * @returns The AI's response message.
 */
export async function sendMessageToSession(
  sessionId: string,
  content: string
): Promise<ApiResponse<ChatMessage>> {
  try {
    const response = await api.post(`/chats/${sessionId}/messages/`, {
      content,
    });
    // Assumes the backend returns the AI's message upon successful creation
    return {
      status: "success" as const,
      data: response.data as ChatMessage,
    };
  } catch (error) {
    return handleError(
      error,
      "Failed to send message. Ensure backend endpoint POST /api/chats/{sessionId}/messages/ is configured.",
      `Error sending message to session ${sessionId}:`
    );
  }
}

/**
 * Fetches all chat sessions for the authenticated user.
 * Corresponds to GET /api/chats/
 */
export async function getChatSessions(): Promise<ApiResponse<ChatSessionListItem[]>> {
  try {
    const response = await api.get("/chats/");
    return {
      status: "success" as const,
      data: response.data as ChatSessionListItem[],
    };
  } catch (error) {
    return handleError(
      error,
      "Failed to fetch chat sessions",
      "Error fetching chat sessions:"
    );
  }
}

/**
 * Fetches the details of a specific chat session, including its messages.
 * Corresponds to GET /api/chats/{sessionId}/
 * @param sessionId The ID of the chat session to fetch.
 */
export async function getChatSessionDetails(
  sessionId: string
): Promise<ApiResponse<ChatSession>> {
  try {
    const response = await api.get(`/chats/${sessionId}/`);
    return {
      status: "success" as const,
      data: response.data as ChatSession,
    };
  } catch (error) {
    return handleError(
      error,
      `Failed to fetch chat session ${sessionId}`,
      `Error fetching chat session ${sessionId}:`
    );
  }
}
