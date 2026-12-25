export function getApiErrorMessage(error, fallback) {
  const message = error?.data?.error?.message;
  if (typeof message === "string" && message.trim()) return message;

  if (error?.status === "FETCH_ERROR") {
    return "Unable to reach the server. Check your connection and try again.";
  }

  if (error?.status === "PARSING_ERROR") {
    return "The server returned an invalid response. Please try again.";
  }

  return fallback;
}
