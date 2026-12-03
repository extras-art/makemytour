"use client";

export interface SseSubscriptionOptions {
  path: string;
  token?: string | null;
  onEvent: (eventName: string, data: Record<string, unknown>) => void;
  onReconnect?: () => void;
}

const DEFAULT_API_BASE =
  process.env.NODE_ENV === "production"
    ? "https://makemytour-wgfh.onrender.com"
    : "http://localhost:4040";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_BASE;

/**
 * Connects to a backend SSE endpoint using fetch + ReadableStream so JWT
 * Authorization headers can be sent securely without putting tokens in URLs.
 * Automatically reconnects with backoff and triggers onReconnect to recover
 * missed events after temporary disconnections.
 */
export function subscribeSse({
  path,
  token,
  onEvent,
  onReconnect,
}: SseSubscriptionOptions): () => void {
  let closed = false;
  let controller: AbortController | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let attempt = 0;
  let hasConnectedOnce = false;

  const scheduleReconnect = () => {
    if (closed) return;
    attempt += 1;
    const delayMs = Math.min(3000 * attempt, 10000);
    reconnectTimer = setTimeout(() => {
      if (!closed) {
        connect();
      }
    }, delayMs);
  };

  const connect = async () => {
    if (closed) return;
    controller = new AbortController();

    const headers: Record<string, string> = {
      Accept: "text/event-stream",
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${API_BASE}${path}`, {
        method: "GET",
        headers,
        signal: controller.signal,
        cache: "no-store",
      });

      if (!response.ok || !response.body) {
        if (response.status === 401 || response.status === 403) {
          return; // Do not retry unauthorized streams
        }
        scheduleReconnect();
        return;
      }

      if (hasConnectedOnce && onReconnect) {
        onReconnect();
      }
      hasConnectedOnce = true;
      attempt = 0;

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      while (!closed) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const frames = buffer.split(/\r?\n\r?\n/);
        buffer = frames.pop() ?? "";

        for (const frame of frames) {
          if (!frame.trim()) continue;
          let eventName = "message";
          const dataLines: string[] = [];

          for (const line of frame.split(/\r?\n/)) {
            if (line.startsWith(":")) continue;
            if (line.startsWith("event:")) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith("data:")) {
              dataLines.push(line.slice(5).trim());
            }
          }

          if (dataLines.length > 0) {
            const raw = dataLines.join("\n");
            try {
              const parsed = JSON.parse(raw) as Record<string, unknown>;
              onEvent(eventName, parsed);
            } catch {
              onEvent(eventName, { raw });
            }
          }
        }
      }

      if (!closed) {
        scheduleReconnect();
      }
    } catch (err: unknown) {
      if (closed) return;
      if ((err as { name?: string })?.name === "AbortError") return;
      scheduleReconnect();
    }
  };

  connect();

  return () => {
    closed = true;
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    if (controller) {
      controller.abort();
      controller = null;
    }
  };
}
