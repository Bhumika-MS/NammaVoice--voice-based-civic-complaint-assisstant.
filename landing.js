/* ==========================================================================
   NammaVoice - landing.js  (index.html only)
   Renders data-driven sections and loads the demo impact numbers via api.js.
   ========================================================================== */
(function () {
  /* Hero waveform: purely decorative bars, not a real audio signal */
  function renderWaveform() {
    const wave = document.getElementById("sample-wave");
    if (!wave) return;
    const heights = [30, 55, 80, 45, 95, 60, 35, 85, 50, 100, 65, 40, 90, 55, 75, 35, 60, 85, 45, 70, 30, 55];
    wave.innerHTML = heights
      .map((h, i) => `<span style="--h:${h}%;--d:${(i % 7) * 0.12}s"></span>`)
      .join("");
  }

  /* Categories come from constants.js so all pages stay consistent */
  function renderCategories() {
    const grid = document.getElementById("category-grid");
    if (!grid) return;
    grid.innerHTML = NV.CATEGORIES.map(
      (c) => `
      <li class="cat">
        <span class="cat__icon">${NV.icon(c.id, 24)}</span>
        <div>
          <h3>${c.label}</h3>
          <p class="cat__kn" lang="kn">${c.kn}</p>
          <p>${c.blurb}</p>
        </div>
      </li>`
    ).join("");
  }

  /* Languages come from config.js */
  function renderLanguages() {
    const samples = {
      kn: { text: "ನಮ್ಮ ರಸ್ತೆಯಲ್ಲಿ ದೊಡ್ಡ ಗುಂಡಿ ಬಿದ್ದಿದೆ.", lang: "kn" },
      en: { text: "There is a large pothole on our road.", lang: "en" }
    };
    const grid = document.getElementById("language-grid");
    if (!grid) return;
    grid.innerHTML = NAMMAVOICE_CONFIG.LANGUAGES.map(
      (l) => `
      <article class="card lang-card">
        <p class="lang-card__name" lang="${l.id}">${l.native}</p>
        <p class="lang-card__label">Speak in ${l.label}</p>
        <p class="lang-card__sample" lang="${samples[l.id].lang}">${samples[l.id].text}</p>
      </article>`
    ).join("");
  }

  /* Impact numbers: demo values while USE_MOCK is true */
  async function renderStats() {
    const target = document.getElementById("stats");
    if (!target) return;
    try {
      const s = await NV_API.getImpactStats();
      const items = [
        { value: s.complaintsFiled.toLocaleString("en-IN"), label: "complaints filed" },
        { value: s.resolvedPercent + "%", label: "marked resolved" },
        { value: s.avgResolutionDays == null ? "—" : s.avgResolutionDays + " days", label: "average time to resolve" },
        { value: s.wardsCovered == null ? "—" : s.wardsCovered, label: "wards covered" }
      ];
      target.innerHTML = items
        .map((i) => `<div class="stat"><p class="stat__value">${i.value}</p><p class="stat__label">${i.label}</p></div>`)
        .join("");
      document.getElementById("impact-demo").hidden = !NV_API.isMock();
    } catch (error) {
      console.error(error);
      target.innerHTML = '<p>Impact figures could not be loaded right now. Please try again later.</p>';
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderWaveform();
    renderCategories();
    renderLanguages();
    renderStats();
  });
})();
