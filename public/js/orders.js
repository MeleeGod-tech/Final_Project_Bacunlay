(function () {
  "use strict";

  const SESSION_STORAGE_KEY = "needle-current-session";

  const signedOutPanel = document.querySelector("#orders-signed-out");
  const unavailablePanel = document.querySelector("#orders-unavailable");
  const emptyPanel = document.querySelector("#orders-empty");
  const ordersContent = document.querySelector("#orders-content");
  const ordersList = document.querySelector("#orders-list");
  const ordersCustomer = document.querySelector("#orders-customer");

  if (
    !signedOutPanel ||
    !unavailablePanel ||
    !emptyPanel ||
    !ordersContent ||
    !ordersList ||
    !ordersCustomer
  ) {
    return;
  }

  function readSession() {
    try {
      const saved = localStorage.getItem(SESSION_STORAGE_KEY);

      if (!saved) {
        return null;
      }

      const session = JSON.parse(saved);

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
        name: name,
        email: email
      };
    } catch (error) {
      return null;
    }
  }

  function createElement(tagName, className, text) {
    const element = document.createElement(tagName);

    if (className) {
      element.className = className;
    }

    if (text !== undefined) {
      element.textContent = text;
    }

    return element;
  }

  function formatDate(value) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleString("en-PH", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  }

  function clearOrders() {
    ordersList.replaceChildren();
    ordersCustomer.textContent = "";

    signedOutPanel.hidden = true;
    unavailablePanel.hidden = true;
    emptyPanel.hidden = true;
    ordersContent.hidden = true;
  }

  function renderOrders(forceSignedOut) {
    // Remove previously rendered account information before checking
    // the current session. This prevents stale information remaining
    // visible when the active account changes or signs out.
    clearOrders();

    if (forceSignedOut) {
      signedOutPanel.hidden = false;
      return;
    }

    const session = readSession();

    if (!session) {
      signedOutPanel.hidden = false;
      return;
    }

    if (
      !window.NeedleOrderStore ||
      typeof window.NeedleOrderStore.getForEmail !== "function"
    ) {
      unavailablePanel.hidden = false;
      return;
    }

    let orders;

    try {
      orders = window.NeedleOrderStore.getForEmail(session.email);
    } catch (error) {
      unavailablePanel.hidden = false;
      return;
    }

    if (orders === null || !Array.isArray(orders)) {
      unavailablePanel.hidden = false;
      return;
    }

    if (!orders.length) {
      emptyPanel.hidden = false;
      return;
    }

    ordersCustomer.textContent =
      "Showing " + orders.length +
      " demonstration order(s) for " + session.email + ".";

    orders.forEach(function (order) {
      const card = createElement("article", "order-history-card");
      const heading = createElement("div", "order-history-heading");
      const titleGroup = createElement("div", "order-history-title-group");

      const number = createElement("h2", "", order.id);
      const date = createElement(
        "p",
        "order-history-date",
        formatDate(order.placedAt)
      );

      const total = createElement(
        "strong",
        "order-history-total",
        window.NeedleOrderStore.formatMoney(order.totals.total)
      );

      titleGroup.appendChild(number);
      titleGroup.appendChild(date);

      heading.appendChild(titleGroup);
      heading.appendChild(total);

      const itemNames = order.items.map(function (item) {
        return item.name + " \u00D7 " + item.quantity;
      });

      const items = createElement(
        "p",
        "order-history-items",
        itemNames.join(" \u00B7 ")
      );

      const paymentData = order.payment || {};
      const paymentLabel = paymentData.label || "Not recorded";

      const payment = createElement(
        "p",
        "order-history-payment",
        "Payment choice: " + paymentLabel +
          (paymentData.cardLast4
            ? " \u00B7 ending " + paymentData.cardLast4
            : "") +
          (paymentData.provider
            ? " \u00B7 " + paymentData.provider
            : "")
      );

      const link = createElement(
        "a",
        "button button-outline",
        "View receipt"
      );

      link.href =
        "confirmation.html?order=" + encodeURIComponent(order.id);

      card.appendChild(heading);
      card.appendChild(items);
      card.appendChild(payment);
      card.appendChild(link);

      ordersList.appendChild(card);
    });

    ordersContent.hidden = false;
  }

  // Same-tab sign-in/sign-out and account-switch handling.
  window.addEventListener("needle:auth-updated", function (event) {
    const signedOut = Boolean(
      event &&
      event.detail &&
      event.detail.signedOut
    );

    renderOrders(signedOut);
  });

  // Cross-tab session changes. A null key also covers localStorage.clear().
  window.addEventListener("storage", function (event) {
    if (
      event.key === SESSION_STORAGE_KEY ||
      event.key === null
    ) {
      renderOrders(false);
    }
  });

  // Initial page rendering.
  renderOrders(false);
}());