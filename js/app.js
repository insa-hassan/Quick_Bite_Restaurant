const DELIVERY_CHARGE = 200;
const MIN_MEALS = 1;
const MAX_MEALS = 10;

const customerForm = document.getElementById("customer-form");
const nameInput = document.getElementById("customer-name");
const contactInput = document.getElementById("contact-number");
const orderTypeInput = document.getElementById("order-type");
const quantityInput = document.getElementById("meal-quantity");
const menuContainer = document.getElementById("menu-container");
const orderModal = document.getElementById("order-modal");
let customerDetails = null;
let toastTimer;

const money = amount => `PKR ${Number(amount).toLocaleString("en-PK", {maximumFractionDigits:2})}`;

function renderMenu() {
  menuContainer.innerHTML = "";
  menuData.forEach((category, categoryIndex) => {
    const card = document.createElement("section");
    card.className = "menu-category";
    const top = document.createElement("div");
    top.className = "category-top";
    const title = document.createElement("h3");
    title.className = "category-name";
    title.textContent = category.category;
    const icon = document.createElement("span");
    icon.className = "category-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = category.icon;
    top.append(title, icon);

    const list = document.createElement("div");
    list.className = "option-list";
    category.options.forEach((option, optionIndex) => {
      const label = document.createElement("label");
      label.className = "menu-option";
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = `category-${categoryIndex}`;
      radio.value = option.name;
      radio.dataset.categoryIndex = categoryIndex;
      radio.dataset.optionIndex = optionIndex;
      radio.checked = option.name === "None";
      radio.addEventListener("change", updateSubtotal);
      const optionName = document.createElement("span");
      optionName.textContent = option.name;
      const price = document.createElement("span");
      price.className = "option-price";
      price.textContent = money(option.price);
      label.append(radio, optionName, price);
      list.appendChild(label);
    });
    card.append(top, list);
    menuContainer.appendChild(card);
  });
}

function getQuantity() {
  const value = Number(quantityInput.value);
  if (!Number.isInteger(value)) return MIN_MEALS;
  return Math.min(MAX_MEALS, Math.max(MIN_MEALS, value));
}

function getSelectedItems() {
  const selected = [];
  menuData.forEach((category, index) => {
    const radio = document.querySelector(`input[name="category-${index}"]:checked`);
    if (!radio) return;
    const option = category.options[Number(radio.dataset.optionIndex)];
    if (option && option.price > 0 && option.name !== "None") {
      selected.push({category:category.category, name:option.name, unitPrice:option.price});
    }
  });
  return selected;
}

function calculateBill(items, meals, orderType) {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice, 0) * meals;
  let discountRate = 0;
  if (subtotal >= 4000) discountRate = 0.15;
  else if (subtotal >= 2000) discountRate = 0.10;
  const discount = subtotal * discountRate;
  const deliveryCharges = orderType === "Home Delivery" ? DELIVERY_CHARGE : 0;
  return {subtotal, discountRate, discount, deliveryCharges, finalTotal:subtotal-discount+deliveryCharges};
}

function updateSubtotal() {
  const items = getSelectedItems();
  const meals = getQuantity();
  const bill = calculateBill(items, meals, orderTypeInput.value);
  document.getElementById("live-subtotal").textContent = money(bill.subtotal);
  document.getElementById("summary-subtotal").textContent = money(bill.subtotal);
  document.getElementById("selected-count").textContent = `${items.length} / ${menuData.length}`;
  document.getElementById("summary-meals").textContent = meals;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function setError(input, errorId, message) {
  document.getElementById(errorId).textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
}

function validateCustomer() {
  const name = nameInput.value.trim();
  const contact = contactInput.value.trim();
  const type = orderTypeInput.value;
  let valid = true;

  if (name.length < 2) {
    setError(nameInput, "name-error", "Please enter your name (at least 2 characters).");
    valid = false;
  } else setError(nameInput, "name-error", "");

  const normalized = contact.replace(/[\s-]/g, "");
  const phonePattern = /^(?:\+92|0)\d{9,10}$/;
  if (!phonePattern.test(normalized)) {
    setError(contactInput, "contact-error", "Enter a valid contact number, e.g. 03001234567.");
    valid = false;
  } else setError(contactInput, "contact-error", "");

  if (!type) {
    setError(orderTypeInput, "type-error", "Please select an order type.");
    valid = false;
  } else setError(orderTypeInput, "type-error", "");

  customerDetails = valid ? {name, contact, orderType:type} : null;
  document.getElementById("customer-status").textContent = valid
    ? "Details saved. You can now build your meal."
    : "Please correct the highlighted fields.";
  if (valid) showToast("Customer details saved.");
  return valid;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;"
  })[char]);
}

