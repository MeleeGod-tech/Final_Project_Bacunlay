(function () {
  "use strict";

  const productGrid = document.querySelector("#product-grid");
  const searchInput = document.querySelector("#product-search");
  const categorySelect = document.querySelector("#product-category");
  const sortSelect = document.querySelector("#product-sort");
  const resultCount = document.querySelector("#product-result-count");
  const statusMessage = document.querySelector("#catalog-status");
  const emptyMessage = document.querySelector("#catalog-empty");

  if (!productGrid || !searchInput || !categorySelect || !sortSelect) {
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

  function createProductCard(product) {
    const card = createElement("article", "product-card");
    const artwork = createElement("div", "product-art " + product.artClass);
    const artworkLabel = createElement("span", "product-art-label", product.categoryLabel);
    artwork.setAttribute("role", "img");
    artwork.setAttribute("aria-label", product.artLabel);
    artwork.appendChild(artworkLabel);

    if (product.badge) {
      card.appendChild(createElement("span", "product-badge", product.badge));
    }

    card.appendChild(artwork);

    const copy = createElement("div", "product-card-copy");
    copy.appendChild(createElement("p", "card-kicker", product.categoryLabel.toUpperCase()));
    copy.appendChild(createElement("h2", "product-title", product.name));
    copy.appendChild(createElement("p", "product-creator", product.creator));
    copy.appendChild(createElement("p", "product-description", product.description));

    const footer = createElement("div", "product-card-footer");
    footer.appendChild(createElement("strong", "product-price", window.NeedleCart.formatMoney(product.price)));

    const addButton = createElement("button", "button button-dark product-add", "Add to cart");
    addButton.type = "button";
    addButton.addEventListener("click", function () {
      const saved = window.NeedleCart.addItem(product.id);
      statusMessage.textContent = saved
        ? product.name + " added to your cart. " + window.NeedleCart.getCount() + " items in your cart."
        : "This browser blocked local storage. Your cart changed for this tab only.";
    });
    footer.appendChild(addButton);
    copy.appendChild(footer);
    card.appendChild(copy);

    return card;
  }

  function getVisibleProducts() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    const selectedCategory = categorySelect.value;
    const sortMode = sortSelect.value;

    const visibleProducts = window.PRODUCTS.filter(function (product) {
      const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
      const searchableText = [product.name, product.creator, product.categoryLabel, product.description]
        .join(" ").toLowerCase();
      return matchesCategory && searchableText.includes(searchTerm);
    });

    if (sortMode === "price-low") {
      visibleProducts.sort(function (first, second) {
        return first.price - second.price;
      });
    } else if (sortMode === "price-high") {
      visibleProducts.sort(function (first, second) {
        return second.price - first.price;
      });
    } else {
      visibleProducts.sort(function (first, second) {
        return first.name.localeCompare(second.name);
      });
    }

    return visibleProducts;
  }

  function renderProducts() {
    const visibleProducts = getVisibleProducts();
    productGrid.replaceChildren();
    visibleProducts.forEach(function (product) {
      productGrid.appendChild(createProductCard(product));
    });

    resultCount.textContent = visibleProducts.length +
      (visibleProducts.length === 1 ? " product found" : " products found");
    emptyMessage.hidden = visibleProducts.length !== 0;
  }

  function applyCategoryFromLink() {
    const requestedCategory = new URLSearchParams(window.location.search).get("category");
    const matchingOption = Array.from(categorySelect.options).find(function (option) {
      return option.value === requestedCategory;
    });

    if (matchingOption) {
      categorySelect.value = requestedCategory;
    }
  }

  searchInput.addEventListener("input", renderProducts);
  categorySelect.addEventListener("change", renderProducts);
  sortSelect.addEventListener("change", renderProducts);

  applyCategoryFromLink();
  renderProducts();
}());
