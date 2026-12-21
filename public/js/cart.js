(function () {
  "use strict";

  const STORAGE_KEY = "needle-current-cart";
  let memoryCart = [];

  function normalizeItems(items) {
    if (!Array.isArray(items)) {
      return [];
    }

    return items.filter(function (item) {
      const productExists = window.PRODUCTS.some(function (product) {
        return product.id === item.productId;
      });
      const validQuantity = Number.isInteger(Number(item.quantity)) &&
        Number(item.quantity) >= 1 && Number(item.quantity) <= 99;

      return productExists && validQuantity;
    }).map(function (item) {
      return {
        productId: item.productId,
        quantity: Number(item.quantity)
      };
    });
  }

  function readItems() {
    try {
      const savedItems = localStorage.getItem(STORAGE_KEY);
      return savedItems ? normalizeItems(JSON.parse(savedItems)) : memoryCart.slice();
    } catch (error) {
      // Keep the current tab usable if the browser blocks localStorage.
      return memoryCart.slice();
    }
  }

  function writeItems(items) {
    memoryCart = normalizeItems(items);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryCart));
      return true;
    } catch (error) {
      return false;
    }
  }

  function notifyCartChanged() {
    window.dispatchEvent(new CustomEvent("needle:cart-updated"));
  }

  function addItem(productId) {
    const productExists = window.PRODUCTS.some(function (product) {
      return product.id === productId;
    });

    if (!productExists) {
      return false;
    }

    const items = readItems();
    const existingItem = items.find(function (item) {
      return item.productId === productId;
    });

    if (existingItem) {
      existingItem.quantity = Math.min(existingItem.quantity + 1, 99);
    } else {
      items.push({ productId: productId, quantity: 1 });
    }

    const saved = writeItems(items);
    notifyCartChanged();
    return saved;
  }

  function setQuantity(productId, quantity) {
    const items = readItems();
    const item = items.find(function (entry) {
      return entry.productId === productId;
    });

    if (!item || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return false;
    }

    item.quantity = quantity;
    const saved = writeItems(items);
    notifyCartChanged();
    return saved;
  }

  function removeItem(productId) {
    const remainingItems = readItems().filter(function (item) {
      return item.productId !== productId;
    });
    const saved = writeItems(remainingItems);
    notifyCartChanged();
    return saved;
  }

  function getCount() {
    return readItems().reduce(function (total, item) {
      return total + item.quantity;
    }, 0);
  }

  function getSubtotal() {
    return readItems().reduce(function (total, item) {
      const product = window.PRODUCTS.find(function (entry) {
        return entry.id === item.productId;
      });
      return total + (product ? product.price * item.quantity : 0);
    }, 0);
  }

  function formatMoney(amount) {
    return window.CONFIG.currencySymbol + Number(amount).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  window.NeedleCart = {
    getItems: readItems,
    addItem: addItem,
    setQuantity: setQuantity,
    removeItem: removeItem,
    getCount: getCount,
    getSubtotal: getSubtotal,
    formatMoney: formatMoney
  };
}());
