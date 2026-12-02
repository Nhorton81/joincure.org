// Paste the Google Apps Script web app URL here after deploying apps-script/Code.gs.
// Leave it empty and the forms run in mockup mode: they show the thank-you message
// but nothing is saved.
const CURE_FORM_ENDPOINT = "";

// Mobile nav
document.addEventListener("click", (e) => {
  const toggle = e.target.closest(".nav-toggle");
  if (!toggle) return;
  const nav = document.getElementById("site-nav");
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
});

// Forms: each <form data-cure-form="join|story"> posts to the Apps Script endpoint,
// which appends a row to the matching tab of the Google Sheet.
document.querySelectorAll("form[data-cure-form]").forEach((form) => {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = form.querySelector(".form-status");
    const button = form.querySelector("button[type=submit]");

    if (!form.reportValidity()) return;

    const data = new FormData(form);
    if (data.get("website")) return; // honeypot: bots fill it, people never see it

    // Collapse multi-select checkboxes into one comma-separated value
    const params = new URLSearchParams();
    for (const key of new Set(data.keys())) {
      if (key === "website") continue;
      params.append(key, data.getAll(key).join(", "));
    }
    params.append("form", form.dataset.cureForm);
    params.append("page", location.pathname);

    button.disabled = true;
    button.textContent = "Sending...";

    try {
      if (CURE_FORM_ENDPOINT) {
        await fetch(CURE_FORM_ENDPOINT, { method: "POST", mode: "no-cors", body: params });
      }
      const done = form.parentElement.querySelector(".form-done");
      form.hidden = true;
      done.hidden = false;
      if (!CURE_FORM_ENDPOINT) {
        done.insertAdjacentHTML(
          "beforeend",
          '<p class="draft-note">Mockup mode: this submission was not saved.</p>'
        );
      }
      done.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (err) {
      status.className = "form-status err";
      status.textContent = "Something went wrong. Please try again in a minute.";
      button.disabled = false;
      button.textContent = button.dataset.label;
    }
  });
});
