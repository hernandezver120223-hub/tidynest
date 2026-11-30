const form = document.querySelector("#booking-form");
const statusMessage = document.querySelector("#form-status");
const bookingList = document.querySelector("#saved-bookings-list");
const serviceSelect = document.querySelector("#service");
const spaceSelect = document.querySelector("#spaces");
const frequencySelect = document.querySelector("#frequency");
const estimatePrice = document.querySelector("#estimate-price");
const estimateDetail = document.querySelector("#estimate-detail");
const spaceLabel = document.querySelector("#space-label");
const dateInput = document.querySelector("#date");
const editingBookingId = document.querySelector("#editing-booking-id");
const formTitle = document.querySelector("#form-title");
const formSubmit = document.querySelector("#form-submit");
const cancelEditButton = document.querySelector("#cancel-edit");
const searchInput = document.querySelector("#booking-search");
const statusFilter = document.querySelector("#booking-filter");
const storageKey = "tidynest-bookings";
const themeToggle = document.querySelector("#theme-toggle");
const phoneInput = document.querySelector('input[name="phone"]');

const services = {
  standard: { label: "The Everyday Reset", base: 1200, perSpace: 350 },
  deep: { label: "The Deep Refresh", base: 2200, perSpace: 600 },
  office: { label: "The Workday Reset", base: 3000, perSpace: 500 }
};

let bookings = [];
let storageReady = true;

phoneInput.addEventListener("input", () => {
  phoneInput.value = phoneInput.value.replace(/\D/g, "").slice(0, 30);
});

phoneInput.addEventListener("paste", (event) => {
  event.preventDefault();
  const pastedText = event.clipboardData?.getData("text") || "";
  const digits = pastedText.replace(/\D/g, "").slice(0, 30);
  phoneInput.setRangeText(digits, phoneInput.selectionStart, phoneInput.selectionEnd, "end");
});

function setTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
  document.querySelector("#theme-label").textContent = isDark ? "Light mode" : "Dark mode";
  document.querySelector("#theme-icon").textContent = isDark ? "☀" : "☾";
}

try {
  setTheme(localStorage.getItem("tidynest-theme") === "dark" ? "dark" : "light");
} catch {
  setTheme("light");
}

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(nextTheme);
  try {
    localStorage.setItem("tidynest-theme", nextTheme);
  } catch {
    showStatus("Theme changed for this visit, but the browser could not save it.");
  }
});

function showStatus(message) {
  statusMessage.textContent = message;
  statusMessage.hidden = false;
  statusMessage.focus();
}

function loadBookings() {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return [];

  const parsed = JSON.parse(saved);
  if (!Array.isArray(parsed)) throw new Error("Saved booking data is not a list.");

  const valid = parsed.every((booking) =>
    booking &&
    typeof booking.id === "string" &&
    ["saved", "cancelled"].includes(booking.status) &&
    typeof booking.service === "string" &&
    typeof booking.date === "string" &&
    typeof booking.time === "string" &&
    typeof booking.name === "string"
  );

  if (!valid) throw new Error("Saved booking data is invalid.");
  return parsed;
}

function matchesSearch(booking) {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) return true;
  const searchable = [
    booking.id,
    booking.service,
    booking.date,
    booking.time,
    booking.name,
    booking.phone,
    booking.address,
    booking.notes,
    booking.status
  ].filter(Boolean).join(" ").toLowerCase();
  return searchable.includes(query);
}

function renderBookings() {
  bookingList.replaceChildren();

  if (!storageReady) {
    bookingList.textContent = "Saved bookings could not be loaded from this browser.";
    return;
  }

  const visibleBookings = bookings.filter((booking) =>
    (statusFilter.value === "all" || booking.status === statusFilter.value) &&
    matchesSearch(booking)
  );

  if (!visibleBookings.length) {
    bookingList.textContent = bookings.length
      ? "No bookings match your search or status filter."
      : "Your saved bookings will appear here.";
    return;
  }

  visibleBookings.forEach((booking) => {
    const item = document.createElement("article");
    item.className = "saved-booking";

    const details = document.createElement("div");
    const title = document.createElement("strong");
    const summary = document.createElement("p");
    const state = document.createElement("span");
    const reference = booking.id.replace("booking-", "").slice(0, 12).toUpperCase();

    title.textContent = booking.service;
    summary.textContent = `${booking.date} · ${booking.time} · ${booking.name}`;
    state.textContent = booking.status === "cancelled" ? "Cancelled" : "Saved";

    const expanded = document.createElement("div");
    expanded.className = "saved-booking-details";
    expanded.hidden = true;
    expanded.textContent =
      `Reference: TN-${reference} | Estimate: ${booking.estimate} | ` +
      `${booking.spaces} space(s) | Priority: ${booking.priorities?.join(", ") || "None"} | ` +
      `Phone: ${booking.phone} | Address: ${booking.address} | ` +
      `Notes: ${booking.notes || "None"}`;

    details.append(title, summary, state, expanded);
    item.append(details);

    const actions = document.createElement("div");
    actions.className = "record-actions";

    const view = document.createElement("button");
    view.type = "button";
    view.dataset.viewBooking = booking.id;
    view.textContent = "View";

    actions.append(view);

    if (booking.status === "saved") {
      const edit = document.createElement("button");
      edit.type = "button";
      edit.dataset.editBooking = booking.id;
      edit.textContent = "Edit";

      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.dataset.cancelBooking = booking.id;
      cancel.textContent = "Cancel";

      actions.append(edit, cancel);
    }

    const remove = document.createElement("button");
    remove.type = "button";
    remove.dataset.deleteBooking = booking.id;
    remove.textContent = "Delete";
    actions.append(remove);

    item.append(actions);
    bookingList.append(item);
  });
}

