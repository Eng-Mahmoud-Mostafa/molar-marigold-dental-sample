// Which parts of the day the clinic is open. 0 = Sunday ... 6 = Saturday.
const OPEN = {
  0: [],
  1: ["morning", "afternoon"],
  2: ["morning", "afternoon"],
  3: ["morning", "afternoon"],
  4: ["morning", "afternoon"],
  5: ["morning", "afternoon"],
  6: ["morning"],
};

const form = document.querySelector("#request-form");
const done = document.querySelector("#done");
const treatment = document.querySelector("#treatment");
const day = document.querySelector("#day");
const nameField = document.querySelector("#name");
const email = document.querySelector("#email");
const hint = document.querySelector("#part-hint");

// A date as YYYY-MM-DD in the visitor's own time zone.
const isoDate = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Midday avoids the date changing because of time zones.
const partsFor = (dateText) => OPEN[new Date(`${dateText}T12:00`).getDay()];

function showError(field, message) {
  document.querySelector(`#${field.id}-error`).textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
}

// Each function returns a message, or "" when the answer is fine.
function dayProblem() {
  if (!day.value) return "Choose a day.";
  if (day.value < isoDate(new Date())) return "Choose today or a later day.";
  if (!partsFor(day.value).length) return "We're closed on Sundays. Choose another day.";
  return "";
}
function emailProblem() {
  if (!email.value.trim()) return "Enter your email.";
  return email.validity.valid ? "" : "Check the email address, for example name@example.com.";
}

// On Saturdays only the morning can be chosen.
function updateParts() {
  const parts = day.value && !dayProblem() ? partsFor(day.value) : OPEN[1];
  form.querySelectorAll('[name="part"]').forEach((radio) => {
    radio.disabled = !parts.includes(radio.value);
    if (radio.disabled && radio.checked) form.elements.part.value = parts[0];
  });
  hint.textContent = parts.length === 1 ? "On Saturdays we're open in the morning only." : "";
}

day.min = isoDate(new Date());
day.addEventListener("change", () => {
  showError(day, day.value ? dayProblem() : "");
  updateParts();
});
nameField.addEventListener("input", () => showError(nameField, ""));
email.addEventListener("input", () => showError(email, ""));

// "Request" in the price list chooses that treatment in the form.
document.querySelectorAll("[data-treatment]").forEach((link) => {
  link.addEventListener("click", () => {
    if (form.hidden) startAgain();
    treatment.value = link.dataset.treatment;
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading
  showError(day, dayProblem());
  showError(nameField, nameField.value.trim() ? "" : "Enter your name.");
  showError(email, emailProblem());

  const firstError = form.querySelector('[aria-invalid="true"]');
  if (firstError) return firstError.focus();

  // For a real client, send the request to their system here.
  const date = new Date(`${day.value}T12:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  // textContent (not innerHTML) keeps typed text from running as code.
  document.querySelector("#done-title").textContent = `Thank you, ${nameField.value.trim()}`;
  document.querySelector("#done-text").textContent =
    `You asked for: ${treatment.value}, ${date}, in the ${form.elements.part.value}.`;
  form.hidden = true;
  done.hidden = false;
  done.focus();
});

function startAgain() {
  form.reset();
  updateParts();
  done.hidden = true;
  form.hidden = false;
}
document.querySelector("#again").addEventListener("click", () => {
  startAgain();
  treatment.focus();
});
