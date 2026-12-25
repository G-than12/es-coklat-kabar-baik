// Helper bersama untuk validasi form & utilitas ringan
window.AppUtils = {
  isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
  },

  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  },

  onReady(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
    } else {
      callback();
    }
  },
};
