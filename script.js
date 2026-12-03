const CART_STORAGE_KEY = "dressStoreCart";
const WISHLIST_STORAGE_KEY = "dressStoreWishlist";
const ORDERS_STORAGE_KEY = "dressStoreDemoOrders";
const STORE_WHATSAPP_NUMBER = "";
const FEATURED_PRODUCT = {
  id: "featured-floral-kurti",
  name: "Elegant Floral Kurti",
  price: 799,
  image: "kurti1.webp"
};

function loadCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    if (!Array.isArray(savedCart)) {
      throw new TypeError("Saved cart data must be an array.");
    }

    return savedCart.filter((item) =>
      item &&
      (typeof item.id === "number" || typeof item.id === "string") &&
      typeof item.name === "string" &&
      Number.isFinite(Number(item.price)) &&
      Number(item.price) >= 0 &&
      Number.isInteger(Number(item.quantity)) &&
      Number(item.quantity) > 0
    ).map((item) => ({
      ...item,
      price: Number(item.price),
      quantity: Number(item.quantity)
    }));
  } catch (error) {
    console.error("Could not read the saved shopping cart.", error);
    return [];
  }
}

let cart = loadCart();
let wishlist = loadWishlist();
let previouslyFocusedElement = null;
let isCheckoutMode = false;
let appliedCoupon = "";
let couponDiscountRate = 0;
let completedOrder = null;

const cartModal = document.createElement("div");
cartModal.className = "cart-modal";
cartModal.hidden = true;
cartModal.innerHTML = `
  <section class="cart-dialog" role="dialog" aria-modal="true" aria-labelledby="cartTitle" tabindex="-1">
    <header class="cart-dialog-header">
      <div>
        <p class="eyebrow">Your selection</p>
        <h2 id="cartTitle">Shopping cart</h2>
      </div>
      <button class="cart-close" type="button" aria-label="Close shopping cart">&times;</button>
    </header>
    <div class="cart-items" aria-live="polite"></div>
    <form class="order-checkout" id="orderCheckoutForm" hidden>
      <div class="order-checkout-heading">
        <h3>Delivery details</h3>
        <p>Enter your details to try the demo checkout.</p>
      </div>
      <label class="checkout-field">
        <span>Full name</span>
        <input name="name" type="text" autocomplete="name" required />
      </label>
      <label class="checkout-field">
        <span>Email address</span>
        <input name="email" type="email" autocomplete="email" required />
      </label>
      <label class="checkout-field">
        <span>Mobile number</span>
        <input name="phone" type="tel" autocomplete="tel" inputmode="numeric" pattern="[0-9]{10,15}" minlength="10" maxlength="15" title="Enter 10 to 15 digits, including country code if needed" required />
      </label>
      <label class="checkout-field">
        <span>Delivery address</span>
        <textarea name="address" rows="3" autocomplete="street-address" required></textarea>
      </label>
      <label class="checkout-field">
        <span>Payment method</span>
        <select name="payment" required>
          <option value="UPI" selected>UPI (demo gateway)</option>
          <option value="Card">Card (demo gateway)</option>
          <option value="Cash on delivery">Cash on delivery</option>
        </select>
      </label>
      <p class="checkout-note">Demo only: no money is charged and no card details are collected. Real payment and order processing are not connected.</p>
      <p class="checkout-feedback" role="status" aria-live="polite"></p>
    </form>
    <section class="order-confirmation" aria-live="polite" hidden>
      <p class="order-confirmation-icon" aria-hidden="true">✓</p>
      <h3>Demo order placed</h3>
      <p class="order-confirmation-reference"></p>
      <p class="order-confirmation-payment"></p>
      <p class="order-confirmation-notice"></p>
      <a class="order-confirmation-whatsapp" target="_blank" rel="noopener" hidden>Send order to store on WhatsApp</a>
    </section>
    <footer class="cart-dialog-footer">
      <div class="coupon-entry">
        <label for="couponCode">Have a coupon?</label>
        <div class="coupon-entry-controls">
          <input id="couponCode" type="text" autocomplete="off" placeholder="Enter code" />
          <button class="coupon-apply" type="button">Apply</button>
        </div>
        <p class="coupon-feedback" role="status" aria-live="polite"></p>
      </div>
      <div class="cart-total-row cart-subtotal-row"><span>Items total</span><strong class="cart-subtotal">₹0</strong></div>
      <div class="cart-total-row cart-discount-row" hidden><span>Coupon discount</span><strong class="cart-discount">−₹0</strong></div>
      <div class="cart-total-row"><span>Total</span><strong class="cart-total">₹0</strong></div>
      <button class="btn btn-primary cart-order-start" type="button">Proceed to checkout</button>
      <button class="btn btn-primary cart-submit-order" type="submit" form="orderCheckoutForm" hidden>Complete demo order</button>
      <button class="btn btn-secondary cart-order-back" type="button" hidden>Back to bag</button>
      <button class="btn btn-primary cart-continue" type="button">Continue shopping</button>
    </footer>
  </section>
`;
document.body.appendChild(cartModal);

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    return true;
  } catch (error) {
    console.error("Could not save the shopping cart.", error);
    return false;
  }
}

