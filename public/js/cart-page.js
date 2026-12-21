(function () {
  "use strict";

  const cartList = document.querySelector("#cart-items");
  const emptyState = document.querySelector("#cart-empty");
  const summary = document.querySelector("#cart-summary");
  const subtotalText = document.querySelector("#cart-subtotal");
  const cartStatus = document.querySelector("#cart-status");

  if (!cartList || !emptyState || !summary || !subtotalText) {
    return;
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

  function createActionButton(label, action, productId, accessibleLabel) {
    const button = createElement("button", "quantity-button", label);
    button.type = "button";
    button.dataset.action = action;
    button.dataset.productId = productId;
    button.setAttribute("aria-label", accessibleLabel);
    return button;
  }

  function renderCartItem(item) {
    const product = window.PRODUCTS.find(function (entry) {
      return entry.id === item.productId;
    });

    if (!product) {
      return null;
    }

    const row = createElement("article", "cart-item");
    const artwork = createElement("div", "cart-item-art " + product.artClass);
    artwork.setAttribute("role", "img");
    artwork.setAttribute("aria-label", product.artLabel);

    const details = createElement("div", "cart-item-details");
    details.appendChild(createElement("p", "card-kicker", product.categoryLabel.toUpperCase()));
    details.appendChild(createElement("h2", "cart-item-title", product.name));
    details.appendChild(createElement("p", "product-creator", product.creator));
    details.appendChild(createElement("p", "cart-item-unit-price", window.NeedleCart.formatMoney(product.price) + " each"));

    const quantityGroup = createElement("div", "quantity-controls");
    quantityGroup.appendChild(createActionButton("−", "decrease", product.id, "Decrease " + product.name + " quantity"));
    quantityGroup.appendChild(createElement("span", "quantity-value", String(item.quantity)));
    quantityGroup.appendChild(createActionButton("+", "increase", product.id, "Increase " + product.name + " quantity"));

    const removeButton = createElement("button", "remove-item", "Remove");
    removeButton.type = "button";
    removeButton.dataset.action = "remove";
    removeButton.dataset.productId = product.id;
    removeButton.setAttribute("aria-label", "Remove " + product.name + " from cart");

    const actions = createElement("div", "cart-item-actions");
    actions.appendChild(quantityGroup);
    actions.appendChild(removeButton);

    const lineTotal = createElement("strong", "cart-line-total", window.NeedleCart.formatMoney(product.price * item.quantity));

    row.appendChild(artwork);
    row.appendChild(details);
    row.appendChild(actions);
    row.appendChild(lineTotal);
    return row;
  }

  function renderCart() {
    const items = window.NeedleCart.getItems();
    cartList.replaceChildren();

    items.forEach(function (item) {
      const row = renderCartItem(item);
      if (row) {
        cartList.appendChild(row);
      }
    });

    const hasItems = items.length > 0;
    emptyState.hidden = hasItems;
    summary.hidden = !hasItems;
    cartList.hidden = !hasItems;
    subtotalText.textContent = window.NeedleCart.formatMoney(window.NeedleCart.getSubtotal());
  }

  cartList.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");
    if (!button) {
      return;
    }

    const productId = button.dataset.productId;
    const action = button.dataset.action;
    const item = window.NeedleCart.getItems().find(function (entry) {
      return entry.productId === productId;
    });

    if (action === "remove") {
      window.NeedleCart.removeItem(productId);
      cartStatus.textContent = "Item removed from your cart.";
    } else if (item && action === "increase") {
      window.NeedleCart.setQuantity(productId, Math.min(item.quantity + 1, 99));
      cartStatus.textContent = "Cart quantity updated.";
    } else if (item && action === "decrease" && item.quantity > 1) {
      window.NeedleCart.setQuantity(productId, item.quantity - 1);
      cartStatus.textContent = "Cart quantity updated.";
    }

    renderCart();
  });

  window.addEventListener("needle:cart-updated", renderCart);
  renderCart();
}());
