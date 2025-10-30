// This file handles WebSocket connections to your backend chat consumer

export interface WebSocketMessage {
  message: string;
  session_id?: string;
}

export interface WebSocketResponse {
  type: "delta" | "complete" | "error" | "session_id";
  content?: string;
  full_response?: string;
  error?: string;
  session_id?: string;
}

export class WebSocketChat {
  private ws: WebSocket | null = null;
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;
  private reconnectDelay = 1000; // 1 second
  private currentSessionId: string | null = null;

  constructor(
    private baseUrl: string = process.env.NEXT_PUBLIC_WS_URL ||
      "ws://cpdtracker-backend-api-712513641417.australia-southeast1.run.app",
    private onMessage?: (response: WebSocketResponse) => void,
    private onConnect?: () => void,
    private onDisconnect?: () => void,
    private onError?: (error: string) => void
  ) {}

  // Connect to WebSocket with JWT token
  connect(token: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // Create WebSocket URL with token as query parameter
        const wsUrl = `${this.baseUrl}/ws/chats/?token=${encodeURIComponent(token)}`;

        this.ws = new WebSocket(wsUrl);

        // Set up event handlers
        this.ws.onopen = () => {
          console.log("WebSocket connected!");
          this.isConnected = true;
          this.reconnectAttempts = 0;
          this.onConnect?.();
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const data: WebSocketResponse = JSON.parse(event.data);

            // Handle session_id response
            if (data.type === "session_id" && data.session_id) {
              this.currentSessionId = data.session_id;
            }

            this.onMessage?.(data);
          } catch (error) {
            console.error("Error parsing WebSocket message:", error);
            this.onError?.("Failed to parse server message");
          }
        };

        this.ws.onclose = (event) => {
          console.log("WebSocket disconnected:", event.code, event.reason);
          this.isConnected = false;
          this.onDisconnect?.();

          // Try to reconnect if not a normal closure
          if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(
              `Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`
            );
            setTimeout(
              () => this.connect(token),
              this.reconnectDelay * this.reconnectAttempts
            );
          }
        };

        this.ws.onerror = (error) => {
          console.error("WebSocket error:", error);
          this.onError?.("WebSocket connection error");
          reject(new Error("WebSocket connection failed"));
        };
      } catch (error) {
        console.error("Error creating WebSocket:", error);
        reject(error);
      }
    });
  }

  // Send a message through WebSocket
  sendMessage(message: string, sessionId?: string): boolean {
    if (!this.ws || !this.isConnected) {
      console.error("WebSocket is not connected");
      return false;
    }

    try {
      const data: WebSocketMessage = {
        message: message,
        // Use provided sessionId or current session ID
        session_id: sessionId || this.currentSessionId || undefined,
      };

      this.ws.send(JSON.stringify(data));
      return true;
    } catch (error) {
      console.error("Error sending message:", error);
      return false;
    }
  }

  // Disconnect WebSocket
  disconnect(): void {
    if (this.ws) {
      this.ws.close(1000, "User disconnected");
      this.ws = null;
      this.isConnected = false;
      this.currentSessionId = null;
    }
  }

  // Check if WebSocket is connected
  get connected(): boolean {
    return this.isConnected;
  }

  // Get current session ID
  get sessionId(): string | null {
    return this.currentSessionId;
  }
}

// Helper function to get JWT token from Next.js API route
export async function getAuthToken(): Promise<string | null> {
  try {
    const response = await fetch("/api/auth/token", {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      console.error("Failed to get auth token:", response.status);
      return null;
    }

    const data = await response.json();
    return data.token || null;
  } catch (error) {
    console.error("Error fetching auth token:", error);
    return null;
  }
}