function loadWishlist() {
  try {
    const savedWishlist = JSON.parse(localStorage.getItem(WISHLIST_STORAGE_KEY) || "[]");
    if (!Array.isArray(savedWishlist)) {
      throw new TypeError("Saved wishlist data must be an array.");
    }

    return savedWishlist.filter((item) =>
      item &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      Number.isFinite(Number(item.price)) &&
      typeof item.image === "string"
    ).map((item) => ({ ...item, price: Number(item.price) }));
  } catch (error) {
    console.error("Could not read the saved wishlist.", error);
    return [];
  }
}

function saveWishlist() {
  try {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    return true;
  } catch (error) {
    console.error("Could not save the wishlist.", error);
    return false;
  }
}

function showToast(message) {
  let toast = document.querySelector(".store-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "store-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function toggleWishlist(product) {
  const isSaved = wishlist.some((item) => item.id === product.id);
  wishlist = isSaved
    ? wishlist.filter((item) => item.id !== product.id)
    : [...wishlist, product];
  const saved = saveWishlist();
  updateWishlistButtons();
  showToast(saved
    ? (isSaved ? "Removed from your wishlist." : "Saved to your wishlist.")
    : "Wishlist changed for this visit, but couldn't be saved on this device.");
}

function updateWishlistButtons() {
  document.querySelectorAll("[data-wishlist-id]").forEach((button) => {
    const isSaved = wishlist.some((item) => item.id === button.dataset.wishlistId);
    button.classList.toggle("is-saved", isSaved);
    button.setAttribute("aria-pressed", String(isSaved));
    button.setAttribute("aria-label", isSaved ? "Remove from wishlist" : "Add to wishlist");
    if (button.classList.contains("wishlist-btn")) {
      button.textContent = isSaved ? "♥ Saved" : "♡ Wishlist";
    }
  });
}

function setupCollectionWishlist() {
  document.querySelectorAll(".collection-card").forEach((card) => {
    const imageLink = card.querySelector(".collection-image");
    if (!imageLink) return;

    const productName = card.querySelector("h3")?.textContent.trim();
    const image = imageLink.querySelector("img");
    const price = Number(card.dataset.price);
    if (!productName || !image || !Number.isFinite(price)) return;

    const product = {
      id: `collection-${productName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      name: productName,
      price,
      image: image.getAttribute("src")
    };
    const button = document.createElement("button");
    button.className = "collection-wishlist";
    button.type = "button";
    button.dataset.wishlistId = product.id;
    button.textContent = "♡";
    button.setAttribute("aria-label", "Add to wishlist");
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => toggleWishlist(product));
    card.insertBefore(button, imageLink.nextSibling);
  });
}

function setupWishlistPage() {
  const grid = document.getElementById("wishlistGrid");
  const emptyMessage = document.getElementById("wishlistEmpty");
  if (!grid || !emptyMessage) return;

  grid.replaceChildren();
  emptyMessage.hidden = wishlist.length > 0;
  wishlist.forEach((product) => {
    const card = document.createElement("article");
    card.className = "wishlist-card";

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.name;
    image.loading = "lazy";
    image.decoding = "async";

    const details = document.createElement("div");
    details.className = "wishlist-card-body";
    const name = document.createElement("h2");
    name.textContent = product.name;
    const price = document.createElement("p");
    price.className = "price";
    price.textContent = `₹${product.price}`;

    const actions = document.createElement("div");
    actions.className = "wishlist-actions";
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "wishlist-remove";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", `Remove ${product.name} from wishlist`);
    removeButton.addEventListener("click", () => {
      toggleWishlist(product);
      setupWishlistPage();
    });

    const shopLink = document.createElement("a");
    shopLink.href = "dressing.html";
    shopLink.className = "text-link";
    shopLink.textContent = "Continue shopping";
    actions.append(removeButton, shopLink);
    details.append(name, price, actions);
    card.append(image, details);
    grid.appendChild(card);
  });
}

function setupProductOrderButtons() {
  document.querySelectorAll(".collection-card, .product-card, .related-card").forEach((card) => {
    const name = card.querySelector("h3")?.textContent.trim();
    const image = card.querySelector("img");
    const priceText = card.dataset.price ||
      card.querySelector(".collection-card-bottom > span, .price, .related-body p")?.textContent;
    const price = Number(String(priceText || "").replace(/[^\d]/g, ""));
    if (!name || !image || !Number.isFinite(price) || price <= 0) return;

    const product = {
      id: `store-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
      name,
      price,
      image: image.getAttribute("src")
    };
    const button = document.createElement("button");
    button.className = "product-order-button";
    button.type = "button";
    button.textContent = "Add to Bag";
    button.setAttribute("aria-label", `Add ${name} to bag`);
    button.addEventListener("click", () => {
      const existingItem = cart.find((item) =>
        item.id === product.id && !item.size && !item.color
      );
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        cart.push({ ...product, quantity: 1 });
      }

      const saved = saveCart();
      updateCartCount();
      showToast(saved
        ? `${name} added to your bag.`
        : `${name} added for this visit, but your bag couldn't be saved on this device.`);
    });

    const cardBody = card.querySelector(".collection-card-body, .card-body, .related-body");
    cardBody?.appendChild(button);
  });
}

function getCartCount() {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

function updateCartCount() {
  const count = getCartCount();
  document.querySelectorAll(".cart-count").forEach((badge) => {
    badge.textContent = String(count);
    badge.hidden = count === 0;
  });
}

function renderCart() {
  const itemsContainer = cartModal.querySelector(".cart-items");
  const totalElement = cartModal.querySelector(".cart-total");
  const subtotalElement = cartModal.querySelector(".cart-subtotal");
  const discountRow = cartModal.querySelector(".cart-discount-row");
  const discountElement = cartModal.querySelector(".cart-discount");
  itemsContainer.replaceChildren();

  if (cart.length === 0) {
    isCheckoutMode = false;
    appliedCoupon = "";
    couponDiscountRate = 0;
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "cart-empty";
    emptyMessage.textContent = "Your cart is empty.";
    itemsContainer.appendChild(emptyMessage);
    subtotalElement.textContent = "₹0";
    totalElement.textContent = "₹0";
    discountRow.hidden = true;
    updateCartCheckoutView();
    return;
  }

  let cartSubtotal = 0;
  cart.forEach((item, index) => {
    const lineTotal = item.price * item.quantity;
    cartSubtotal += lineTotal;

    const cartItem = document.createElement("article");
    cartItem.className = "cart-item";

    const image = document.createElement("img");
    image.src = item.image || "";
    image.alt = item.name;

    const details = document.createElement("div");
    details.className = "cart-item-details";

    const name = document.createElement("h3");
    name.textContent = item.name;
    const variant = document.createElement("p");
    variant.textContent = [item.size && `Size: ${item.size}`, item.color && `Color: ${item.color}`]
      .filter(Boolean)
      .join(" · ");
    const quantity = document.createElement("p");
    quantity.textContent = `Quantity: ${item.quantity}`;
    const price = document.createElement("strong");
    price.textContent = `₹${lineTotal}`;
    const quantityControls = document.createElement("div");
    quantityControls.className = "cart-quantity";
    quantityControls.setAttribute("aria-label", `Change quantity of ${item.name}`);
    const decreaseButton = document.createElement("button");
    decreaseButton.type = "button";
    decreaseButton.textContent = "−";
    decreaseButton.setAttribute("aria-label", `Decrease quantity of ${item.name}`);
    const quantityValue = document.createElement("span");
    quantityValue.textContent = String(item.quantity);
    const increaseButton = document.createElement("button");
    increaseButton.type = "button";
    increaseButton.textContent = "+";
    increaseButton.setAttribute("aria-label", `Increase quantity of ${item.name}`);
    const changeQuantity = (amount) => {
      const nextQuantity = item.quantity + amount;
      if (nextQuantity < 1) return;
      cart[index].quantity = nextQuantity;
      saveCart();
      updateCartCount();
      renderCart();
    };
    decreaseButton.addEventListener("click", () => changeQuantity(-1));
    increaseButton.addEventListener("click", () => changeQuantity(1));
    quantityControls.append(decreaseButton, quantityValue, increaseButton);
    const removeButton = document.createElement("button");
    removeButton.className = "cart-remove";
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", () => {
      cart.splice(index, 1);
      saveCart();
      updateCartCount();
      renderCart();
      updateProductCartButton();
    });

    details.append(name, variant, quantity, quantityControls, price, removeButton);
    cartItem.append(image, details);
    itemsContainer.appendChild(cartItem);
  });

  const discount = Math.round(cartSubtotal * couponDiscountRate);
  subtotalElement.textContent = `₹${cartSubtotal}`;
  totalElement.textContent = `₹${cartSubtotal - discount}`;
  discountElement.textContent = `−₹${discount}`;
  discountRow.hidden = discount === 0;
  updateCartCheckoutView();
}