function saveBookings(nextBookings) {
  localStorage.setItem(storageKey, JSON.stringify(nextBookings));
  bookings = nextBookings;
  renderBookings();
}

function updateEstimate() {
  const service = services[serviceSelect.value];
  const spaces = Number(spaceSelect.value);
  const discounts = { once: 0, weekly: 0.15, biweekly: 0.1, monthly: 0.05 };
  const total = Math.round(
    (service.base + Math.max(0, spaces - 1) * service.perSpace) *
    (1 - discounts[frequencySelect.value])
  );

  estimatePrice.textContent = `PHP ${total.toLocaleString("en-PH")}`;
  const unit = spaces === 1 ? "room" : "rooms";
  const frequency = frequencySelect.options[frequencySelect.selectedIndex].text.split(" · ")[0];
  estimateDetail.textContent = `${service.label} · ${spaces} ${unit} · ${frequency}`;
  spaceLabel.textContent =
    serviceSelect.value === "office" ? "How many work areas?" : "How many rooms?";
}

function resetEditMode() {
  editingBookingId.value = "";
  formTitle.textContent = "Tell us about your clean";
  formSubmit.textContent = "Save my request ↗";
  cancelEditButton.hidden = true;
  form.reset();
  updateEstimate();
}

function startEditing(booking) {
  editingBookingId.value = booking.id;
  formTitle.textContent = "Update your booking";
  formSubmit.textContent = "Save changes ↗";
  cancelEditButton.hidden = false;

  serviceSelect.value = Object.entries(services)
    .find(([, service]) => service.label === booking.service)?.[0] || "standard";
  frequencySelect.value = booking.frequency || "once";
  spaceSelect.value = String(booking.spaces || "1");
  form.elements.name.value = booking.name || "";
  form.elements.phone.value = booking.phone || "";
  dateInput.value = booking.date || "";
  form.elements.time.value = booking.time || "";
  form.elements.address.value = booking.address || "";
  form.elements.notes.value = booking.notes || "";

  form.querySelectorAll('input[name="priority"]').forEach((checkbox) => {
    checkbox.checked = booking.priorities?.includes(checkbox.value) || false;
  });

  updateEstimate();
  document.querySelector("#book").scrollIntoView({ behavior: "smooth" });
  formTitle.scrollIntoView({ behavior: "smooth", block: "center" });
  showStatus(`Editing booking TN-${booking.id.replace("booking-", "").slice(0, 12).toUpperCase()}.`);
}

try {
  bookings = loadBookings();
} catch {
  storageReady = false;
  showStatus("Saved bookings could not be read. Check this browser’s local storage before making changes.");
}

