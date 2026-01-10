//Duration of a widget contact session.
export const WIDGET_CONTACT_SESSION_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours
//Threshold for refreshing a widget contact session.
export const WIDGET_REFRESH_THRESHOLD_MS = 4 * 60 * 60 * 1000; // 4 hours
//Duration of a widget conversation before it will auto-resolve after last agent message.
export const WIDGET_CONVERSATION_AUTO_RESOLVE_DURATION_MS = 1 * 60 * 1000; // 24 hours

//Error codes for Convex errors.
export const CONVEX_ERROR_CODES = {
  UNAUTHORIZED: "UNAUTHORIZED",
  NOT_FOUND: "NOT_FOUND",
  BAD_REQUEST: "BAD_REQUEST",
  INTERNAL_SERVER_ERROR: "INTERNAL_SERVER_ERROR",
  SERVICE_UNAVAILABLE: "SERVICE_UNAVAILABLE",
  GATEWAY_TIMEOUT: "GATEWAY_TIMEOUT",
  PRECONDITION_FAILED: "PRECONDITION_FAILED",
  PAYLOAD_TOO_LARGE: "PAYLOAD_TOO_LARGE",
  UNSUPPORTED_MEDIA_TYPE: "UNSUPPORTED_MEDIA_TYPE",
  CONFLICT: "CONFLICT",
};