function applyCoupon() {
  const couponInput = cartModal.querySelector("#couponCode");
  const feedback = cartModal.querySelector(".coupon-feedback");
  const code = couponInput.value.trim().toUpperCase();

  if (!code) {
    appliedCoupon = "";
    couponDiscountRate = 0;
    feedback.textContent = "Coupon removed.";
  } else if (code === "SAVE10") {
    appliedCoupon = code;
    couponDiscountRate = 0.1;
    feedback.textContent = "SAVE10 applied: 10% off your items total.";
  } else {
    feedback.textContent = "That coupon code isn't valid. Try SAVE10.";
    return;
  }

  renderCart();
}

function updateCartCheckoutView() {
  const hasItems = cart.length > 0;
  const itemsContainer = cartModal.querySelector(".cart-items");
  const checkoutForm = cartModal.querySelector("#orderCheckoutForm");
  const feedback = checkoutForm.querySelector(".checkout-feedback");
  const isComplete = completedOrder !== null;
  itemsContainer.hidden = isCheckoutMode || isComplete;
  checkoutForm.hidden = !isCheckoutMode || !hasItems || isComplete;
  cartModal.querySelector(".order-confirmation").hidden = !isComplete;
  cartModal.querySelector(".cart-order-start").hidden = isCheckoutMode || !hasItems || isComplete;
  cartModal.querySelector(".cart-submit-order").hidden = !isCheckoutMode || !hasItems || isComplete;
  cartModal.querySelector(".cart-order-back").hidden = !isCheckoutMode || !hasItems || isComplete;
  cartModal.querySelector(".cart-continue").hidden = isCheckoutMode && !isComplete;
  if (!isCheckoutMode) feedback.textContent = "";
}

