export type FieldType = "text" | "number" | "boolean";

export interface FieldRow {
  id: string;
  key: string;
  value: string;
  type: FieldType;
  enabled: boolean;
}

export interface HeaderRow {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

export type HttpMethod = "POST" | "GET" | "PUT" | "PATCH" | "DELETE";

export interface SendRequest {
  url: string;
  method: HttpMethod;
  /** Raw JSON string body. Empty string means no body. */
  body: string;
  headers: Record<string, string>;
}

export interface SendResponse {
  ok: boolean;
  status: number;
  statusText: string;
  /** Milliseconds the request took (server-measured). */
  durationMs: number;
  headers: Record<string, string>;
  /** Response body as text. */
  body: string;
  /** Parsed JSON when the body is valid JSON, otherwise null. */
  json: unknown | null;
}

export interface SendError {
  error: string;
  /** Machine-readable error code for the UI to branch on. */
  code:
    | "invalid_url"
    | "blocked_host"
    | "bad_request"
    | "timeout"
    | "network"
    | "unknown";
}

export interface LogEntry {
  id: string;
  at: number;
  request: SendRequest;
  response?: SendResponse;
  error?: SendError;
}
