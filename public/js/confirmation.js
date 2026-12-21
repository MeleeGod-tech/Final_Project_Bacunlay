(function () {
  "use strict";

  const SESSION_STORAGE_KEY = "needle-current-session";

  const receiptUnavailable = document.querySelector("#receipt-unavailable");
  const receiptCard = document.querySelector("#receipt-card");
  const printButton = document.querySelector("#print-receipt");

  if (!receiptUnavailable || !receiptCard || !printButton) {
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

  function setText(selector, value) {
    const target = document.querySelector(selector);
    target.textContent = value == null ? "" : String(value);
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

  const session = readSession();
  const orderId = new URLSearchParams(window.location.search).get("order");

  if (!session) {
    receiptUnavailable.querySelector("h2").textContent =
      "Please sign in to view this receipt.";
    return;
  }

  const order = window.NeedleOrderStore.getById(orderId, session.email);

  if (!order) {
    return;
  }

  setText("#receipt-order-number", order.id);
  setText("#receipt-order-date", formatDate(order.placedAt));
  setText("#receipt-customer", order.customer.name + "\n" + order.customer.email);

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

  let paymentText = order.payment.label;

  if (order.payment.method === "card" && order.payment.cardLast4) {
    paymentText += " · ending " + order.payment.cardLast4;
  } else if (order.payment.method === "ewallet" && order.payment.provider) {
    paymentText += " · " + order.payment.provider;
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
    unitPrice.textContent = window.NeedleOrderStore.formatMoney(item.unitPrice);
    lineTotal.textContent = window.NeedleOrderStore.formatMoney(item.lineTotal);

    row.appendChild(name);
    row.appendChild(quantity);
    row.appendChild(unitPrice);
    row.appendChild(lineTotal);
    itemBody.appendChild(row);
  });

  const money = window.NeedleOrderStore.formatMoney;

  setText("#receipt-subtotal", money(order.totals.subtotal));
  setText("#receipt-discount", "−" + money(order.totals.discount));
  setText("#receipt-shipping-fee", money(order.totals.shipping));
  setText("#receipt-tax", money(order.totals.tax));
  setText("#receipt-total", money(order.totals.total));

  document.querySelector("#receipt-discount-row").hidden =
    !(order.totals.discount > 0);

  receiptUnavailable.hidden = true;
  receiptCard.hidden = false;

  printButton.addEventListener("click", function () {
    window.print();
  });
}());
