// =====================================================================
// main.js – The Byte Café
// Team: Partner A Stanley Brandon | Partner B Maxwell Emmanuel
//
// Loaded with <script type="module">, so it runs after the HTML is parsed.
// Work through the PARTS in order. Write a short comment above each
// piece of code you add, saying WHY it is there.
// =====================================================================

import {
  formatPrice,
  greeting,
  isOpen,
  filterByCategory,
  searchItems,
  orderTotal,
  countItems,
  addToOrder,
  removeFromOrder,
} from "./logic.js";

console.log("main.js is running");

// ---------------------------------------------------------------------
// PART 3 – DOM basics: select elements and change their content
// ---------------------------------------------------------------------
const now = new Date();

// 3b. Put greeting(hour) + "!" into <p id="greeting"> (hour = now.getHours())
document.querySelector("#year").textContent = now.getFullYear();

document.querySelector("#greeting").textContent =
  `${greeting(now.getHours())}!`;

// 3c. Use isOpen(day, hour) to fill <p id="open-status">:
//     "Open now" + class is-open, or "Closed – see you soon" + class is-closed
const openStatus = document.querySelector("#open-status");

if (isOpen(now.getDay(), now.getHours())) {
  openStatus.textContent = "Open now";
  openStatus.classList.add("is-open");
} else {
  openStatus.textContent = "Closed – see you soon";
  openStatus.classList.add("is-closed");
}

// ---------------------------------------------------------------------
// APPLICATION STATE – Data used to draw the menu and order
// ---------------------------------------------------------------------
let menu = [];
let category = "all";
let searchText = "";
let order = loadOrder();

// ---------------------------------------------------------------------
// PART 4 – Render the menu: create one table row per item
// ---------------------------------------------------------------------
const menuBody = document.querySelector("#menu-body");
const menuStatus = document.querySelector("#menu-status");

// 4a. Return a <tr> with five <td>s: name, description, size, price, Add button
function createRow(item) {
  const tr = document.createElement("tr");

  const name = document.createElement("td");
  name.textContent = item.name;

  const description = document.createElement("td");
  description.textContent = item.description;

  const size = document.createElement("td");
  size.textContent = item.size;

  const price = document.createElement("td");
  price.textContent = formatPrice(item.price);
  price.classList.add("num");

  const action = document.createElement("td");

  const button = document.createElement("button");
  button.type = "button";
  button.className = "add-btn";
  button.textContent = "Add";
  button.dataset.id = item.id;
  button.setAttribute("aria-label", `Add ${item.name} to your order`);

  action.append(button);

  tr.append(name, description, size, price, action);

  return tr;
}

// 4b. Empty the table body, then add one row per visible item
function renderMenu() {
  const visible = searchItems(filterByCategory(menu, category), searchText);

  menuBody.replaceChildren();

  for (const item of visible) {
    menuBody.append(createRow(item));
  }

  // Display the number of visible items.
  if (visible.length === 0) {
    menuStatus.textContent = "No items match your search.";
  } else {
    menuStatus.textContent = `Showing ${visible.length} of ${menu.length} items`;
  }
}

// ---------------------------------------------------------------------
// PART 5 – Events: filter buttons and search box
// ---------------------------------------------------------------------
// 5a. Filter buttons (one listener on .filters)
const filters = document.querySelector(".filters");

filters.addEventListener("click", (event) => {
  const button = event.target.closest(".filter");

  if (!button) return;

  category = button.dataset.category;
  for (const filterButton of filters.querySelectorAll(".filter")) {
    filterButton.classList.toggle("is-active", filterButton === button);
  }

  renderMenu();
});

// 5b. Search box ("input" event)
document.querySelector("#search").addEventListener("input", (event) => {
  searchText = event.target.value;
  renderMenu();
});

// ---------------------------------------------------------------------
// PART 6 – The order: event delegation + localStorage
// ---------------------------------------------------------------------
const orderList = document.querySelector("#order-list");
const orderEmpty = document.querySelector("#order-empty");

//6a. ONE click listener on menuBody for every Add button
menuBody.addEventListener("click", (event) => {
  const button = event.target.closest(".add-btn");

  if (!button) return;

  const id = Number(button.dataset.id);
  const item = menu.find((menuItem) => menuItem.id === id);

  if (!item) return;

  order = addToOrder(order, item);

  saveOrder();
  renderOrder();
});

// 6b. Draw the order (given – read it carefully, you will be asked about it)
function renderOrder() {
  orderList.replaceChildren();

  for (const line of order) {
    const li = document.createElement("li");

    const itemName = document.createElement("span");
    itemName.className = "item-name";
    itemName.textContent = line.name;

    const quantity = document.createElement("span");
    quantity.className = "qty";
    quantity.textContent = `× ${line.qty}`;

    const linePrice = document.createElement("span");
    linePrice.className = "line-price";
    linePrice.textContent = formatPrice(line.price * line.qty);

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-btn";
    removeButton.dataset.id = line.id;
    removeButton.setAttribute(
      "aria-label",
      `Remove ${line.name} from your order`,
    );
    removeButton.textContent = "×";

    li.append(itemName, quantity, linePrice, removeButton);

    orderList.append(li);
  }

  orderEmpty.hidden = order.length > 0;

  document.querySelector("#order-total").textContent = formatPrice(
    orderTotal(order),
  );

  document.querySelector("#order-count").textContent = countItems(order);
}

