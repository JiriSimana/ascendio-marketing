/* =========================================================
   Ascendio Marketing – interakce
   ========================================================= */
(function () {
  "use strict";

  /* ---------------------------------------------------------
     NASTAVENÍ
     FORM_ENDPOINT – URL, kam se má poptávka odeslat (POST, JSON).
     Např. Formspree, Web3Forms, vlastní API nebo serverless funkce.
     Necháte-li prázdné, formulář otevře e-mailového klienta
     s předvyplněnou zprávou na CONTACT_EMAIL.
     --------------------------------------------------------- */
  var FORM_ENDPOINT = "";
  var CONTACT_EMAIL = "info@ascendio-marketing.com";

  /* ---------------- rok v patičce ---------------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------- mobilní menu ---------------- */
  var toggle = document.getElementById("navToggle");
  var menu = document.getElementById("navMobile");

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.hasAttribute("hidden");
      if (open) {
        menu.removeAttribute("hidden");
      } else {
        menu.setAttribute("hidden", "");
      }
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Zavřít menu" : "Otevřít menu");
    });

    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        menu.setAttribute("hidden", "");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Otevřít menu");
      }
    });
  }

  /* ---------------- odhalování sekcí při scrollu ---------------- */
  var revealTargets = document.querySelectorAll(
    ".section-head, .card, .param, .step, .partner-band, .quote"
  );

  if ("IntersectionObserver" in window && revealTargets.length) {
    Array.prototype.forEach.call(revealTargets, function (el, i) {
      el.classList.add("reveal");
      el.style.transitionDelay = (i % 4) * 60 + "ms";
    });

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 }
    );

    Array.prototype.forEach.call(revealTargets, function (el) { io.observe(el); });
  }

  /* ---------------- formulář poptávky ---------------- */
  var form = document.getElementById("inquiryForm");
  if (!form) return;

  var statusEl = document.getElementById("formStatus");

  function setError(field, message) {
    var slot = form.querySelector('.error[data-for="' + field.name + '"]');
    if (slot) slot.textContent = message || "";
    if (message) {
      field.setAttribute("aria-invalid", "true");
    } else {
      field.removeAttribute("aria-invalid");
    }
  }

  function validate() {
    var ok = true;
    var name = form.elements.name;
    var email = form.elements.email;
    var phone = form.elements.phone;

    if (!name.value.trim()) { setError(name, "Vyplňte prosím jméno a příjmení."); ok = false; }
    else { setError(name, ""); }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
      setError(email, "Zadejte platnou e-mailovou adresu."); ok = false;
    } else { setError(email, ""); }

    var digits = phone.value.replace(/[^\d]/g, "");
    if (digits.length < 9) { setError(phone, "Zadejte platné telefonní číslo."); ok = false; }
    else { setError(phone, ""); }

    return ok;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (statusEl) statusEl.textContent = "";

    if (!validate()) {
      var firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    var data = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      phone: form.elements.phone.value.trim(),
      service: form.elements.service.value,
      message: form.elements.message.value.trim()
    };

    var submitBtn = form.querySelector('button[type="submit"]');

    /* Bez nastaveného endpointu → otevřeme e-mailového klienta. */
    if (!FORM_ENDPOINT) {
      var body =
        "Jméno: " + data.name + "\n" +
        "E-mail: " + data.email + "\n" +
        "Telefon: " + data.phone + "\n" +
        "Služba: " + (data.service || "neuvedeno") + "\n\n" +
        "Zpráva:\n" + (data.message || "-");

      window.location.href =
        "mailto:" + CONTACT_EMAIL +
        "?subject=" + encodeURIComponent("Nezávazná poptávka – " + data.name) +
        "&body=" + encodeURIComponent(body);

      if (statusEl) statusEl.textContent = "Otevíráme váš e-mailový klient s předvyplněnou poptávkou.";
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Odesílám…";

    fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data)
    })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        form.reset();
        if (statusEl) {
          statusEl.style.color = "#1d7a4c";
          statusEl.textContent = "Děkujeme, poptávku jsme obdrželi. Ozveme se do 24 hodin.";
        }
      })
      .catch(function () {
        if (statusEl) {
          statusEl.style.color = "#c40012";
          statusEl.textContent =
            "Poptávku se nepodařilo odeslat. Napište nám prosím na " + CONTACT_EMAIL + ".";
        }
      })
      .finally(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = "Odeslat poptávku";
      });
  });
})();