function showCart() {
  isCheckoutMode = false;
  completedOrder = null;
  cartModal.querySelector("#orderCheckoutForm").reset();
  renderCart();
  previouslyFocusedElement = document.activeElement;
  cartModal.hidden = false;
  document.body.classList.add("cart-open");
  cartModal.querySelector(".cart-close").focus();
}

function hideCart() {
  cartModal.hidden = true;
  document.body.classList.remove("cart-open");
  if (previouslyFocusedElement instanceof HTMLElement) {
    previouslyFocusedElement.focus();
  }
}

function getSelectedProductVariant() {
  const size = document.querySelector(".size-btn.active")?.textContent.trim() || "M";
  const color = document.querySelector(".color-btn.active")?.dataset.color || "Pink";
  return { size, color };
}

function hasProductVariant(product, size, color) {
  return cart.some((item) =>
    item.id === product.id && item.size === size && item.color === color
  );
}

function updateProductCartButton() {
  const button = document.querySelector(".add-cart-btn");
  if (!button) return;

  const { size, color } = getSelectedProductVariant();
  const isInCart = hasProductVariant(FEATURED_PRODUCT, size, color);
  button.textContent = isInCart ? "View Cart" : "Add to Bag";
  button.setAttribute("aria-label", isInCart ? "View this item in your cart" : "Add this item to your cart");
}

document.querySelectorAll(".cart-toggle").forEach((button) => {
  button.addEventListener("click", showCart);
});

