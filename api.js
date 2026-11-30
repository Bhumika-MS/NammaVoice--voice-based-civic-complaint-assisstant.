/* ==========================================================================
   NammaVoice - api.js
   ALL communication with the Flask backend lives here. No other file calls
   fetch(). The file has three parts:

     1. realApi  - real HTTP requests to API_BASE_URL
     2. mockApi  - demo responses (clearly marked isDemo: true)
     3. NV_API   - what the pages use; picks realApi or mockApi from config

   Pages never need to change when the backend goes live: set USE_MOCK to
   false in config.js. The real endpoints and payload formats in this file match the included Flask backend.

   Security: never put API keys here. AI keys belong on the Flask server.
   ========================================================================== */
(function () {
  const cfg = window.NAMMAVOICE_CONFIG;

  /* ----- Auth token for admin calls (issued by the backend, TBD) ----- */
  let authToken = null;
  try { authToken = sessionStorage.getItem("nv_token"); } catch (e) { /* storage blocked */ }

  /* ----- Shared request helper ----- */
  async function request(path, { method = "GET", json, formData } = {}) {
    const headers = {};
    if (authToken) headers.Authorization = "Bearer " + authToken;
    let body;
    if (formData) {
      body = formData;                       // browser sets the multipart header
    } else if (json !== undefined) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(json);
    }
    let response;
    try {
      response = await fetch(cfg.API_BASE_URL + path, { method, headers, body });
    } catch (networkError) {
      throw new Error("Cannot reach the server. Check your connection and try again.");
    }
    if (!response.ok) {
      let detail = "";
      try { detail = (await response.json()).message || ""; } catch (e) { /* no JSON body */ }
      throw new Error(detail || `Request failed (status ${response.status}).`);
    }
    if (response.status === 204) return {};
    const text = await response.text();
    if (!text) return {};
    try { return JSON.parse(text); } catch (e) { throw new Error("The server returned an unreadable response."); }
  }

  /* ======================================================================
     1. REAL API (talks to Flask)
     ====================================================================== */
  const realApi = {
    getImpactStats: () => request("/stats/impact"),

    /** Wispr Flow is desktop dictation in this build; no transcription API is configured. */
    transcribeVoice() {
      return Promise.reject(new Error("Use Wispr Flow to dictate into the complaint field, or use the browser microphone fallback."));
    },

    /** Image AI verification is not configured in this prototype. */
    verifyImage() {
      return Promise.reject(new Error("Automatic image verification is not connected in this prototype."));
    },

    /** POST /api/complaints as multipart data + optional photo. Returns { id, ...complaint }. */
    createComplaint(fields, photoFile) {
      const form = new FormData();
      form.append("data", JSON.stringify(fields));
      if (photoFile) form.append("photo", photoFile);
      return request("/complaints", { method: "POST", formData: form });
    },

    /** GET /api/complaints (local prototype records). */
    getComplaints: () => request("/complaints"),

    /** GET /api/complaints/{id} */
    getComplaint: (id) => request("/complaints/" + encodeURIComponent(id)),

    /** GET /api/admin/complaints (demo review endpoint; no authentication). */
    getAdminComplaints: () => request("/admin/complaints"),

    /** PATCH /api/admin/complaints/{id} Body: { status }. */
    updateAdminComplaint: (id, changes) =>
      request("/admin/complaints/" + encodeURIComponent(id), { method: "PATCH", json: changes })
  };

  /* ======================================================================
     2. MOCK API (demo only; nothing here is real analysis or real data)
     ====================================================================== */
  const delay = (value, ms = 400) => new Promise((resolve) => setTimeout(() => resolve(value), ms));
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const STORAGE_KEY = "nammavoice_demo_complaints_v1";
  function loadDemoComplaints() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : clone(window.NV_MOCK.complaints);
    } catch (e) { return clone(window.NV_MOCK.complaints); }
  }
  const demoComplaints = loadDemoComplaints();
  function saveDemoComplaints() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(demoComplaints)); } catch (e) { /* private browsing/storage disabled */ }
  }
  let demoVerifyCount = 0;

  const mockApi = {
    getImpactStats: () => delay(window.NV_MOCK.impactStats),

    /** Demo mode cannot hear audio, so it returns a labelled placeholder. */
    transcribeVoice() {
      return delay({ transcript: "", isDemo: true,
        message: "Demo mode: speech recognition is not connected. Please type your complaint." });
    },

    /** Cycles through the four result types so the UI can be shown.
        It does NOT look at the image. Every result says so. */
    verifyImage() {
      const order = ["match", "mismatch", "unclear", "manual_review"];
      const result = order[demoVerifyCount++ % order.length];
      return delay({
        result, isDemo: true, detectedIssue: "Demo sample",
        explanation: "Demo result. No image was analysed. Connect the AI service to get real verification."
      }, 900);
    },

    createComplaint(fields, photoFile) {
      const complaint = {
        ...fields,
        id: "DEMO-" + String(demoComplaints.length + 1).padStart(4, "0"),
        status: "pending", createdAt: new Date().toISOString(),
        photo: photoFile ? { url: null, name: photoFile.name } : null,
        evidenceStatus: photoFile ? "needs_verification" : "none",
        needsManualReview: !photoFile || !fields.location
      };
      demoComplaints.unshift(complaint);
      saveDemoComplaints();
      return delay(clone(complaint));
    },

    getComplaints: () => delay(clone(demoComplaints)),

    getComplaint(id) {
      const found = demoComplaints.find((c) => c.id === id);
      return found ? delay(clone(found)) : Promise.reject(new Error("Complaint not found."));
    },

    getAdminComplaints: () => delay(clone(demoComplaints)),

    updateAdminComplaint(id, changes) {
      const found = demoComplaints.find((c) => c.id === id);
      if (!found) return Promise.reject(new Error("Complaint not found."));
      Object.assign(found, changes);
      saveDemoComplaints();
      return delay(clone(found));
    }
  };

  /* ======================================================================
     3. PUBLIC API used by pages
     ====================================================================== */
  const active = cfg.USE_MOCK ? mockApi : realApi;
  window.NV_API = Object.assign({}, active, {
    /** True while pages show demo data. Pages use this to show "Demo" labels. */
    isMock: () => cfg.USE_MOCK,
    /** Store the token the backend gives a reviewer after login (flow TBD). */
    setAuthToken(token) {
      authToken = token;
      try { sessionStorage.setItem("nv_token", token); } catch (e) { /* ignore */ }
    }
  });
})();
