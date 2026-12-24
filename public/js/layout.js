(function () {
  "use strict";

  // Keep navigation in one place so every page has the same links and footer.
  const currentPage = document.body.dataset.page || "home";
  const siteRoot = currentPage === "404" ? "/" : "";
  const headerTarget = document.querySelector("[data-site-header]");
  const footerTarget = document.querySelector("[data-site-footer]");

  const navigationItems = [
    { key: "home", label: "Home", href: "index.html" },
    { key: "shop", label: "Shop", href: "products.html" },
    { key: "listening-room", label: "Listening Room", href: "listening-room.html" },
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

        return '<a href="' + siteRoot + item.href + '" class="nav-account-link"' +
          activeAttribute + ' aria-label="Account for ' + safeName + '">' +
          'Hi, ' + safeName + '</a>' +
          '<button class="nav-sign-out" type="button" data-sign-out' +
          ' aria-label="Sign out ' + safeName + '">Sign out</button>';
      }

      return '<a href="' + siteRoot + item.href + '"' + activeAttribute + '>Sign in</a>';
    }

    if (item.cart) {
      return '<a href="' + siteRoot + item.href + '" class="cart-nav-link"' + activeAttribute +
        ' aria-label="Cart, ' + getCartCount() + ' items">Cart <span class="cart-badge" data-cart-count>' +
        getCartCount() + '</span></a>';
    }

    return '<a href="' + siteRoot + item.href + '"' + activeAttribute + '>' + item.label + '</a>';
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

  function setNavigationOpen(isOpen) {
    if (!headerTarget) {
      return;
    }

    const header = headerTarget.querySelector(".site-header");
    const toggle = headerTarget.querySelector("[data-nav-toggle]");
    const navigation = headerTarget.querySelector("#primary-navigation");

    if (!header || !toggle || !navigation) {
      return;
    }

    const shouldOpen =
      Boolean(isOpen) &&
      window.matchMedia("(max-width: 768px)").matches;

    header.classList.toggle("is-nav-open", shouldOpen);

    toggle.setAttribute("aria-expanded", String(shouldOpen));
    toggle.setAttribute(
      "aria-label",
      shouldOpen ? "Close navigation" : "Open navigation"
    );

    const label = toggle.querySelector("[data-nav-toggle-label]");

    if (label) {
      label.textContent = shouldOpen ? "Close" : "Menu";
    }
  }

  function renderHeader() {
    if (!headerTarget) {
      return;
    }

    const navigationMarkup = navigationItems.map(createNavigationLink).join("");

    headerTarget.innerHTML = `
      <header class="site-header">
        <a class="brand" href="${siteRoot}index.html" aria-label="Needle and Current home">
          <span class="brand-mark" aria-hidden="true">
            <span class="brand-letter">N</span>
            <span class="brand-amp">&amp;</span>
            <span class="brand-letter">C</span>
          </span>
          <span class="brand-name">NEEDLE <span>&amp;</span> CURRENT</span>
        </a>

        <button
          class="nav-toggle"
          type="button"
          data-nav-toggle
          aria-controls="primary-navigation"
          aria-expanded="false"
          aria-label="Open navigation"
        >
          <span data-nav-toggle-label>Menu</span>
          <span class="nav-toggle-icon" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>

        <nav
          id="primary-navigation"
          class="main-nav"
          aria-label="Main navigation"
        >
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
          <a class="footer-brand" href="${siteRoot}index.html">NEEDLE <span>&amp;</span> CURRENT</a>
          <p>Find your sound. Keep it spinning.</p>
        </div>
        <nav class="footer-nav" aria-label="Footer navigation">
          <a href="${siteRoot}index.html">Home</a>
          <a href="${siteRoot}products.html">Shop</a>
          <a href="${siteRoot}listening-room.html">Listening Room</a>
          <a href="${siteRoot}cart.html">Cart</a>
          <a href="${siteRoot}about.html">About Us</a>
          <a href="${siteRoot}contact.html">Contact</a>
        </nav>
        <small>© 2026 Needle &amp; Current. Made for the love of listening.</small>
      </footer>
    `;
  }

  if (headerTarget) {
    headerTarget.addEventListener("click", function (event) {
      const target = event.target;

      const navToggle = target && target.closest
        ? target.closest("[data-nav-toggle]")
        : null;

      if (navToggle) {
        const isExpanded =
          navToggle.getAttribute("aria-expanded") === "true";

        setNavigationOpen(!isExpanded);
        return;
      }

      const navigationControl = target && target.closest
        ? target.closest("#primary-navigation a, #primary-navigation button")
        : null;

      if (navigationControl) {
        setNavigationOpen(false);
      }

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

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape" || !headerTarget) {
      return;
    }

    const toggle = headerTarget.querySelector("[data-nav-toggle]");

    if (toggle && toggle.getAttribute("aria-expanded") === "true") {
      setNavigationOpen(false);
      toggle.focus();
    }
  });

  window.addEventListener("resize", function () {
    if (!window.matchMedia("(max-width: 768px)").matches) {
      setNavigationOpen(false);
    }
  });
  window.addEventListener("needle:cart-updated", updateCartBadge);
  window.addEventListener("needle:auth-updated", function () {
    renderHeader();
    updateCartBadge();
  });
  window.addEventListener("storage", updateCartBadge);
}());