cartModal.querySelector(".cart-close").addEventListener("click", hideCart);
cartModal.querySelector(".cart-continue").addEventListener("click", hideCart);
cartModal.querySelector(".coupon-apply").addEventListener("click", applyCoupon);
cartModal.querySelector("#couponCode").addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    applyCoupon();
  }
});
cartModal.querySelector(".cart-order-start").addEventListener("click", () => {
  if (cart.length === 0) return;
  isCheckoutMode = true;
  updateCartCheckoutView();
  cartModal.querySelector('#orderCheckoutForm [name="name"]').focus();
});
cartModal.querySelector(".cart-order-back").addEventListener("click", () => {
  isCheckoutMode = false;
  completedOrder = null;
  updateCartCheckoutView();
  cartModal.querySelector(".cart-order-start").focus();
});
cartModal.querySelector("#orderCheckoutForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const feedback = cartModal.querySelector(".checkout-feedback");
  if (cart.length === 0) {
    feedback.textContent = "Your bag is empty. Add an item before placing an order.";
    return;
  }

  const formData = new FormData(event.currentTarget);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = Math.round(subtotal * couponDiscountRate);
  const total = subtotal - discount;
  const orderReference = `DS-${Date.now().toString(36).toUpperCase()}`;
  const paymentMethod = String(formData.get("payment"));
  const paymentStatus = paymentMethod === "Cash on delivery"
    ? "Payment due on delivery."
    : `Demo ${paymentMethod} payment approved — no charge was made.`;
  const order = {
    reference: orderReference,
    createdAt: new Date().toISOString(),
    items: cart.map(({ id, name, price, quantity, size, color }) => ({
      id, name, price, quantity, size: size || "", color: color || ""
    })),
    subtotal,
    discount,
    total,
    paymentMethod,
    paymentStatus
  };

  try {
    const savedOrders = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || "[]");
    if (!Array.isArray(savedOrders)) {
      throw new TypeError("Saved demo orders must be an array.");
    }
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([...savedOrders, order].slice(-25)));
  } catch (error) {
    console.error("Could not save the demo order.", error);
    feedback.textContent = "The demo order could not be saved in this browser. Please try again.";
    return;
  }

  completedOrder = {
    reference: orderReference,
    email: String(formData.get("email")),
    phone: String(formData.get("phone")),
    paymentStatus
  };
  isCheckoutMode = false;
  cart = [];
  const cartWasCleared = saveCart();
  appliedCoupon = "";
  couponDiscountRate = 0;
  cartModal.querySelector("#couponCode").value = "";
  cartModal.querySelector(".coupon-feedback").textContent = "";
  cartModal.querySelector(".cart-subtotal").textContent = "₹0";
  cartModal.querySelector(".cart-total").textContent = "₹0";
  cartModal.querySelector(".cart-discount-row").hidden = true;
  cartModal.querySelector(".order-confirmation-reference").textContent =
    `Reference: ${completedOrder.reference} · Total: ₹${total}`;
  cartModal.querySelector(".order-confirmation-payment").textContent = paymentStatus;
  cartModal.querySelector(".order-confirmation-notice").textContent =
    `Email/SMS preview for ${completedOrder.email} and ${completedOrder.phone}: this is a local demo only. No email or text message was sent; real delivery needs a store server and messaging provider.${cartWasCleared ? "" : " Your order is saved, but the old bag could not be cleared from this browser."}`;
  const whatsappLink = cartModal.querySelector(".order-confirmation-whatsapp");
  const storePhone = STORE_WHATSAPP_NUMBER.replace(/\D/g, "");
  whatsappLink.hidden = !storePhone;
  if (storePhone) {
    const itemLines = order.items.map((item, index) =>
      `${index + 1}. ${item.name} x ${item.quantity} — ₹${item.price * item.quantity}`
    );
    const message = [
      "Namaste Dress Store, I would like to place an order.",
      `Order reference: ${orderReference}`,
      `Name: ${formData.get("name")}`,
      `Email: ${formData.get("email")}`,
      `Mobile: ${formData.get("phone")}`,
      `Delivery address: ${formData.get("address")}`,
      `Payment method: ${paymentMethod}`,
      "",
      "Items:",
      ...itemLines,
      `Items total: ₹${subtotal}`,
      ...(discount ? [`Coupon (${appliedCoupon}): −₹${discount}`] : []),
      `Order total: ₹${total}`
    ].join("\n");
    whatsappLink.href = `https://wa.me/${storePhone}?text=${encodeURIComponent(message)}`;
    const whatsappWindow = window.open(whatsappLink.href, "_blank");
    if (whatsappWindow) whatsappWindow.opener = null;
  } else {
    whatsappLink.removeAttribute("href");
  }
  updateCartCount();
  updateProductCartButton();
  updateCartCheckoutView();
});
cartModal.addEventListener("click", (event) => {
  if (event.target === cartModal) hideCart();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !cartModal.hidden) hideCart();
});
window.addEventListener("storage", (event) => {
  if (event.key === CART_STORAGE_KEY) {
    cart = loadCart();
    updateCartCount();
    updateProductCartButton();
    if (!cartModal.hidden) renderCart();
  }
  if (event.key === WISHLIST_STORAGE_KEY) {
    wishlist = loadWishlist();
    updateWishlistButtons();
    setupWishlistPage();
  }
});

