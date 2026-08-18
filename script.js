/* =========================================================
   Ascendio Marketing — interakce
   Bez závislostí. Vše degraduje bezpečně: bez JS zůstává
   obsah čitelný, animace respektují prefers-reduced-motion.
   ========================================================= */
(function () {
  "use strict";

  /* ---------------------------------------------------------
     NASTAVENÍ
     FORM_ENDPOINT – URL, kam se poptávka odešle (POST, JSON).
     Např. Formspree, Web3Forms, vlastní API či serverless funkce.
     Prázdná hodnota = otevře se e-mailový klient s předvyplněnou
     zprávou na CONTACT_EMAIL.
     --------------------------------------------------------- */
  var FORM_ENDPOINT = "";
  var CONTACT_EMAIL = "info@ascendio-marketing.com";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ================= rok v patičce ================= */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ================= kinetický nadpis =================
     Rozseká nadpis na slova a každé dostane vlastní zpoždění. */
  (function splitWords() {
    var title = $(".hero-title");
    var lines = $$('[data-anim="words"]');
    if (!title || !lines.length) return;

    // Nejdřív „natáhneme" skrytý stav, teprve pak rozsekáme text na slova.
    // Viditelnost je v CSS výchozí — .is-armed ji jen dočasně vypne.
    title.classList.add("is-armed");

    var idx = 0;
    lines.forEach(function (line) {
      var words = line.textContent.trim().split(/\s+/);
      line.textContent = "";
      words.forEach(function (word, i) {
        var outer = document.createElement("span");
        outer.className = "w";
        var inner = document.createElement("i");
        inner.textContent = word;
        // zpoždění inline: nezávisíme na calc() s custom property
        inner.style.transitionDelay = (idx++ * 70) + "ms";
        outer.appendChild(inner);
        line.appendChild(outer);
        if (i < words.length - 1) line.appendChild(document.createTextNode(" "));
      });
    });

    // Odjištění dvěma cestami: rAF pro plynulý start, časovač jako pojistka
    // (rAF neběží v záložce na pozadí). Nadpis se tak zobrazí vždy.
    var release = function () { title.classList.remove("is-armed"); };
    requestAnimationFrame(function () { requestAnimationFrame(release); });
    setTimeout(release, 150);
  })();

  /* ================= rotující slovo ================= */
  (function rotator() {
    var items = $$(".rotator b");
    if (items.length < 2 || reduceMotion) return;
    var i = 0;
    setInterval(function () {
      var current = items[i];
      i = (i + 1) % items.length;
      var next = items[i];
      current.classList.remove("is-on");
      current.classList.add("is-out");
      next.classList.remove("is-out");
      next.classList.add("is-on");
      setTimeout(function () { current.classList.remove("is-out"); }, 600);
    }, 2600);
  })();

  /* ================= navigace ================= */
  var shell = $(".nav-shell");
  var toggle = document.getElementById("navToggle");
  var drawer = document.getElementById("navMobile");

  if (toggle && drawer) {
    toggle.addEventListener("click", function () {
      var willOpen = drawer.hasAttribute("hidden");
      if (willOpen) drawer.removeAttribute("hidden");
      else drawer.setAttribute("hidden", "");
      toggle.setAttribute("aria-expanded", String(willOpen));
      toggle.setAttribute("aria-label", willOpen ? "Zavřít menu" : "Otevřít menu");
    });

    drawer.addEventListener("click", function (e) {
      if (!e.target.closest("a")) return;
      drawer.setAttribute("hidden", "");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Otevřít menu");
    });

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || drawer.hasAttribute("hidden")) return;
      drawer.setAttribute("hidden", "");
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    });
  }

  /* ================= ukazatel scrollu + stav navigace ================= */
  var bar = document.getElementById("progressBar");

  function onScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var y = window.scrollY || doc.scrollTop;

    if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    if (shell) shell.classList.toggle("is-scrolled", y > 20);

    updateProcess(y);
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { onScroll(); ticking = false; });
  }, { passive: true });

  /* ================= scrollspy ================= */
  (function scrollSpy() {
    var links = $$(".nav-links a");
    if (!links.length || !("IntersectionObserver" in window)) return;

    var map = {};
    var targets = [];
    links.forEach(function (a) {
      var id = a.getAttribute("href");
      if (!id || id.charAt(0) !== "#") return;
      var sec = document.querySelector(id);
      if (!sec) return;
      map[sec.id] = a;
      targets.push(sec);
    });

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove("is-active"); });
        if (map[entry.target.id]) map[entry.target.id].classList.add("is-active");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });

    targets.forEach(function (t) { spy.observe(t); });
  })();

  /* ================= odhalování při scrollu ================= */
  (function reveal() {
    var els = $$("[data-anim]").filter(function (el) {
      return el.getAttribute("data-anim") !== "words";
    });
    if (!els.length) return;

    els.forEach(function (el) {
      el.style.setProperty("--d", el.getAttribute("data-delay") || 0);
    });

    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });

    els.forEach(function (el) { io.observe(el); });
  })();

  /* ================= počítadla ================= */
  (function counters() {
    var els = $$("[data-count]");
    if (!els.length) return;

    function format(n, mode) {
      var s = String(Math.round(n));
      return mode === "space" ? s.replace(/\B(?=(\d{3})+(?!\d))/g, " ") : s;
    }

    function run(el) {
      var target = parseFloat(el.getAttribute("data-count")) || 0;
      var mode = el.getAttribute("data-format");

      if (reduceMotion) { el.textContent = format(target, mode); return; }

      var duration = 1800;
      var start = null;

      function frame(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 4);       // easeOutQuart
        el.textContent = format(target * eased, mode);
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    if (!("IntersectionObserver" in window)) { els.forEach(run); return; }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        run(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.5 });

    els.forEach(function (el) { io.observe(el); });
  })();

  /* ================= marquee (nekonečný pás) ================= */
  (function marquee() {
    $$("[data-marquee]").forEach(function (box) {
      var track = $(".marquee-track", box);
      if (!track) return;
      // duplikujeme, dokud pás nepřekryje dvojnásobek šířky kontejneru
      var guard = 0;
      while (track.scrollWidth < box.offsetWidth * 2 && guard++ < 6) {
        track.append.apply(track, Array.prototype.map.call(track.children, function (n) {
          return n.cloneNode(true);
        }));
      }
      var clone = track.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      box.appendChild(clone);
    });
  })();

  /* ================= spotlight sledující kurzor ================= */
  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
    $$("[data-spotlight]").forEach(function (card) {
      var glow = $(".tile-glow", card);
      if (!glow) return;
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        glow.style.setProperty("--mx", (e.clientX - r.left) + "px");
        glow.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
  }

  /* ================= magnetická tlačítka ================= */
  if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$("[data-magnetic]").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.22;
        var y = (e.clientY - r.top - r.height / 2) * 0.3;
        btn.style.transform = "translate(" + x + "px," + y + "px)";
      });
      btn.addEventListener("pointerleave", function () { btn.style.transform = ""; });
    });
  }

  /* ================= procesní linka ================= */
  var processList = $(".process");
  var processFill = document.getElementById("processFill");
  var steps = $$(".pstep");
  var horizontal = window.matchMedia("(min-width: 900px)");

  function updateProcess() {
    if (!processList || !processFill) return;

    var r = processList.getBoundingClientRect();
    var vh = window.innerHeight;
    // 0 → sekce se objeví zespodu, 1 → sekce opustí střed obrazovky
    var p = (vh * 0.85 - r.top) / (r.height + vh * 0.35);
    p = Math.max(0, Math.min(1, p));

    if (horizontal.matches) {
      processFill.style.width = (p * 100) + "%";
      processFill.style.height = "100%";
    } else {
      processFill.style.height = (p * 100) + "%";
      processFill.style.width = "100%";
    }

    steps.forEach(function (step, i) {
      step.classList.toggle("is-live", p >= (i + 0.35) / steps.length);
    });
  }

  onScroll();
  window.addEventListener("resize", onScroll, { passive: true });

  /* ================= formulář poptávky ================= */
  var form = document.getElementById("inquiryForm");
  if (!form) return;

  var statusEl = document.getElementById("formStatus");

  function setError(field, message) {
    var slot = form.querySelector('.error[data-for="' + field.name + '"]');
    if (slot) slot.textContent = message || "";
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  }

  function validate() {
    var ok = true;
    var name = form.elements.name;
    var email = form.elements.email;
    var phone = form.elements.phone;

    if (!name.value.trim()) { setError(name, "Vyplňte prosím jméno a příjmení."); ok = false; }
    else setError(name, "");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
      setError(email, "Zadejte platnou e-mailovou adresu."); ok = false;
    } else setError(email, "");

    if (phone.value.replace(/[^\d]/g, "").length < 9) {
      setError(phone, "Zadejte platné telefonní číslo."); ok = false;
    } else setError(phone, "");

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
    var label = submitBtn.querySelector("span");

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
    if (label) label.textContent = "Odesílám…";

    fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data)
    })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        form.reset();
        if (statusEl) {
          statusEl.style.color = "#7ee2b0";
          statusEl.textContent = "Děkujeme, poptávku jsme obdrželi. Ozveme se do 24 hodin.";
        }
      })
      .catch(function () {
        if (statusEl) {
          statusEl.style.color = "#ff9b9b";
          statusEl.textContent = "Poptávku se nepodařilo odeslat. Napište nám prosím na " + CONTACT_EMAIL + ".";
        }
      })
      .finally(function () {
        submitBtn.disabled = false;
        if (label) label.textContent = "Odeslat poptávku";
      });
  });
})();
