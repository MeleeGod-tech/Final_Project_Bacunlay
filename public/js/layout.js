(function () {
  "use strict";

  // Keep navigation in one place so every page has the same links and footer.
  const currentPage = document.body.dataset.page || "home";
  const headerTarget = document.querySelector("[data-site-header]");
  const footerTarget = document.querySelector("[data-site-footer]");

  const navigationItems = [
    { key: "home", label: "Home", href: "index.html" },
    { key: "about", label: "About Us", href: "about.html" },
    { key: "contact", label: "Contact", href: "contact.html" }
  ];

  function createNavigationLink(item) {
    const activeAttribute = item.key === currentPage ? ' aria-current="page"' : "";
    return '<a href="' + item.href + '"' + activeAttribute + '>' + item.label + '</a>';
  }

  function renderHeader() {
    if (!headerTarget) {
      return;
    }

    const navigationMarkup = navigationItems.map(createNavigationLink).join("");

    headerTarget.innerHTML = `
      <header class="site-header">
        <a class="brand" href="index.html" aria-label="Needle and Current home">
          <span class="brand-mark" aria-hidden="true">N<span>&amp;</span>C</span>
          <span class="brand-name">NEEDLE <span>&amp;</span> CURRENT</span>
        </a>
        <nav class="main-nav" aria-label="Main navigation">
          ${navigationMarkup}
          <a class="nav-cta" href="index.html#featured">Explore the shop <span aria-hidden="true">↗</span></a>
        </nav>
      </header>
    `;
  }

  function renderFooter() {
    if (!footerTarget) {
      return;
    }

    footerTarget.innerHTML = `
      <footer class="site-footer">
        <div class="footer-brand-group">
          <a class="footer-brand" href="index.html">NEEDLE <span>&amp;</span> CURRENT</a>
          <p>Find your sound. Keep it spinning.</p>
        </div>
        <nav class="footer-nav" aria-label="Footer navigation">
          <a href="index.html">Home</a>
          <a href="about.html">About Us</a>
          <a href="contact.html">Contact</a>
        </nav>
        <small>© 2026 Needle &amp; Current. Made for the love of listening.</small>
      </footer>
    `;
  }

  renderHeader();
  renderFooter();
}());
