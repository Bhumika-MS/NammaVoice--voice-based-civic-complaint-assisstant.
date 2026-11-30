/* NammaVoice local prototype configuration. */
window.NAMMAVOICE_CONFIG = {
  // false = save and retrieve complaints through the local Flask + SQLite backend.
  USE_MOCK: false,
  API_BASE_URL: "http://127.0.0.1:5000/api",
  LANGUAGES: [
    { id: "kn", label: "Kannada", native: "ಕನ್ನಡ", speechCode: "kn-IN" },
    { id: "en", label: "English", native: "English", speechCode: "en-IN" }
  ]
};
