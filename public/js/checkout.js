(function () {
  "use strict";

  const SESSION_STORAGE_KEY = "needle-current-session";

  const checkoutForm = document.querySelector("#checkout-form");
  const emptyState = document.querySelector("#checkout-empty");
  const checkoutItems = document.querySelector("#checkout-items");
  const checkoutStatus = document.querySelector("#checkout-status");
  const promoInput = document.querySelector("#promo-code");
  const promoStatus = document.querySelector("#promo-status");
  const billingSame = document.querySelector("#billing-same");
  const billingFields = document.querySelector("#billing-fields");
  const cardFields = document.querySelector("#card-fields");
  const walletFields = document.querySelector("#wallet-fields");

  if (
    !checkoutForm ||
    !emptyState ||
    !checkoutItems ||
    !checkoutStatus ||
    !promoInput ||
    !promoStatus ||
    !billingSame ||
    !billingFields ||
    !cardFields ||
    !walletFields
  ) {
    return;
  }

  function readSession() {
    try {
      const savedSession = localStorage.getItem(SESSION_STORAGE_KEY);

      if (!savedSession) {
        return null;
      }

      const session = JSON.parse(savedSession);

      if (
        !session ||
        typeof session.name !== "string" ||
        typeof session.email !== "string" ||
        !session.name.trim() ||
        !session.email.trim()
      ) {
        return null;
      }

      return session;
    } catch (error) {
      return null;
    }
  }

  // Checkout is only available to a signed-in demonstration customer.
  if (!readSession()) {
    window.location.replace("account.html?return=checkout.html");
    return;
  }

  const cartItems = window.NeedleCart.getItems();

  if (!cartItems.length) {
    checkoutForm.hidden = true;
    emptyState.hidden = false;
    return;
  }

  let appliedPromo = null;

  function roundMoney(amount) {
    return Math.round((amount + Number.EPSILON) * 100) / 100;
  }

  function formatMoney(amount) {
    return window.NeedleCart.formatMoney(roundMoney(amount));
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

  function showCheckoutStatus(message, isError) {
    checkoutStatus.textContent = message;
    checkoutStatus.hidden = false;
    checkoutStatus.classList.toggle("is-error", Boolean(isError));
    checkoutStatus.focus();
  }

  function renderItems() {
    checkoutItems.replaceChildren();

    window.NeedleCart.getItems().forEach(function (item) {
      const product = window.PRODUCTS.find(function (entry) {
        return entry.id === item.productId;
      });

      if (!product) {
        return;
      }

      const row = createElement("li", "checkout-item");
      const details = createElement("span", "checkout-item-name");
      const quantity = createElement(
        "span",
        "checkout-item-quantity",
        "× " + item.quantity
      );
      const total = createElement(
        "strong",
        "checkout-item-total",
        formatMoney(product.price * item.quantity)
      );

      details.textContent = product.name;
      row.appendChild(details);
      row.appendChild(quantity);
      row.appendChild(total);
      checkoutItems.appendChild(row);
    });
  }

  function calculateDiscount(subtotal) {
    if (!appliedPromo) {
      return 0;
    }

    if (appliedPromo.type === "percent") {
      return Math.min(
        subtotal,
        roundMoney(subtotal * appliedPromo.value / 100)
      );
    }

    if (appliedPromo.type === "fixed") {
      return Math.min(subtotal, appliedPromo.value);
    }

    return 0;
  }

  function renderTotals() {
    const subtotal = window.NeedleCart.getSubtotal();
    const discount = calculateDiscount(subtotal);
    const discountedSubtotal = Math.max(0, subtotal - discount);
    const shipping = window.CONFIG.shippingFee;
    const tax = roundMoney(discountedSubtotal * window.CONFIG.taxRate);
    const total = roundMoney(discountedSubtotal + shipping + tax);

    document.querySelector("#summary-subtotal").textContent = formatMoney(subtotal);
    document.querySelector("#summary-discount").textContent = "−" + formatMoney(discount);
    document.querySelector("#summary-shipping").textContent = formatMoney(shipping);
    document.querySelector("#summary-tax").textContent = formatMoney(tax);
    document.querySelector("#summary-total").textContent = formatMoney(total);

    document.querySelector("#summary-discount-row").hidden = discount <= 0;
  }

  function updateBillingFields() {
    const useShippingAddress = billingSame.checked;

    billingFields.hidden = useShippingAddress;

    billingFields.querySelectorAll("input").forEach(function (input) {
      input.required = !useShippingAddress;
    });
  }

  function updatePaymentFields() {
    const selectedPayment = checkoutForm.querySelector(
      'input[name="payment-method"]:checked'
    ).value;

    const useCard = selectedPayment === "card";
    const useWallet = selectedPayment === "ewallet";

    cardFields.hidden = !useCard;
    walletFields.hidden = !useWallet;

    cardFields.querySelectorAll("input").forEach(function (input) {
      input.required = useCard;
    });

    walletFields.querySelectorAll("input, select").forEach(function (input) {
      input.required = useWallet;
    });
  }

  function applyPromoCode() {
    const code = promoInput.value.trim().toUpperCase();

    if (!code) {
      appliedPromo = null;
      promoStatus.textContent = "Promo code removed.";
      renderTotals();
      return;
    }

    const promoCodes = window.CONFIG.promoCodes;
    const isValid = Object.prototype.hasOwnProperty.call(promoCodes, code);

    if (!isValid) {
      appliedPromo = null;
      promoStatus.textContent = "That promo code is not valid.";
      renderTotals();
      return;
    }

    appliedPromo = {
      code: code,
      type: promoCodes[code].type,
      value: promoCodes[code].value
    };

    promoStatus.textContent = "Promo code " + code + " applied.";
    renderTotals();
  }

  function passesLuhnCheck(value) {
    const digits = value.replace(/[\s-]/g, "");

    if (!/^[0-9]{13,19}$/.test(digits)) {
      return false;
    }

    let sum = 0;
    let doubleDigit = false;

    for (let index = digits.length - 1; index >= 0; index -= 1) {
      let digit = Number(digits[index]);

      if (doubleDigit) {
        digit *= 2;

        if (digit > 9) {
          digit -= 9;
        }
      }

      sum += digit;
      doubleDigit = !doubleDigit;
    }

    return sum % 10 === 0;
  }

  function passesExpiryCheck(value) {
    const match = value.match(/^(0[1-9]|1[0-2])\/([0-9]{2})$/);

    if (!match) {
      return false;
    }

    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    const expiryEnd = new Date(year, month, 0, 23, 59, 59, 999);

    return expiryEnd.getTime() >= Date.now();
  }

  function validateSelectedPayment() {
    const selectedPayment = checkoutForm.querySelector(
      'input[name="payment-method"]:checked'
    ).value;

    if (selectedPayment !== "card") {
      return true;
    }

    const cardName = document.querySelector("#card-name");
    const cardNumber = document.querySelector("#card-number");
    const cardExpiry = document.querySelector("#card-expiry");
    const cardCvv = document.querySelector("#card-cvv");

    if (cardName.value.trim().length < 2) {
      showCheckoutStatus("Enter the name shown on the demonstration card.", true);
      cardName.focus();
      return false;
    }

    if (!passesLuhnCheck(cardNumber.value)) {
      showCheckoutStatus("The card number did not pass the Luhn check. Use a test value only.", true);
      cardNumber.focus();
      return false;
    }

    if (!passesExpiryCheck(cardExpiry.value.trim())) {
      showCheckoutStatus("Enter a valid, unexpired date in MM/YY format.", true);
      cardExpiry.focus();
      return false;
    }

    if (!/^[0-9]{3,4}$/.test(cardCvv.value)) {
      showCheckoutStatus("Enter a 3- or 4-digit demonstration CVV.", true);
      cardCvv.focus();
      return false;
    }

    return true;
  }

  document.querySelector("#apply-promo").addEventListener("click", applyPromoCode);

  promoInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      applyPromoCode();
    }
  });

  billingSame.addEventListener("change", updateBillingFields);

  checkoutForm.querySelectorAll('input[name="payment-method"]').forEach(function (input) {
    input.addEventListener("change", updatePaymentFields);
  });

  let isSubmitting = false;

  checkoutForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    if (!checkoutForm.reportValidity()) {
      return;
    }

    if (!validateSelectedPayment()) {
      return;
    }

    const session = readSession();

    if (!session) {
      window.location.replace("account.html?return=checkout.html");
      return;
    }

    const currentItems = window.NeedleCart.getItems();

    if (!currentItems.length) {
      showCheckoutStatus("Your cart is empty. Add a product before placing a demo order.", true);
      return;
    }

    const shipping = {
      fullName: document.querySelector("#shipping-name").value.trim(),
      email: document.querySelector("#shipping-email").value.trim(),
      phone: document.querySelector("#shipping-phone").value.trim(),
      address: document.querySelector("#shipping-address").value.trim(),
      city: document.querySelector("#shipping-city").value.trim(),
      region: document.querySelector("#shipping-region").value.trim(),
      postalCode: document.querySelector("#shipping-postal").value.trim()
    };

    const billing = billingSame.checked
      ? {
          address: shipping.address,
          city: shipping.city,
          region: shipping.region,
          postalCode: shipping.postalCode
        }
      : {
          address: document.querySelector("#billing-address").value.trim(),
          city: document.querySelector("#billing-city").value.trim(),
          region: document.querySelector("#billing-region").value.trim(),
          postalCode: document.querySelector("#billing-postal").value.trim()
        };

    const selectedPayment = checkoutForm.querySelector(
      'input[name="payment-method"]:checked'
    ).value;

    const payment = {
      method: selectedPayment,
      label: "Cash on delivery"
    };

    if (selectedPayment === "card") {
      const cardDigits = document.querySelector("#card-number").value.replace(/\D/g, "");
      payment.label = "Card demonstration";
      payment.cardLast4 = cardDigits.slice(-4);
    } else if (selectedPayment === "ewallet") {
      payment.label = "E-wallet demonstration";
      payment.provider = document.querySelector("#wallet-provider").value;
    }

    const subtotal = window.NeedleCart.getSubtotal();
    const discount = calculateDiscount(subtotal);
    const discountedSubtotal = Math.max(0, subtotal - discount);
    const shippingFee = window.CONFIG.shippingFee;
    const tax = roundMoney(discountedSubtotal * window.CONFIG.taxRate);
    const total = roundMoney(discountedSubtotal + shippingFee + tax);

    const orderItems = currentItems.map(function (item) {
      const product = window.PRODUCTS.find(function (entry) {
        return entry.id === item.productId;
      });

      if (!product) {
        return null;
      }

      return {
        productId: product.id,
        name: product.name,
        creator: product.creator,
        category: product.categoryLabel,
        unitPrice: product.price,
        quantity: item.quantity,
        lineTotal: roundMoney(product.price * item.quantity)
      };
    }).filter(Boolean);

    if (!orderItems.length || orderItems.length !== currentItems.length) {
      showCheckoutStatus("A cart item could not be verified. Please review your cart and try again.", true);
      return;
    }

    const order = {
      id: window.NeedleOrderStore.createOrderNumber(),
      placedAt: new Date().toISOString(),
      customer: {
        name: session.name,
        email: session.email
      },
      shipping: shipping,
      billing: billing,
      billingSameAsShipping: billingSame.checked,
      payment: payment,
      items: orderItems,
      totals: {
        subtotal: roundMoney(subtotal),
        discount: roundMoney(discount),
        promoCode: appliedPromo ? appliedPromo.code : "",
        shipping: roundMoney(shippingFee),
        tax: roundMoney(tax),
        total: roundMoney(total)
      },
      currencyCode: window.CONFIG.currencyCode
    };

    isSubmitting = true;

    const submitButton = checkoutForm.querySelector('button[type="submit"]');

    if (submitButton) {
      submitButton.disabled = true;
    }

    // Clear sensitive payment fields before storing any order record.
    // Only the card's last four digits or wallet provider are retained.
    document.querySelector("#card-number").value = "";
    document.querySelector("#card-expiry").value = "";
    document.querySelector("#card-cvv").value = "";
    document.querySelector("#wallet-mobile").value = "";

    if (!window.NeedleOrderStore.save(order)) {
      isSubmitting = false;

      if (submitButton) {
        submitButton.disabled = false;
      }

      showCheckoutStatus(
        "The demo order could not be saved in this browser. No payment was processed and your cart has not been cleared. Please review the form and try again.",
        true
      );
      return;
    }

    // Clear cart contents only after the order snapshot was saved successfully.
    currentItems.forEach(function (item) {
      window.NeedleCart.removeItem(item.productId);
    });

    window.location.assign(
      "confirmation.html?order=" + encodeURIComponent(order.id)
    );
  });
  updateBillingFields();
  updatePaymentFields();
  renderItems();
  renderTotals();
}());
