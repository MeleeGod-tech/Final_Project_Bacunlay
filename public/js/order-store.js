(function () {
  "use strict";

  const STORAGE_KEY = "needle-current-orders";

  function readAll() {
    try {
      const savedOrders = localStorage.getItem(STORAGE_KEY);

      if (!savedOrders) {
        return [];
      }

      const orders = JSON.parse(savedOrders);

      if (!Array.isArray(orders)) {
        return null;
      }

      return orders.filter(function (order) {
        return order &&
          typeof order.id === "string" &&
          typeof order.placedAt === "string" &&
          order.customer &&
          typeof order.customer.email === "string" &&
          Array.isArray(order.items) &&
          order.totals &&
          typeof order.totals.total === "number";
      });
    } catch (error) {
      return null;
    }
  }

  function save(order) {
    const orders = readAll();

    if (!orders || !order || typeof order.id !== "string") {
      return false;
    }

    const duplicate = orders.some(function (existing) {
      return existing.id === order.id;
    });

    if (duplicate) {
      return false;
    }

    orders.unshift(order);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
      return true;
    } catch (error) {
      return false;
    }
  }

  function getForEmail(email) {
    if (typeof email !== "string" || !email.trim()) {
      return [];
    }

    const orders = readAll();

    if (!orders) {
      return null;
    }

    const normalizedEmail = email.trim().toLowerCase();

    return orders.filter(function (order) {
      return order.customer.email.trim().toLowerCase() === normalizedEmail;
    }).sort(function (first, second) {
      return new Date(second.placedAt).getTime() -
        new Date(first.placedAt).getTime();
    });
  }

  function getById(orderId, email) {
    if (
      typeof orderId !== "string" ||
      typeof email !== "string" ||
      !orderId.trim() ||
      !email.trim()
    ) {
      return null;
    }

    const orders = readAll();

    if (!orders) {
      return null;
    }

    const normalizedEmail = email.trim().toLowerCase();

    return orders.find(function (order) {
      return order.id === orderId &&
        order.customer.email.trim().toLowerCase() === normalizedEmail;
    }) || null;
  }

  function createOrderNumber() {
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomBytes = new Uint8Array(4);

    if (
      window.crypto &&
      typeof window.crypto.getRandomValues === "function"
    ) {
      window.crypto.getRandomValues(randomBytes);
    } else {
      for (let index = 0; index < randomBytes.length; index += 1) {
        randomBytes[index] = Math.floor(Math.random() * 256);
      }
    }

    const suffix = Array.from(randomBytes).map(function (byte) {
      return byte.toString(16).padStart(2, "0");
    }).join("").toUpperCase();

    return "NC-" + datePart + "-" + suffix;
  }

  function formatMoney(amount) {
    return "₱" + Number(amount).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  window.NeedleOrderStore = {
    save: save,
    getForEmail: getForEmail,
    getById: getById,
    createOrderNumber: createOrderNumber,
    formatMoney: formatMoney
  };
}());
