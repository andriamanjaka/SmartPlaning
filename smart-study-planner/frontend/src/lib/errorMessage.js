export function getApiErrorMessage(err, fallback) {
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:4000";
  const frontendOrigin = typeof window !== "undefined" ? window.location.origin : "";

  if (err?.response?.data?.error) return String(err.response.data.error);
  if (typeof err?.response?.data === "string" && err.response.data.trim()) {
    // Express default 404/405 often returns plain text/html like "Cannot DELETE /...".
    return err.response.data.trim().slice(0, 200);
  }
  const msg = String(err?.message || "");
  const isNetwork = err?.code === "ERR_NETWORK" || msg.toLowerCase().includes("network");
  if (isNetwork) {
    return `Backend injoignable (Frontend: ${frontendOrigin}, API: ${apiUrl}). Verifie que le backend tourne et la config CORS/ports.`;
  }
  return fallback;
}
