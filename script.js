// Common variables
const ORDER_KEY = "coffeeShopOrder";
const BOOKINGS_KEY = "coffeeShopBookings";
const FEEDBACK_KEY = "coffeeShopFeedback";

const menuItems = [
  { id: 1, name: "Espresso", description: "Rich and strong black coffee, our classic espresso shot.", price: 120, image: "espressohowto.jpg" },
  { id: 2, name: "Cappuccino", description: "Espresso with steamed milk and a frothy top.", price: 140, image: "cappuccino.jpg" },
  { id: 3, name: "apple-pie", description: "Smooth espresso with steamed milk for a creamy texture.", price: 160, image: "apple-pie.jpg" },
  { id: 4, name: "Mocha", description: "A chocolate-infused latte for the sweet tooth.", price: 180, image: "mocha coffee.jpg" },
  { id: 5, name: "cheesecake", description: "Spiced tea with steamed milk, a rustic favorite.", price: 150, image: "cheesecake.jpg" },
  { id: 6, name: "pour over", description: "Flaky, buttery croissant, perfect with coffee.", price: 90, image: "pour over.jpg" },
];

// Only run menu code if #menu-items exists (menu.html)
if (document.getElementById("menu-items")) {
  const menuContainer = document.getElementById("menu-items");
  const orderSummaryText = document.getElementById("order-summary-text");
  const orderModal = document.getElementById("order-modal");
  const orderList = document.getElementById("order-list");
  const orderTotal = document.getElementById("order-total");
  const placeOrderBtn = document.getElementById("place-order-btn");
  const clearOrderBtn = document.getElementById("clear-order-btn");
  const closeOrderBtn = document.getElementById("close-order-btn");
  const orderConfirmationModal = document.getElementById("order-confirmation-modal");
  const orderConfirmationDetails = document.getElementById("order-confirmation-details");
  const closeConfirmationBtn = document.getElementById("close-confirmation-btn");

  let currentOrder = loadOrderFromStorage();

  function renderMenu() {
    menuContainer.innerHTML = "";
    menuItems.forEach((item) => {
      const itemEl = document.createElement("div");
      itemEl.classList.add("menu-item");
      itemEl.innerHTML = `
        <img src="${item.image}" alt="${item.name}" />
        <div class="menu-item-content">
          <h3>${item.name}</h3>
          <p>${item.description}</p>
          <p class="price">₹${item.price}</p>
          <button data-id="${item.id}">Add to Order</button>
        </div>`;
      menuContainer.appendChild(itemEl);
    });
    menuContainer.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const itemId = parseInt(e.target.getAttribute("data-id"));
        addToOrder(itemId);
      });
    });
  }

  function addToOrder(itemId) {
    if (currentOrder[itemId]) {
      currentOrder[itemId] += 1;
    } else {
      currentOrder[itemId] = 1;
    }
    saveOrderToStorage();
    renderOrderSummary();
    openOrderModal();
  }

  function loadOrderFromStorage() {
    const stored = localStorage.getItem(ORDER_KEY);
    return stored ? JSON.parse(stored) : {};
  }

  function saveOrderToStorage() {
    localStorage.setItem(ORDER_KEY, JSON.stringify(currentOrder));
  }

  function renderOrderSummary() {
    orderList.innerHTML = "";
    let total = 0;
    if (Object.keys(currentOrder).length === 0) {
      orderList.innerHTML = "<li>No items in your order yet.</li>";
      orderTotal.textContent = "Total: ₹0";
      placeOrderBtn.disabled = true;
      updateOrderSummaryText();
      return;
    }
    placeOrderBtn.disabled = false;

    for (const [itemId, quantity] of Object.entries(currentOrder)) {
      const item = menuItems.find((i) => i.id === parseInt(itemId));
      if (!item) continue;
      const lineTotal = item.price * quantity;
      total += lineTotal;

      const li = document.createElement("li");
      li.textContent = `${item.name} x${quantity}`;
      const spanPrice = document.createElement("span");
      spanPrice.textContent = `₹${lineTotal}`;
      li.appendChild(spanPrice);
      orderList.appendChild(li);
    }
    orderTotal.textContent = `Total: ₹${total}`;
    updateOrderSummaryText();
  }

  function updateOrderSummaryText() {
    if (Object.keys(currentOrder).length === 0) {
      orderSummaryText.textContent = "No items in your order yet.";
      return;
    }

    let lines = [];
    let total = 0;

    for (const [itemId, quantity] of Object.entries(currentOrder)) {
      const item = menuItems.find(i => i.id === parseInt(itemId));
      if (!item) continue;
      const lineTotal = item.price * quantity;
      total += lineTotal;
      lines.push(`${item.name} x${quantity} - ₹${lineTotal}`);
    }
    lines.push(`Total: ₹${total}`);

    orderSummaryText.textContent = lines.join("\n");
  }

  function openOrderModal() {
    orderModal.classList.remove("hidden");
  }

  function closeOrderModal() {
    orderModal.classList.add("hidden");
  }

  function clearOrder() {
    currentOrder = {};
    saveOrderToStorage();
    renderOrderSummary();
  }

  function placeOrder() {
    if (Object.keys(currentOrder).length === 0) return;

    let total = 0;
    let summaryLines = [];
    for (const [itemId, quantity] of Object.entries(currentOrder)) {
      const item = menuItems.find((i) => i.id === parseInt(itemId));
      if (!item) continue;
      const lineTotal = item.price * quantity;
      total += lineTotal;
      summaryLines.push(`${item.name} x${quantity} - ₹${lineTotal}`);
    }

    const estimatedTime = getEstimatedTime();

    const confirmationText =
      `Thank you for your order! \n\nOrder details:\n${summaryLines.join("\n")}\n\nTotal: ₹${total}\nEstimated preparation time: ${estimatedTime} minutes.`;

    orderConfirmationDetails.textContent = confirmationText;

    closeOrderModal();
    orderConfirmationModal.classList.remove("hidden");

    clearOrder();
  }

  function getEstimatedTime() {
    return Math.floor(Math.random() * 11) + 10;
  }

  clearOrderBtn.addEventListener("click", clearOrder);
  closeOrderBtn.addEventListener("click", closeOrderModal);
  placeOrderBtn.addEventListener("click", placeOrder);
  closeConfirmationBtn.addEventListener("click", () => {
    orderConfirmationModal.classList.add("hidden");
  });

  renderMenu();
  renderOrderSummary();
}

