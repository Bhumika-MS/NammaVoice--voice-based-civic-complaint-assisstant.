/* ==========================================================================
   NammaVoice - data/mock-data.js
   *** DEMO DATA ONLY ***  None of this comes from a real backend or AI.
   Used by js/api.js while NAMMAVOICE_CONFIG.USE_MOCK is true.
   Delete or ignore this file once the Flask API is connected.

   Every complaint below follows the shape the real API should return:
   {
     id, description, language, category, urgency, status, createdAt,
     location: { lat, lng, address, source: "gps" | "manual" } | null,
     photo: { url, name } | null,
     verification: { result, detectedIssue, explanation, isDemo } | null,
     evidenceStatus: "none" | "attached" | "needs_verification" | "verified",
     needsManualReview: boolean
   }
   ========================================================================== */
window.NV_MOCK = {
  impactStats: {
    complaintsFiled: 12480,
    resolvedPercent: 68,
    avgResolutionDays: 4.2,
    wardsCovered: 27
  },

  complaints: [
    {
      id: "DEMO-0001", description: "Large pothole near the bus stop, two-wheelers are swerving.",
      language: "en", category: "road", urgency: "high", status: "progress", createdAt: "2026-11-20T09:15:00Z",
      location: { lat: 12.9716, lng: 77.5946, address: "Demo address, Bengaluru", source: "gps" },
      photo: null,
      verification: { result: "match", detectedIssue: "Road damage", explanation: "Demo result. No image was analysed.", isDemo: true },
      evidenceStatus: "needs_verification", needsManualReview: false
    },
    {
      id: "DEMO-0002", description: "ನಮ್ಮ ಬೀದಿಯಲ್ಲಿ ಕಸ ರಾಶಿ ಬಿದ್ದಿದೆ, ಮೂರು ದಿನಗಳಿಂದ ತೆಗೆದಿಲ್ಲ.",
      language: "kn", category: "garbage", urgency: "medium", status: "pending", createdAt: "2026-11-24T14:40:00Z",
      location: { lat: null, lng: null, address: "Demo street, manually entered", source: "manual" },
      photo: null, verification: null, evidenceStatus: "none", needsManualReview: true
    },
    {
      id: "DEMO-0003", description: "Water pipe leaking on the main road since morning.",
      language: "en", category: "water", urgency: "high", status: "resolved", createdAt: "2026-11-10T07:05:00Z",
      location: { lat: 12.9352, lng: 77.6245, address: "Demo address, Bengaluru", source: "gps" },
      photo: null,
      verification: { result: "unclear", detectedIssue: "Unknown", explanation: "Demo result. No image was analysed.", isDemo: true },
      evidenceStatus: "verified", needsManualReview: false
    },
    {
      id: "DEMO-0004", description: "Streetlight not working for a week near the park entrance.",
      language: "en", category: "streetlight", urgency: "low", status: "pending", createdAt: "2026-11-26T18:20:00Z",
      location: { lat: 12.9784, lng: 77.6408, address: "Demo address, Bengaluru", source: "gps" },
      photo: null, verification: null, evidenceStatus: "none", needsManualReview: true
    }
  ]
};