// 6c. Remove buttons (delegation on orderList) and the "Clear order" button
orderList.addEventListener("click", (event) => {
  const button = event.target.closest(".remove-btn");

  if (!button) return;

  order = removeFromOrder(order, Number(button.dataset.id));

  saveOrder();
  renderOrder();
});

document.querySelector("#clear-order").addEventListener("click", () => {
  order = [];

  saveOrder();
  renderOrder();
});

// 6d. saveOrder() and loadOrder() with localStorage
function saveOrder() {
  localStorage.setItem("byteCafeOrder", JSON.stringify(order));
}

// Restore the saved order from localStorage.
function loadOrder() {
  try {
    const saved = localStorage.getItem("byteCafeOrder");

    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("Could not load the saved order:", error);

    return [];
  }
}

// ---------------------------------------------------------------------
// PART 7 – Form validation with the Constraint Validation API
// ---------------------------------------------------------------------
const form = document.querySelector("#booking-form");
const result = document.querySelector("#booking-result");

// 7a. Turn off the browser's own bubbles: we show our own messages
form.noValidate = true;

// 7b. messageFor(input): return a message for the first problem, or ''
function messageFor(input) {
  const validity = input.validity;

  if (validity.valueMissing) {
    return "Please fill in this field.";
  }

  if (validity.typeMismatch) {
    return "Please enter a valid email address.";
  }

  if (validity.tooShort) {
    return `Please enter at least ${input.minLength} characters.`;
  }

  if (validity.rangeUnderflow || validity.rangeOverflow) {
    return `Guests must be between ${input.min} and ${input.max}.`;
  }

  if (validity.customError) {
    return input.validationMessage;
  }

  return "";
}

// 7c. checkField(input): show the message under the field; return true if valid
function checkField(input) {
  // our own rule: no past dates
  if (input.id === "date") {
    let dateMessage = "";

    if (input.value) {
      const currentDate = new Date();

      const month = String(currentDate.getMonth() + 1).padStart(2, "0");

      const day = String(currentDate.getDate()).padStart(2, "0");

      const today = `${currentDate.getFullYear()}-${month}-${day}`;

      if (input.value < today) {
        dateMessage = "The date cannot be in the past.";
      }
    }

    input.setCustomValidity(dateMessage);
  }

  const message = messageFor(input);

  document.querySelector(`#${input.id}-error`).textContent = message;

  input.classList.toggle("is-invalid", message !== "");

  input.setAttribute("aria-invalid", String(message !== ""));

  return message === "";
}

// 7d. Check each input when the user leaves it ("blur")
const fields = form.querySelectorAll("input");

for (const input of fields) {
  input.addEventListener("blur", () => {
    checkField(input);
  });
}

// 7e. Character counter for the message box
const messageBox = document.querySelector("#message");

messageBox.addEventListener("input", () => {
  const count = messageBox.value.length;

  document.querySelector("#message-count").textContent =
    `${count} / 200 characters`;
});

// 7f. On submit: stop the page reloading, check every field, show the result
form.addEventListener("submit", (event) => {
  event.preventDefault();

  let allValid = true;

  for (const input of fields) {
    if (!checkField(input)) {
      allValid = false;
    }
  }

  if (!allValid) {
    form.querySelector(".is-invalid").focus();
    result.textContent = "";

    return;
  }

  const data = Object.fromEntries(new FormData(form));

  result.textContent = `Thank you, ${data.name}! Your table for ${data.guests} on ${data.date} is requested.`;

  form.reset();

  document.querySelector("#message-count").textContent = "0 / 200 characters";

  for (const input of fields) {
    input.classList.remove("is-invalid");

    input.setAttribute("aria-invalid", "false");

    document.querySelector(`#${input.id}-error`).textContent = "";

    input.setCustomValidity("");
  }
});

// ---------------------------------------------------------------------
// PART 8 – Load the menu with fetch() and async/await
// ---------------------------------------------------------------------

// 8a. async function loadMenu() { … }
async function loadMenu() {
  menuStatus.textContent = "Loading the menu…";
  menuStatus.classList.remove("is-error");

  try {
    const response = await fetch("data/menu.json");

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    menu = await response.json();

    renderMenu();
  } catch (error) {
    console.error("Could not load the menu:", error);

    menuStatus.textContent =
      "Sorry, the menu could not be loaded. Please try again.";

    menuStatus.classList.add("is-error");
  }
}

// ---------------------------------------------------------------------
// START THE PAGE
// ---------------------------------------------------------------------

loadMenu();

renderOrder();
