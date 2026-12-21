(function () {
  "use strict";

  const SESSION_STORAGE_KEY = "needle-current-session";

  const signedOutPanel = document.querySelector("#orders-signed-out");
  const unavailablePanel = document.querySelector("#orders-unavailable");
  const emptyPanel = document.querySelector("#orders-empty");
  const ordersContent = document.querySelector("#orders-content");
  const ordersList = document.querySelector("#orders-list");

  if (
    !signedOutPanel ||
    !unavailablePanel ||
    !emptyPanel ||
    !ordersContent ||
    !ordersList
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
        typeof session.email !== "string" ||
        !session.email.trim()
      ) {
        return null;
      }

      return session;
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

  const session = readSession();

  if (!session) {
    signedOutPanel.hidden = false;
    return;
  }

  const orders = window.NeedleOrderStore.getForEmail(session.email);

  if (orders === null) {
    unavailablePanel.hidden = false;
    return;
  }

  if (!orders.length) {
    emptyPanel.hidden = false;
    return;
  }

  document.querySelector("#orders-customer").textContent =
    "Showing " + orders.length + " demonstration order(s) for " + session.email + ".";

  orders.forEach(function (order) {
    const card = createElement("article", "order-history-card");
    const heading = createElement("div", "order-history-heading");
    const titleGroup = createElement("div", "order-history-title-group");
    const number = createElement("h2", "", order.id);
    const date = createElement("p", "order-history-date", formatDate(order.placedAt));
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
      return item.name + " × " + item.quantity;
    });

    const items = createElement(
      "p",
      "order-history-items",
      itemNames.join(" · ")
    );

    const payment = createElement(
      "p",
      "order-history-payment",
      "Payment choice: " + order.payment.label +
        (order.payment.cardLast4 ? " · ending " + order.payment.cardLast4 : "") +
        (order.payment.provider ? " · " + order.payment.provider : "")
    );

    const link = createElement(
      "a",
      "button button-outline",
      "View receipt"
    );

    link.href = "confirmation.html?order=" + encodeURIComponent(order.id);

    card.appendChild(heading);
    card.appendChild(items);
    card.appendChild(payment);
    card.appendChild(link);

    ordersList.appendChild(card);
  });

  ordersContent.hidden = false;
}());