// Only run booking code if booking form exists (booking.html)
if (document.getElementById("booking-form")) {
  const bookingForm = document.getElementById("booking-form");
  const bookingConfirmation = document.getElementById("booking-confirmation");

  const dateInput = document.getElementById("booking-date");
  const todayISO = new Date().toISOString().split("T")[0];
  dateInput.setAttribute("min", todayISO);

  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!bookingForm.checkValidity()) {
      bookingForm.reportValidity();
      return;
    }

    const name = bookingForm["name"].value.trim();
    const contact = bookingForm["contact"].value.trim();
    const date = bookingForm["date"].value;
    const time = bookingForm["time"].value;
    const people = bookingForm["people"].value.trim();

    const selectedDateTime = new Date(`${date}T${time}`);
    const now = new Date();

    if (selectedDateTime <= now) {
      alert("Please select a future date and time for your booking.");
      return;
    }

    let bookings = JSON.parse(localStorage.getItem(BOOKINGS_KEY)) || [];
    bookings.push({ name, contact, date, time, people });
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));

    bookingConfirmation.textContent = `Thank you ${name}, your table for ${people} is booked on ${date} at ${time}.`;
    bookingConfirmation.hidden = false;
    bookingForm.reset();
    dateInput.setAttribute("min", todayISO);
  });
}

// Only run feedback code if feedback form exists (feedback.html)
if (document.getElementById("feedback-form")) {
  const feedbackForm = document.getElementById("feedback-form");
  const feedbackConfirmation = document.getElementById("feedback-confirmation");

  feedbackForm.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!feedbackForm.checkValidity()) {
      feedbackForm.reportValidity();
      return;
    }

    const name = feedbackForm["name"].value.trim();
    const email = feedbackForm["email"].value.trim();
    const rating = feedbackForm["rating"].value;
    const comments = feedbackForm["comments"].value.trim();

    if (!rating) {
      alert("Please select a rating.");
      return;
    }

    let feedbacks = JSON.parse(localStorage.getItem(FEEDBACK_KEY)) || [];
    feedbacks.push({ name, email, rating, comments, date: new Date().toISOString() });
    localStorage.setItem(FEEDBACK_KEY, JSON.stringify(feedbacks));

    feedbackConfirmation.textContent = "Thank you for your feedback!";
    feedbackConfirmation.hidden = false;
    feedbackConfirmation.classList.add("show");

    feedbackForm.reset();

    setTimeout(() => {
      feedbackConfirmation.classList.remove("show");
      feedbackConfirmation.hidden = true;
    }, 3000);
  });
}