bookingList.addEventListener("click", (event) => {
  const viewButton = event.target.closest("[data-view-booking]");
  if (viewButton) {
    const item = viewButton.closest(".saved-booking");
    const details = item.querySelector(".saved-booking-details");
    details.hidden = !details.hidden;
    viewButton.textContent = details.hidden ? "View" : "Hide";
    return;
  }

  const editButton = event.target.closest("[data-edit-booking]");
  if (editButton) {
    const booking = bookings.find((item) => item.id === editButton.dataset.editBooking);
    if (booking) startEditing(booking);
    return;
  }

  const cancelButton = event.target.closest("[data-cancel-booking]");
  if (cancelButton) {
    if (!storageReady) return;
    if (!window.confirm("Cancel this booking? The record will be kept with a cancelled status.")) return;

    const nextBookings = bookings.map((booking) =>
      booking.id === cancelButton.dataset.cancelBooking
        ? { ...booking, status: "cancelled", cancelledAt: new Date().toISOString() }
        : booking
    );

    try {
      saveBookings(nextBookings);
      showStatus("Booking cancelled and saved on this device.");
    } catch {
      showStatus("The booking could not be cancelled because this browser could not save the change.");
    }
    return;
  }

  const deleteButton = event.target.closest("[data-delete-booking]");
  if (deleteButton) {
    if (!storageReady) return;
    if (!window.confirm("Permanently delete this booking? This cannot be undone.")) return;

    try {
      saveBookings(bookings.filter((booking) => booking.id !== deleteButton.dataset.deleteBooking));
      showStatus("Booking deleted from this browser.");
    } catch {
      showStatus("The booking could not be deleted because this browser could not save the change.");
    }
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  if (!storageReady) {
    showStatus("This request cannot be saved because existing booking data could not be read.");
    return;
  }

  const data = new FormData(form);
  const name = String(data.get("name")).trim();
  const phone = String(data.get("phone")).trim();
  const address = String(data.get("address")).trim();
  const date = String(data.get("date"));
  const time = String(data.get("time"));

  if (!name || !phone || !address) {
    showStatus("Name, mobile number, and service address cannot be empty.");
    return;
  }

  if (!/^[0-9]{7,30}$/.test(phone)) {
    showStatus("Enter a valid mobile number using 7 to 30 digits only.");
    form.elements.phone.focus();
    return;
  }

  const today = new Date();
  const todayText = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString().slice(0, 10);

  if (date < todayText) {
    showStatus("Preferred date cannot be in the past.");
    dateInput.setCustomValidity("Preferred date cannot be in the past.");
    dateInput.reportValidity();
    dateInput.setCustomValidity("");
    dateInput.focus();
    return;
  }

  const editId = editingBookingId.value;
  const conflict = bookings.some((booking) =>
    booking.status === "saved" &&
    booking.id !== editId &&
    booking.date === date &&
    booking.time === time
  );

  if (conflict) {
    showStatus("That date and time already has a saved booking. Choose another slot.");
    form.elements.time.focus();
    return;
  }

  const service = services[String(data.get("service"))];
  const existing = editId
    ? bookings.find((booking) => booking.id === editId)
    : null;

  const booking = {
    id: existing?.id || `booking-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    status: "saved",
    service: service.label,
    frequency: String(data.get("frequency")),
    spaces: String(data.get("spaces")),
    priorities: data.getAll("priority").map(String),
    name,
    phone,
    date,
    time,
    address,
    notes: String(data.get("notes")).trim(),
    estimate: estimatePrice.textContent,
    createdAt: existing?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  try {
    const nextBookings = existing
      ? bookings.map((item) => item.id === editId ? booking : item)
      : [...bookings, booking];

    saveBookings(nextBookings);
    showStatus(existing
      ? "Booking updated and saved on this device."
      : `Booking saved on this device. Reference: TN-${booking.id.replace("booking-", "").slice(0, 12).toUpperCase()}.`);
    resetEditMode();
  } catch {
    showStatus("Your request could not be saved. Check that this browser allows local storage.");
  }
});

cancelEditButton.addEventListener("click", () => {
  resetEditMode();
  showStatus("Editing cancelled. The saved booking was not changed.");
});

searchInput.addEventListener("input", renderBookings);
statusFilter.addEventListener("change", renderBookings);

document.querySelectorAll("[data-service]").forEach((button) => {
  button.addEventListener("click", () => {
    serviceSelect.value = button.dataset.service;
    updateEstimate();
    document.querySelector("#book").scrollIntoView({ behavior: "smooth" });
    serviceSelect.focus({ preventScroll: true });
  });
});

serviceSelect.addEventListener("change", updateEstimate);
spaceSelect.addEventListener("change", updateEstimate);
frequencySelect.addEventListener("change", updateEstimate);

document.querySelector(".menu-toggle").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const isOpen = button.getAttribute("aria-expanded") === "true";
  button.setAttribute("aria-expanded", String(!isOpen));
  document.querySelector("#primary-nav").classList.toggle("is-open", !isOpen);
});

document.querySelector("#primary-nav").addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    document.querySelector(".menu-toggle").setAttribute("aria-expanded", "false");
    document.querySelector("#primary-nav").classList.remove("is-open");
  }
});

const today = new Date();
dateInput.min = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
  .toISOString().slice(0, 10);
document.querySelector("#year").textContent = String(new Date().getFullYear());
updateEstimate();
renderBookings();
