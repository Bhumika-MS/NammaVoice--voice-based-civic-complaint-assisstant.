/* ==========================================================================
   NammaVoice - constants.js
   One source of truth for categories, statuses, evidence and verification
   labels so the landing, report, citizen and admin pages always agree.
   NOTE: The `id` values must be agreed with the backend team.
   ========================================================================== */
window.NV = window.NV || {};

NV.CATEGORIES = [
  { id: "road",        label: "Potholes and damaged roads", kn: "ಗುಂಡಿ ಮತ್ತು ಹಾನಿಗೊಂಡ ರಸ್ತೆ", blurb: "Holes, cracks and worn-out surfaces that make roads unsafe." },
  { id: "garbage",     label: "Garbage",                    kn: "ಕಸ ಸಂಗ್ರಹ",                  blurb: "Uncollected waste and overflowing bins." },
  { id: "water",       label: "Water leakage",              kn: "ನೀರಿನ ಸೋರಿಕೆ",               blurb: "Burst pipes and leaking mains wasting water." },
  { id: "streetlight", label: "Broken streetlights",        kn: "ಬೀದಿ ದೀಪ ಕೆಟ್ಟಿದೆ",           blurb: "Dark streets from lights that no longer work." },
  { id: "drainage",    label: "Drainage problems",          kn: "ಚರಂಡಿ ಸಮಸ್ಯೆ",                blurb: "Blocked or overflowing drains and standing water." },
  { id: "other",       label: "Other civic issues",         kn: "ಇತರೆ ಸಮಸ್ಯೆಗಳು",              blurb: "Anything else that affects your neighbourhood." }
];

NV.STATUSES = [
  { id: "pending",  label: "Pending",     badge: "pending" },
  { id: "progress", label: "In progress", badge: "progress" },
  { id: "resolved", label: "Resolved",    badge: "resolved" }
];

NV.URGENCY = [
  { id: "low", label: "Low" },
  { id: "medium", label: "Medium" },
  { id: "high", label: "High" }
];

/* Result of AI photo verification (returned by POST /verify-image).
   The AI only ADVISES. It never rejects a complaint on its own. */
NV.VERIFICATION = {
  match:         { label: "Match detected",         tone: "ok",   hint: "The photo appears to show the reported problem." },
  mismatch:      { label: "Possible mismatch",      tone: "warn", hint: "The photo may not match the description. You can still submit." },
  unclear:       { label: "Image unclear",          tone: "warn", hint: "The photo is too dark or blurry to analyse. Try retaking it." },
  manual_review: { label: "Manual review required", tone: "info", hint: "A reviewer will look at this complaint." }
};

/* Evidence status (admin-managed). "none" = citizen gave no photo. */
NV.EVIDENCE = {
  none:               { label: "No photo evidence" },
  attached:           { label: "Evidence attached" },
  needs_verification: { label: "Needs verification" },
  verified:           { label: "Verified by reviewer" }
};

/* Photo upload rules shown to the user and checked before upload */
NV.PHOTO_RULES = {
  maxBytes: 5 * 1024 * 1024,
  types: ["image/jpeg", "image/png", "image/webp"],
  label: "JPG, PNG or WebP, up to 5 MB"
};

/* Simple line icons (24x24, stroke = currentColor), reused on every page */
NV.ICONS = {
  road: '<path d="M4 21 9 3M20 21 15 3"/><ellipse cx="12" cy="15" rx="3.5" ry="2"/>',
  garbage: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  water: '<path d="M12 3s6 6.2 6 10.5a6 6 0 0 1-12 0C6 9.2 12 3 12 3z"/><path d="M9.5 14a2.5 2.5 0 0 0 2.5 2.5"/>',
  streetlight: '<path d="M8 21h6M11 21V6a4 4 0 0 1 4-4h2"/><path d="M14 7h6l-1.5 3h-3z"/>',
  drainage: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 6v12M12 6v12M16 6v12"/>',
  other: '<circle cx="12" cy="12" r="9"/><path d="M8 12h.01M12 12h.01M16 12h.01"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'
};

/* Returns a ready-to-insert <svg> string for an icon id. */
NV.icon = function (id, size = 24) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NV.ICONS[id] || NV.ICONS.other}</svg>`;
};

/* Look up a label by id from any of the lists above. */
NV.labelOf = function (list, id) {
  const item = list.find((x) => x.id === id);
  return item ? item.label : id;
};