document.querySelectorAll(".size-btn").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".size-btn").forEach((option) => {
      const isActive = option === button;
      option.classList.toggle("active", isActive);
      option.setAttribute("aria-pressed", String(isActive));
    });
    button.classList.add("active");
    updateProductCartButton();
  });
});

document.querySelectorAll(".color-btn").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".color-btn").forEach((option) => {
      const isActive = option === button;
      option.classList.toggle("active", isActive);
      option.setAttribute("aria-pressed", String(isActive));
    });
    updateProductCartButton();
  });
});

const mainProductImage = document.getElementById("mainProductImage");
document.querySelectorAll(".gallery-thumb").forEach((button) => {
  button.addEventListener("click", () => {
    if (!mainProductImage) return;
    mainProductImage.src = button.dataset.image;
    mainProductImage.alt = button.getAttribute("aria-label").replace(/^Show /, "");
    document.querySelectorAll(".gallery-thumb").forEach((thumbnail) => {
      const isActive = thumbnail === button;
      thumbnail.classList.toggle("active", isActive);
      thumbnail.setAttribute("aria-pressed", String(isActive));
    });
    const zoomButton = document.querySelector(".product-image-zoom");
    if (zoomButton) {
      zoomButton.classList.remove("is-zoomed");
      zoomButton.setAttribute("aria-pressed", "false");
    }
  });
});

document.querySelector(".product-image-zoom")?.addEventListener("click", (event) => {
  const button = event.currentTarget;
  const isZoomed = button.classList.toggle("is-zoomed");
  button.setAttribute("aria-pressed", String(isZoomed));
  button.setAttribute("aria-label", isZoomed ? "Zoom out product image" : "Zoom product image");
});

const sizeGuideDialog = document.getElementById("sizeGuideDialog");
document.querySelector(".size-guide-trigger")?.addEventListener("click", () => sizeGuideDialog?.showModal());
document.querySelector(".size-guide-close")?.addEventListener("click", () => sizeGuideDialog?.close());
sizeGuideDialog?.addEventListener("click", (event) => {
  if (event.target === sizeGuideDialog) sizeGuideDialog.close();
});

const quantityInput = document.querySelector(".quantity-box input");
document.querySelector('[data-action="decrease"]')?.addEventListener("click", () => {
  if (quantityInput) quantityInput.value = String(Math.max(1, Number(quantityInput.value) - 1));
});
document.querySelector('[data-action="increase"]')?.addEventListener("click", () => {
  if (quantityInput) quantityInput.value = String(Math.min(10, Number(quantityInput.value) + 1));
});

function addSelectedProductToCart() {
  const { size, color } = getSelectedProductVariant();
  if (hasProductVariant(FEATURED_PRODUCT, size, color)) return null;

  const quantity = Number(quantityInput?.value || 1);
  cart.push({ ...FEATURED_PRODUCT, size, color, quantity });
  const saved = saveCart();
  updateCartCount();
  updateProductCartButton();
  return saved;
}

document.querySelector(".add-cart-btn")?.addEventListener("click", () => {
  const saved = addSelectedProductToCart();
  if (saved === null) {
    showCart();
    return;
  }

  showToast(saved
    ? "Added to your bag."
    : "Added for this visit, but your bag couldn't be saved on this device.");
});

document.querySelector(".buy-now-btn")?.addEventListener("click", () => {
  const saved = addSelectedProductToCart();
  if (saved === false) {
    showToast("Added for this visit, but your bag couldn't be saved on this device.");
  }
  showCart();
});

const productWishlistButton = document.querySelector(".wishlist-btn");
if (productWishlistButton) {
  productWishlistButton.dataset.wishlistId = FEATURED_PRODUCT.id;
  productWishlistButton.addEventListener("click", () => toggleWishlist(FEATURED_PRODUCT));
}

setupCollectionWishlist();
setupWishlistPage();
setupProductOrderButtons();
updateCartCount();
updateProductCartButton();
updateWishlistButtons();
