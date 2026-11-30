/* ==========================================================================
   NammaVoice - components.js
   Injects the shared header and footer so every page stays identical.
   Each page needs: <div id="site-header"></div> and <div id="site-footer"></div>
   and <body data-page="home|report|dashboard|admin">.
   ========================================================================== */
(function () {
  const NAV = [
    { page: "home", href: "index.html", label: "Home" },
    { page: "report", href: "report.html", label: "Report" },
    { page: "dashboard", href: "dashboard.html", label: "My complaints" },
    { page: "admin", href: "admin.html", label: "Admin" }
  ];

  function renderHeader() {
    const current = document.body.dataset.page;
    const links = NAV.map(
      (item) => `<a class="nav__link" href="${item.href}"${item.page === current ? ' aria-current="page"' : ""}>${item.label}</a>`
    ).join("");

    return `
      <header class="site-header">
        <nav class="container nav" aria-label="Main">
          <a class="brand" href="index.html" aria-label="NammaVoice home">
            <img src="assets/logo.svg" alt="" width="34" height="34"> NammaVoice
          </a>
          <button class="nav__toggle" type="button" aria-expanded="false" aria-controls="nav-links">Menu</button>
          <div class="nav__links" id="nav-links">
            ${links}
            <a class="btn btn--primary btn--sm nav__cta" href="report.html">Start reporting</a>
          </div>
        </nav>
      </header>`;
  }

  function renderFooter() {
    return `
      <footer class="site-footer">
        <div class="container">
          <div class="footer__grid">
            <div class="footer__about">
              <a class="brand" href="index.html"><img src="assets/logo.svg" alt="" width="34" height="34"> NammaVoice</a>
              <p>Your Voice. Your City. Your Change. Report civic problems by speaking in Kannada or English.</p>
            </div>
            <div class="footer__col">
              <h2>Pages</h2>
              <ul>
                <li><a href="index.html">Home</a></li>
                <li><a href="report.html">Report a problem</a></li>
                <li><a href="dashboard.html">My complaints</a></li>
                <li><a href="admin.html">Admin dashboard</a></li>
              </ul>
            </div>
            <div class="footer__col">
              <h2>On this page</h2>
              <ul>
                <li><a href="index.html#how-it-works">How it works</a></li>
                <li><a href="index.html#languages">Languages</a></li>
                <li><a href="index.html#categories">Issue categories</a></li>
                <li><a href="index.html#impact">Impact</a></li>
              </ul>
            </div>
          </div>
          <p class="footer__note">NammaVoice is a hackathon prototype. It is not an official government service and does not send complaints to any real authority.</p>
        </div>
      </footer>`;
  }

  /** Mobile menu open/close with correct aria state. */
  function wireMenu() {
    const toggle = document.querySelector(".nav__toggle");
    const links = document.getElementById("nav-links");
    if (!toggle || !links) return;
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && links.classList.contains("is-open")) {
        links.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const header = document.getElementById("site-header");
    const footer = document.getElementById("site-footer");
    if (header) header.outerHTML = renderHeader();
    if (footer) footer.outerHTML = renderFooter();
    wireMenu();
  });
})();
