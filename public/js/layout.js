(function () {
  "use strict";

  // Keep navigation in one place so every page has the same links and footer.
  const currentPage = document.body.dataset.page || "home";
  const headerTarget = document.querySelector("[data-site-header]");
  const footerTarget = document.querySelector("[data-site-footer]");

  const navigationItems = [
    { key: "home", label: "Home", href: "index.html" },
    { key: "shop", label: "Shop", href: "products.html" },
    { key: "about", label: "About Us", href: "about.html" },
    { key: "contact", label: "Contact", href: "contact.html" },
{ key: "account", label: "Sign in", href: "account.html" },
    { key: "cart", label: "Cart", href: "cart.html", cart: true }
  ];

  function getCartCount() {
    try {
      const savedCart = localStorage.getItem("needle-current-cart");
      const items = savedCart ? JSON.parse(savedCart) : [];

      if (!Array.isArray(items)) {
        return 0;
      }

      return items.reduce(function (total, item) {
        const quantity = Number(item.quantity);
        return total + (Number.isInteger(quantity) && quantity > 0 ? quantity : 0);
      }, 0);
    } catch (error) {
      // A blocked browser storage area should not stop the navigation from rendering.
      return 0;
    }
  }

  function getSavedSession() {
    try {
      const savedSession = localStorage.getItem("needle-current-session");
      if (!savedSession) {
        return null;
      }

      const session = JSON.parse(savedSession);

      if (
        !session ||
        typeof session.name !== "string" ||
        typeof session.email !== "string"
      ) {
        return null;
      }

      const name = session.name.trim();
      const email = session.email.trim();

      if (!name || !email) {
        return null;
      }

      return {
        name: name.slice(0, 70),
        email: email.slice(0, 120)
      };
    } catch (error) {
      // Browser storage may be blocked or contain invalid data.
      return null;
    }
  }

  function escapeMarkup(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      };

      return entities[character];
    });
  }

  function createNavigationLink(item) {
    const activeAttribute = item.key === currentPage ? ' aria-current="page"' : "";

    if (item.key === "account") {
      const session = getSavedSession();

      if (session) {
        const safeName = escapeMarkup(session.name);

        return '<a href="' + item.href + '" class="nav-account-link"' +
          activeAttribute + ' aria-label="Account for ' + safeName + '">' +
          'Hi, ' + safeName + '</a>' +
          '<button class="nav-sign-out" type="button" data-sign-out' +
          ' aria-label="Sign out ' + safeName + '">Sign out</button>';
      }

      return '<a href="' + item.href + '"' + activeAttribute + '>Sign in</a>';
    }

    if (item.cart) {
      return '<a href="' + item.href + '" class="cart-nav-link"' + activeAttribute +
        ' aria-label="Cart, ' + getCartCount() + ' items">Cart <span class="cart-badge" data-cart-count>' +
        getCartCount() + '</span></a>';
    }

    return '<a href="' + item.href + '"' + activeAttribute + '>' + item.label + '</a>';
  }
  function updateCartBadge() {
    const badge = document.querySelector("[data-cart-count]");
    const cartLink = badge ? badge.closest("a") : null;

    if (!badge) {
      return;
    }

    const count = getCartCount();
    badge.textContent = String(count);

    if (cartLink) {
      cartLink.setAttribute("aria-label", "Cart, " + count + " items");
    }
  }

  function renderHeader() {
    if (!headerTarget) {
      return;
    }

    const navigationMarkup = navigationItems.map(createNavigationLink).join("");

    headerTarget.innerHTML = `
      <header class="site-header">
        <a class="brand" href="index.html" aria-label="Needle and Current home">
          <span class="brand-mark" aria-hidden="true">
          <span class="brand-letter">N</span>
          <span class="brand-amp">&amp;</span>
          <span class="brand-letter">C</span>
        </span>
          <span class="brand-name">NEEDLE <span>&amp;</span> CURRENT</span>
        </a>
        <nav class="main-nav" aria-label="Main navigation">
          ${navigationMarkup}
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
          <a href="products.html">Shop</a>
          <a href="cart.html">Cart</a>
          <a href="about.html">About Us</a>
          <a href="contact.html">Contact</a>
        </nav>
        <small>© 2026 Needle &amp; Current. Made for the love of listening.</small>
      </footer>
    `;
  }

  if (headerTarget) {
    headerTarget.addEventListener("click", function (event) {
      const target = event.target;
      const signOutButton = target && target.closest
        ? target.closest("[data-sign-out]")
        : null;

      if (!signOutButton) {
        return;
      }

      try {
        localStorage.removeItem("needle-current-session");
      } catch (error) {
        // The auth update event still refreshes the visible navigation.
      }

      window.dispatchEvent(new CustomEvent("needle:auth-updated", {
        detail: { signedOut: true }
      }));
    });
  }
  renderHeader();
  renderFooter();
  updateCartBadge();
  window.addEventListener("needle:cart-updated", updateCartBadge);
  window.addEventListener("needle:auth-updated", function () {
    renderHeader();
    updateCartBadge();
  });
  window.addEventListener("storage", updateCartBadge);
}());
