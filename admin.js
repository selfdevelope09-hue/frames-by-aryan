import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  updateDoc,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import { auth, db, isFirebaseConfigured } from "./firebase.js";

const loginPanel = document.querySelector("#login-panel");
const dashboardPanel = document.querySelector("#dashboard-panel");
const loginForm = document.querySelector("#login-form");
const loginMessage = document.querySelector("#login-message");
const setupHint = document.querySelector("#setup-hint");
const inquiryList = document.querySelector("#inquiry-list");
const inquiryCount = document.querySelector("#inquiry-count");

if (!isFirebaseConfigured || !auth || !db) {
  setupHint.textContent = "Firebase is not configured yet. Follow the setup steps in README.md, then reload this page.";
  loginForm.querySelectorAll("input, button").forEach((element) => { element.disabled = true; });
} else {
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      loginPanel.hidden = false;
      dashboardPanel.hidden = true;
      return;
    }

    try {
      const adminRecord = await getDoc(doc(db, "admins", user.uid));
      if (!adminRecord.exists()) {
        await signOut(auth);
        loginMessage.textContent = "This account does not have admin access.";
        return;
      }

      loginPanel.hidden = true;
      dashboardPanel.hidden = false;
      await loadInquiries();
    } catch (error) {
      console.error("Could not verify admin access.", error);
      loginMessage.textContent = "Could not verify admin access. Check the Firebase configuration and rules.";
      await signOut(auth);
    }
  });
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  loginMessage.textContent = "";
  if (!auth) return;
  const formData = new FormData(loginForm);
  try {
    await signInWithEmailAndPassword(auth, String(formData.get("email")), String(formData.get("password")));
  } catch (error) {
    console.error("Admin sign in failed.", error);
    loginMessage.textContent = "Sign in failed. Check your details and Firebase Authentication setup.";
  }
});

document.querySelector("#sign-out").addEventListener("click", async () => {
  if (auth) await signOut(auth);
});

document.querySelector("#refresh-inquiries").addEventListener("click", loadInquiries);

async function loadInquiries() {
  if (!db) return;
  inquiryList.replaceChildren();
  inquiryCount.textContent = "Loading…";
  try {
    const snapshot = await getDocs(query(collection(db, "inquiries"), orderBy("createdAt", "desc")));
    inquiryCount.textContent = `${snapshot.size} ${snapshot.size === 1 ? "enquiry" : "enquiries"}`;
    if (snapshot.empty) {
      inquiryList.innerHTML = '<p class="admin-empty">No enquiries yet. New project messages will appear here.</p>';
      return;
    }

    snapshot.forEach((inquiryDocument) => {
      const inquiry = inquiryDocument.data();
      const card = document.createElement("article");
      card.className = "inquiry-item";

      const top = document.createElement("div");
      top.className = "inquiry-top";
      const details = document.createElement("div");
      const name = document.createElement("h3");
      name.textContent = inquiry.name || "New enquiry";
      const meta = document.createElement("div");
      meta.className = "inquiry-meta";
      const date = inquiry.createdAt?.toDate?.().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) || "Just received";
      meta.textContent = `${inquiry.service || "Project enquiry"} · ${date}`;
      details.append(name, meta);

      const status = document.createElement("button");
      status.type = "button";
      status.className = "inquiry-status";
      status.textContent = inquiry.status || "new";
      status.setAttribute("aria-label", `Mark enquiry from ${inquiry.name || "visitor"} as contacted`);
      status.addEventListener("click", async () => {
        status.disabled = true;
        try {
          await updateDoc(doc(db, "inquiries", inquiryDocument.id), { status: "contacted" });
          status.textContent = "contacted";
        } catch (error) {
          console.error("Could not update enquiry status.", error);
          status.disabled = false;
          loginMessage.textContent = "Could not update the enquiry. Please refresh and try again.";
        }
      });
      top.append(details, status);
      card.append(top);

      const contact = document.createElement("p");
      contact.textContent = [inquiry.email, inquiry.phone].filter(Boolean).join(" · ");
      card.append(contact);
      const message = document.createElement("p");
      message.className = "inquiry-message";
      message.textContent = inquiry.message || "";
      card.append(message);
      inquiryList.append(card);
    });
  } catch (error) {
    console.error("Could not load enquiries.", error);
    inquiryCount.textContent = "Could not load enquiries.";
    inquiryList.innerHTML = '<p class="admin-empty">Check your connection, Firebase setup and Firestore rules, then refresh.</p>';
  }
}
