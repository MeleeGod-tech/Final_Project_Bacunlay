(function () {
  "use strict";

  const SESSION_STORAGE_KEY = "needle-current-session";

  const receiptUnavailable = document.querySelector("#receipt-unavailable");
  const receiptCard = document.querySelector("#receipt-card");
  const printButton = document.querySelector("#print-receipt");

  if (!receiptUnavailable || !receiptCard || !printButton) {
    return;
  }

  const orderId = new URLSearchParams(window.location.search).get("order");

  function readSession() {
    try {
      const saved = localStorage.getItem(SESSION_STORAGE_KEY);

      if (!saved) {
        return null;
      }

      const session = JSON.parse(saved);

      if (
        !session ||
        typeof session.email !== "string" ||
        !session.email.trim()
      ) {
        return null;
      }

      return {
        email: session.email.trim()
      };
    } catch (error) {
      return null;
    }
  }

  function setText(selector, value) {
    const target = document.querySelector(selector);

    if (target) {
      target.textContent = value == null ? "" : String(value);
    }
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

  function appendAddress(target, lines) {
    target.replaceChildren();

    lines.filter(Boolean).forEach(function (line, index) {
      if (index > 0) {
        target.appendChild(document.createElement("br"));
      }

      target.appendChild(document.createTextNode(line));
    });
  }

  function clearReceipt() {
    setText("#receipt-order-number", "");
    setText("#receipt-order-date", "");
    setText("#receipt-customer", "");
    setText("#receipt-shipping", "");
    setText("#receipt-billing", "");
    setText("#receipt-payment", "");
    setText("#receipt-subtotal", "");
    setText("#receipt-discount", "");
    setText("#receipt-shipping-fee", "");
    setText("#receipt-tax", "");
    setText("#receipt-total", "");

    const itemBody = document.querySelector("#receipt-items");

    if (itemBody) {
      itemBody.replaceChildren();
    }

    const discountRow = document.querySelector("#receipt-discount-row");

    if (discountRow) {
      discountRow.hidden = true;
    }
  }

  function showUnavailable(message) {
    const heading = receiptUnavailable.querySelector("h2");

    if (heading && message) {
      heading.textContent = message;
    }

    receiptUnavailable.hidden = false;
    receiptCard.hidden = true;
  }

  function renderReceipt(forceSignedOut) {
    // Clear all previously rendered receipt information first.
    receiptCard.hidden = true;
    receiptUnavailable.hidden = true;
    clearReceipt();

    if (forceSignedOut) {
      showUnavailable("Please sign in to view this receipt.");
      return;
    }

    const session = readSession();

    if (!session) {
      showUnavailable("Please sign in to view this receipt.");
      return;
    }

    if (
      !window.NeedleOrderStore ||
      typeof window.NeedleOrderStore.getById !== "function"
    ) {
      showUnavailable(
        "Receipt storage is unavailable. Please try again in this browser."
      );
      return;
    }

    let order;

    try {
      order = window.NeedleOrderStore.getById(orderId, session.email);
    } catch (error) {
      showUnavailable(
        "We could not read this demonstration order. Please try again."
      );
      return;
    }

    if (!order) {
      showUnavailable(
        "We could not find this demo order. Sign in with the account " +
        "that placed the order, then open its order history."
      );
      return;
    }

    setText("#receipt-order-number", order.id);
    setText("#receipt-order-date", formatDate(order.placedAt));
    setText(
      "#receipt-customer",
      order.customer.name + "\n" + order.customer.email
    );

    appendAddress(
      document.querySelector("#receipt-shipping"),
      [
        order.shipping.fullName,
        order.shipping.address,
        order.shipping.city,
        order.shipping.region,
        order.shipping.postalCode,
        order.shipping.phone
      ]
    );

    appendAddress(
      document.querySelector("#receipt-billing"),
      [
        order.billing.address,
        order.billing.city,
        order.billing.region,
        order.billing.postalCode
      ]
    );

    const paymentData = order.payment || {};
    let paymentText = paymentData.label || "Not recorded";

    if (
      paymentData.method === "card" &&
      paymentData.cardLast4
    ) {
      paymentText += " \u00B7 ending " + paymentData.cardLast4;
    } else if (
      paymentData.method === "ewallet" &&
      paymentData.provider
    ) {
      paymentText += " \u00B7 " + paymentData.provider;
    }

    setText("#receipt-payment", paymentText);

    const itemBody = document.querySelector("#receipt-items");
    itemBody.replaceChildren();

    order.items.forEach(function (item) {
      const row = document.createElement("tr");
      const name = document.createElement("th");
      const quantity = document.createElement("td");
      const unitPrice = document.createElement("td");
      const lineTotal = document.createElement("td");

      name.scope = "row";
      name.textContent = item.name;
      quantity.textContent = String(item.quantity);
      unitPrice.textContent =
        window.NeedleOrderStore.formatMoney(item.unitPrice);
      lineTotal.textContent =
        window.NeedleOrderStore.formatMoney(item.lineTotal);

      row.appendChild(name);
      row.appendChild(quantity);
      row.appendChild(unitPrice);
      row.appendChild(lineTotal);

      itemBody.appendChild(row);
    });

    const money = window.NeedleOrderStore.formatMoney;

    setText("#receipt-subtotal", money(order.totals.subtotal));
    setText(
      "#receipt-discount",
      "\u2212" + money(order.totals.discount)
    );
    setText("#receipt-shipping-fee", money(order.totals.shipping));
    setText("#receipt-tax", money(order.totals.tax));
    setText("#receipt-total", money(order.totals.total));

    document.querySelector("#receipt-discount-row").hidden =
      !(order.totals.discount > 0);

    receiptUnavailable.hidden = true;
    receiptCard.hidden = false;
  }

  // Register only once, outside renderReceipt().
  printButton.addEventListener("click", function () {
    if (!receiptCard.hidden) {
      window.print();
    }
  });

  // Same-tab sign-in, sign-out, or account switching.
  window.addEventListener("needle:auth-updated", function (event) {
    const signedOut = Boolean(
      event &&
      event.detail &&
      event.detail.signedOut
    );

    renderReceipt(signedOut);
  });

  // Cross-tab session changes.
  window.addEventListener("storage", function (event) {
    if (
      event.key === SESSION_STORAGE_KEY ||
      event.key === null
    ) {
      renderReceipt(false);
    }
  });

  // Initial page rendering.
  renderReceipt(false);
}());