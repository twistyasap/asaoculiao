/* =========================================================
   ASADO — secciones nuevas: confirmados, salida/vuelta,
   presupuesto, minimapa y aclaraciones.
   Los datos se editan en js/config.js
   ========================================================= */
(() => {
  "use strict";
  const CFG = window.ASADO_CONFIG;
  const { store, toast, confetti } = window.FX;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clp = n => "$" + Math.round(n).toLocaleString("es-CL");
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const norm = s => s.trim().replace(/\s+/g, " ").toUpperCase();

  /* =======================================================
     CONFIRMADOS (cuadros vacíos donde cada uno pone su nombre)
     ======================================================= */
  const rsvp = {
    list: store.get("rsvpList", []),   // [{ name, at }]
    listeners: [],
    remote: !!CFG.rsvpEndpoint,
    onChange(fn) { this.listeners.push(fn); },
    emit() { this.listeners.forEach(fn => fn(this.list)); },
    saveLocal() { store.set("rsvpList", this.list); },

    async pull() {
      if (!this.remote) return;
      try {
        const res = await fetch(CFG.rsvpEndpoint, { cache: "no-store" });
        const data = await res.json();
        if (Array.isArray(data.list)) {
          this.list = data.list;
          this.saveLocal();
          this.emit();
        }
      } catch { /* sin conexión: seguimos con lo guardado */ }
    },

    async push(action, name) {
      if (!this.remote) return true;
      try {
        // text/plain evita el preflight CORS de Apps Script
        const res = await fetch(CFG.rsvpEndpoint, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ action, name })
        });
        const data = await res.json();
        if (Array.isArray(data.list)) { this.list = data.list; this.saveLocal(); }
        return data.ok !== false;
      } catch {
        toast("⚠️ No se pudo guardar en la lista compartida");
        return false;
      }
    },

    async add(name) {
      this.list.push({ name, at: Date.now() });
      this.saveLocal(); this.emit();
      const ok = await this.push("add", name);
      if (!ok) { this.list = this.list.filter(x => x.name !== name); this.saveLocal(); }
      this.emit();
      return ok;
    },

    async remove(name) {
      const before = this.list;
      this.list = this.list.filter(x => x.name !== name);
      this.saveLocal(); this.emit();
      const ok = await this.push("remove", name);
      if (!ok) { this.list = before; this.saveLocal(); this.emit(); }
    }
  };
  window.RSVP = rsvp;

  function initRsvp() {
    const grid = $("#rsvp-grid");
    const count = $("#rsvp-count");
    const bar = $("#rsvp-bar");
    const mode = $("#rsvp-mode");
    let editing = false;

    mode.innerHTML = rsvp.remote
      ? "🟢 Lista compartida: todos ven los mismos nombres."
      : "🟠 Lista solo en este celular (falta conectar la lista compartida, ver <code>backend/LEEME.md</code>). Igual avisa por el grupo.";

    function render() {
      if (editing) return; // no borrar lo que alguien está escribiendo
      const list = rsvp.list;
      const total = Math.max(CFG.rsvpSlots, list.length + 1);
      const filled = list.map((p, i) => `
        <div class="slot slot--filled" style="animation-delay:${i * 40}ms">
          <span class="slot__num">${String(i + 1).padStart(2, "0")}</span>
          <span class="slot__check">✅</span>
          <span class="slot__name">${esc(p.name)}</span>
          <button class="slot__x" data-name="${esc(p.name)}" aria-label="Bajar a ${esc(p.name)}" title="Me bajo">✕</button>
        </div>`);
      const empty = Array.from({ length: total - list.length }, (_, i) => `
        <button class="slot slot--empty" type="button">
          <span class="slot__num">${String(list.length + i + 1).padStart(2, "0")}</span>
          <span class="slot__plus">+</span>
          <span class="slot__hint">Pon tu nombre</span>
        </button>`);
      grid.innerHTML = filled.join("") + empty.join("");
      count.textContent = `${list.length}/${CFG.rsvpSlots}`;
      bar.style.width = Math.min(100, (list.length / CFG.rsvpSlots) * 100) + "%";
    }

    function openSlot(slot) {
      if (editing) return;
      editing = true;
      const form = document.createElement("form");
      form.className = "slot slot--editing";
      form.innerHTML = `
        <input class="slot__input" type="text" maxlength="20" placeholder="Tu nombre" autocomplete="given-name" aria-label="Tu nombre" required>
        <div class="slot__actions">
          <button class="btn btn--fire slot__ok" type="submit">Confirmo 🔥</button>
          <button class="slot__cancel" type="button">Cancelar</button>
        </div>
        <p class="slot__err" aria-live="polite"></p>`;
      slot.replaceWith(form);
      const input = $("input", form);
      const err = $(".slot__err", form);
      input.focus();

      const close = () => { editing = false; render(); };
      $(".slot__cancel", form).addEventListener("click", close);
      input.addEventListener("keydown", e => { if (e.key === "Escape") close(); });

      form.addEventListener("submit", async e => {
        e.preventDefault();
        const name = norm(input.value);
        if (name.length < 2) { err.textContent = "Escribe tu nombre (mínimo 2 letras)."; return; }
        if (rsvp.list.some(p => p.name === name)) { err.textContent = `${name} ya está confirmado 😉`; return; }
        editing = false;
        const r = form.getBoundingClientRect();
        const ok = await rsvp.add(name);
        if (ok) {
          confetti(r.left + r.width / 2, r.top + r.height / 2, 60);
          toast(`🔥 ${name} confirmado. ¡Nos vemos en el campito!`);
        }
      });
    }

    grid.addEventListener("click", async e => {
      const x = e.target.closest(".slot__x");
      if (x) {
        const name = x.dataset.name;
        if (confirm(`¿Seguro que ${name} se baja del asado?`)) {
          await rsvp.remove(name);
          toast(`😢 ${name} se bajó...`);
        }
        return;
      }
      const empty = e.target.closest(".slot--empty");
      if (empty) openSlot(empty);
    });

    $("#rsvp-wsp").addEventListener("click", () => {
      const names = rsvp.list.map((p, i) => `${i + 1}. ${p.name}`).join("\n") || "(nadie todavía 👀)";
      const text = `🔥 *ASADO CAMPITO QUERIDO* 🔥\n✅ Confirmados (${rsvp.list.length}):\n${names}\n\nConfirma tú también: ${location.href.split("#")[0]}#confirmados`;
      window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener");
    });

    rsvp.onChange(render);
    render();

    if (rsvp.remote) {
      rsvp.pull();
      setInterval(() => { if (!document.hidden && !editing) rsvp.pull(); }, 30000);
      document.addEventListener("visibilitychange", () => { if (!document.hidden) rsvp.pull(); });
    }
  }

  /* =======================================================
     SALIDA Y VUELTA
     ======================================================= */
  function initLogistics() {
    const { ida, vuelta } = CFG;
    $("#logi").innerHTML = `
      <article class="logi-card reveal">
        <header><span class="logi-card__icon">🚗➡️</span><h3>La ida</h3></header>
        <dl>
          <div><dt>Fecha</dt><dd>${esc(ida.fecha)}</dd></div>
          <div><dt>Juntada</dt><dd class="big">${esc(ida.juntada)}</dd></div>
          <div><dt>Salida</dt><dd class="big">${esc(ida.salida)}</dd></div>
          <div><dt>Llegada al campito</dt><dd>${esc(ida.llegada)}</dd></div>
        </dl>
        <div class="logi-card__place">
          <small>📍 Punto de reunión</small>
          <strong>${esc(ida.puntoReunion)}</strong>
          <a class="btn btn--ghost" href="${esc(ida.mapsReunion)}" target="_blank" rel="noopener">Ver en Maps</a>
        </div>
      </article>
      <article class="logi-card logi-card--back reveal">
        <header><span class="logi-card__icon">⬅️🏠</span><h3>La vuelta</h3></header>
        <dl>
          <div><dt>Salida del campito</dt><dd class="big">${esc(vuelta.salida)}</dd></div>
          <div><dt>Llegada a Santiago</dt><dd class="big">${esc(vuelta.llegada)}</dd></div>
        </dl>
        <div class="logi-card__place">
          <small>🏁 Dónde los dejamos</small>
          <strong>${esc(vuelta.puntoDejada)}</strong>
          <a class="btn btn--ghost" href="${esc(vuelta.mapsDejada)}" target="_blank" rel="noopener">Ver en Maps</a>
        </div>
        <p class="logi-card__note">${esc(vuelta.nota)}</p>
      </article>`;
  }

  /* =======================================================
     PRESUPUESTO: bencina + alimentación + bebestibles
     ======================================================= */
  function initBudget() {
    const saved = store.get("budget", null);
    const state = saved || {
      bencina: { ...CFG.bencina },
      comida: CFG.comida.map(x => ({ ...x })),
      bebestibles: CFG.bebestibles.map(x => ({ ...x }))
    };
    let people = Math.max(1, rsvp.list.length || 8);
    let peopleManual = false;

    const fuelBox = $("#fuel");
    const fields = [
      { key: "kmIda", label: "Km de ida", step: 1, suffix: "km" },
      { key: "rendimiento", label: "Rendimiento", step: 1, suffix: "km/L" },
      { key: "precioLitro", label: "Precio bencina", step: 10, suffix: "$/L" },
      { key: "autos", label: "Autos", step: 1, suffix: "autos" }
    ];
    fuelBox.innerHTML = fields.map(f => `
      <label class="budget__field">
        <span>${f.label}</span>
        <input type="number" min="0" step="${f.step}" data-fuel="${f.key}" value="${state.bencina[f.key]}">
        <em>${f.suffix}</em>
      </label>`).join("");

    function renderList(kind) {
      const box = $(`#list-${kind}`);
      box.innerHTML = state[kind].map((row, i) => `
        <div class="budget__row" data-kind="${kind}" data-i="${i}">
          <input class="budget__label" type="text" value="${esc(row.label)}" data-f="label" aria-label="Ítem">
          <input type="number" min="0" step="1" value="${row.qty}" data-f="qty" aria-label="Cantidad">
          <span class="budget__x">×</span>
          <input type="number" min="0" step="100" value="${row.unit}" data-f="unit" aria-label="Precio unitario">
          <output class="budget__sub">${clp(row.qty * row.unit)}</output>
          <button class="budget__del" type="button" aria-label="Quitar">🗑️</button>
        </div>`).join("");
    }

    function recalc() {
      const b = state.bencina;
      const litrosAuto = b.rendimiento > 0 ? (b.kmIda * 2) / b.rendimiento : 0;
      const porAuto = litrosAuto * b.precioLitro;
      const fuel = porAuto * b.autos;
      const sum = kind => state[kind].reduce((a, r) => a + r.qty * r.unit, 0);
      const comida = sum("comida"), bebida = sum("bebestibles");
      const total = fuel + comida + bebida;

      $("#fuel-result").innerHTML = `
        <div><small>Ida y vuelta</small><b>${b.kmIda * 2} km</b></div>
        <div><small>Litros por auto</small><b>${litrosAuto.toFixed(1)} L</b></div>
        <div><small>Bencina por auto</small><b>${clp(porAuto)}</b></div>
        <div><small>Total bencina</small><b>${clp(fuel)}</b></div>`;
      $("#sub-comida").textContent = clp(comida);
      $("#sub-bebestibles").textContent = clp(bebida);

      const parts = [["⛽ Bencina", fuel, "var(--lake)"], ["🍖 Alimentación", comida, "var(--ember)"], ["🍺 Bebestibles", bebida, "var(--fire)"]];
      $("#budget-split").innerHTML = parts.map(([l, v, c]) =>
        `<i style="flex:${v || 0.0001};background:${c}" title="${l}: ${clp(v)}"></i>`).join("");
      $("#budget-legend").innerHTML = parts.map(([l, v, c]) =>
        `<span><i style="background:${c}"></i>${l} <b>${clp(v)}</b></span>`).join("");

      $("#budget-total").textContent = clp(total);
      $("#budget-people").textContent = people;
      const each = $("#budget-each");
      const txt = clp(total / people);
      if (each.textContent !== txt) { each.textContent = txt; each.classList.remove("bump"); void each.offsetWidth; each.classList.add("bump"); }
      $("#budget-driver").textContent = b.autos > 0
        ? `A cada chofer se le devuelven ${clp(porAuto)} de bencina.`
        : "";
      store.set("budget", state);
    }

    ["comida", "bebestibles"].forEach(kind => {
      renderList(kind);
      const box = $(`#list-${kind}`);
      box.addEventListener("input", e => {
        const rowEl = e.target.closest(".budget__row");
        if (!rowEl) return;
        const row = state[kind][rowEl.dataset.i];
        const f = e.target.dataset.f;
        row[f] = f === "label" ? e.target.value : Math.max(0, +e.target.value || 0);
        $(".budget__sub", rowEl).textContent = clp(row.qty * row.unit);
        recalc();
      });
      box.addEventListener("click", e => {
        const del = e.target.closest(".budget__del");
        if (!del) return;
        state[kind].splice(del.closest(".budget__row").dataset.i, 1);
        renderList(kind); recalc();
      });
      $(`#add-${kind}`).addEventListener("click", () => {
        state[kind].push({ label: "Nuevo ítem", qty: 1, unit: 0 });
        renderList(kind); recalc();
        const rows = $$(".budget__label", box);
        rows[rows.length - 1].select();
      });
    });

    fuelBox.addEventListener("input", e => {
      const k = e.target.dataset.fuel;
      if (!k) return;
      state.bencina[k] = Math.max(0, +e.target.value || 0);
      recalc();
    });

    $("#budget-minus").addEventListener("click", () => { peopleManual = true; people = Math.max(1, people - 1); recalc(); });
    $("#budget-plus").addEventListener("click", () => { peopleManual = true; people = Math.min(40, people + 1); recalc(); });
    $("#budget-sync").addEventListener("click", () => {
      peopleManual = false;
      people = Math.max(1, rsvp.list.length);
      recalc();
      toast(`Dividiendo entre los ${people} confirmados`);
    });
    $("#budget-reset").addEventListener("click", () => {
      if (!confirm("¿Volver a los valores iniciales del presupuesto?")) return;
      state.bencina = { ...CFG.bencina };
      state.comida = CFG.comida.map(x => ({ ...x }));
      state.bebestibles = CFG.bebestibles.map(x => ({ ...x }));
      $$("[data-fuel]", fuelBox).forEach(inp => (inp.value = state.bencina[inp.dataset.fuel]));
      renderList("comida"); renderList("bebestibles"); recalc();
    });

    // cuando alguien confirma, el presupuesto se divide entre los confirmados
    rsvp.onChange(list => {
      if (!peopleManual && list.length) { people = list.length; recalc(); }
    });

    recalc();
  }

  /* =======================================================
     MINIMAPA
     ======================================================= */
  function initMap() {
    const L = CFG.lugar;
    const q = L.coordenadas || L.busqueda;
    const enc = encodeURIComponent(q);
    const frame = $("#minimap-frame");
    frame.src = `https://maps.google.com/maps?q=${enc}&z=${L.coordenadas ? 15 : 12}&output=embed`;
    $("#minimap-name").textContent = L.nombre;
    $("#minimap-addr").textContent = L.direccion;
    $("#minimap-gmaps").href = `https://www.google.com/maps/search/?api=1&query=${enc}`;
    $("#minimap-waze").href = L.coordenadas
      ? `https://waze.com/ul?ll=${enc}&navigate=yes`
      : `https://waze.com/ul?q=${enc}&navigate=yes`;
  }

  /* =======================================================
     ACLARACIONES (checklist de la mochila)
     ======================================================= */
  function initNotes() {
    const box = $("#notes");
    const done = store.get("notes", {});
    box.innerHTML = CFG.aclaraciones.map((n, i) => `
      <button class="note reveal ${done[i] ? "on" : ""}" data-i="${i}" type="button" style="transition-delay:${i * 80}ms">
        <span class="note__icon">${n.icon}</span>
        <strong>${esc(n.title)}</strong>
        <small>${esc(n.desc)}</small>
        <span class="note__check">${done[i] ? "✅ En la mochila" : "⬜ ¿Lo echaste?"}</span>
      </button>`).join("");
    box.addEventListener("click", e => {
      const btn = e.target.closest(".note");
      if (!btn) return;
      const i = btn.dataset.i;
      done[i] = !done[i];
      store.set("notes", done);
      btn.classList.toggle("on", done[i]);
      $(".note__check", btn).textContent = done[i] ? "✅ En la mochila" : "⬜ ¿Lo echaste?";
      if (CFG.aclaraciones.every((_, j) => done[j])) {
        confetti(innerWidth / 2, innerHeight / 2, 90);
        toast("🎒 Mochila lista. ¡Al campito!");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initRsvp();
    initLogistics();
    initBudget();
    initMap();
    initNotes();
  });
})();