function renderModal(items, meals, bill) {
  const rows = items.map((item, index) => `
    <tr><td>${index+1}</td><td>${item.category}</td><td>${item.name}</td>
    <td>${money(item.unitPrice)}</td><td>${money(item.unitPrice*meals)}</td></tr>
  `).join("");
  const percent = Math.round(bill.discountRate * 100);
  document.getElementById("modal-content").innerHTML = `
    <div class="customer-summary">
      <div><span>Customer</span><strong>${escapeHTML(customerDetails.name)}</strong></div>
      <div><span>Contact</span><strong>${escapeHTML(customerDetails.contact)}</strong></div>
      <div><span>Order type</span><strong>${escapeHTML(customerDetails.orderType)}</strong></div>
      <div><span>Number of meals</span><strong>${meals}</strong></div>
    </div>
    <div class="table-wrap"><table class="order-table">
      <thead><tr><th>#</th><th>Category</th><th>Selected item</th><th>Unit price</th><th>Total</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot>
        <tr><td colspan="4">Subtotal</td><td>${money(bill.subtotal)}</td></tr>
        <tr><td colspan="4">Discount (${percent}%)</td><td>−${money(bill.discount)}</td></tr>
        <tr><td colspan="4">Delivery charges</td><td>${money(bill.deliveryCharges)}</td></tr>
        <tr class="grand-total"><td colspan="4">Final payable amount</td><td>${money(bill.finalTotal)}</td></tr>
      </tfoot>
    </table></div>`;
}

function openModal() {
  orderModal.classList.add("is-open");
  orderModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  document.getElementById("modal-close").focus();
}

function closeModal() {
  orderModal.classList.remove("is-open");
  orderModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  document.getElementById("place-order-btn").focus();
}

function placeOrder() {
  if (!validateCustomer()) {
    document.getElementById("customer-form").scrollIntoView({behavior:"smooth",block:"center"});
    showToast("Complete your customer details first.");
    return;
  }
  const items = getSelectedItems();
  if (items.length === 0) {
    document.getElementById("order-status").textContent = "Please select at least one menu item before placing your order.";
    showToast("Choose at least one item to continue.");
    return;
  }
  const meals = getQuantity();
  quantityInput.value = meals;
  const bill = calculateBill(items, meals, customerDetails.orderType);
  renderModal(items, meals, bill);
  document.getElementById("confirmation-message").textContent = "";
  const confirmButton = document.getElementById("confirm-order-btn");
  confirmButton.disabled = false;
  confirmButton.textContent = "Confirm order ✓";
  openModal();
}

function resetOrder() {
  if (!window.confirm("Are you sure you want to reset your order?")) return;
  customerForm.reset();
  customerDetails = null;
  document.querySelectorAll('#menu-container input[type="radio"]').forEach(radio => {
    const category = menuData[Number(radio.dataset.categoryIndex)];
    const option = category.options[Number(radio.dataset.optionIndex)];
    radio.checked = option.name === "None";
  });
  quantityInput.value = "1";
  ["name-error","contact-error","type-error"].forEach(id => document.getElementById(id).textContent = "");
  [nameInput,contactInput,orderTypeInput].forEach(input => input.setAttribute("aria-invalid","false"));
  document.getElementById("customer-status").textContent = "";
  document.getElementById("order-status").textContent = "";
  document.getElementById("confirmation-message").textContent = "";
  updateSubtotal();
  closeModal();
  showToast("Your order has been reset.");
}

customerForm.addEventListener("submit", event => {
  event.preventDefault();
  validateCustomer();
});
[nameInput,contactInput,orderTypeInput].forEach(input => {
  input.addEventListener("input", () => { customerDetails = null; });
  input.addEventListener("change", () => { customerDetails = null; });
});
quantityInput.addEventListener("input", () => {
  if (quantityInput.value !== "") quantityInput.value = getQuantity();
  updateSubtotal();
});
quantityInput.addEventListener("change", () => {
  quantityInput.value = getQuantity();
  updateSubtotal();
});
document.getElementById("quantity-minus").addEventListener("click", () => {
  quantityInput.value = Math.max(MIN_MEALS,getQuantity()-1);
  updateSubtotal();
});
document.getElementById("quantity-plus").addEventListener("click", () => {
  quantityInput.value = Math.min(MAX_MEALS,getQuantity()+1);
  updateSubtotal();
});
document.getElementById("place-order-btn").addEventListener("click", placeOrder);
document.getElementById("reset-btn").addEventListener("click", resetOrder);
document.getElementById("modal-close").addEventListener("click", closeModal);
document.getElementById("modify-order-btn").addEventListener("click", closeModal);
document.getElementById("confirm-order-btn").addEventListener("click", () => {
  document.getElementById("confirmation-message").textContent =
    `Thank you, ${customerDetails.name}! Your order has been confirmed.`;
  const button = document.getElementById("confirm-order-btn");
  button.disabled = true;
  button.textContent = "Order confirmed ✓";
});
orderModal.addEventListener("click", event => {
  if (event.target === orderModal) closeModal();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && orderModal.classList.contains("is-open")) closeModal();
});
document.getElementById("current-year").textContent = new Date().getFullYear();

renderMenu();
updateSubtotal();
