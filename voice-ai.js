/* Voice adapter. Browser recognition is a local demo aid, not the team's AI backend. */
window.NV_VOICE = {
  supported: !!(window.SpeechRecognition || window.webkitSpeechRecognition),
  createRecognition(language) {
    const Engine = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Engine) return null;
    const recognition = new Engine(); recognition.lang = language === "kn" ? "kn-IN" : "en-IN";
    recognition.interimResults = true; recognition.continuous = false; return recognition;
  }
};
