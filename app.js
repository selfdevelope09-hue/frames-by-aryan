import { addDoc, collection, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import { db, isFirebaseConfigured } from "./firebase.js";

const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".primary-nav");
const form = document.querySelector("#contact-form");
const feedback = document.querySelector("#form-feedback");

document.querySelector("#current-year").textContent = new Date().getFullYear();

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
  nav.classList.toggle("is-open", !isOpen);
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open menu");
  });
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  feedback.textContent = "";
  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.setAttribute("aria-busy", "true");

  const data = new FormData(form);
  const inquiry = {
    name: String(data.get("name")).trim(),
    email: String(data.get("email")).trim(),
    phone: String(data.get("phone")).trim(),
    service: String(data.get("service")),
    message: String(data.get("message")).trim(),
  };

  try {
    if (!isFirebaseConfigured || !db) {
      feedback.textContent = "The enquiry inbox is not connected yet. Please message Aryan on WhatsApp.";
      return;
    }

    await addDoc(collection(db, "inquiries"), {
      ...inquiry,
      status: "new",
      createdAt: serverTimestamp(),
    });
    form.reset();
    feedback.textContent = "Thanks! Your enquiry is in. Aryan will be in touch soon.";
  } catch (error) {
    console.error("Could not submit the enquiry.", error);
    feedback.textContent = "Your enquiry could not be sent. Please try WhatsApp or email instead.";
  } finally {
    submitButton.disabled = false;
    submitButton.removeAttribute("aria-busy");
  }
});
