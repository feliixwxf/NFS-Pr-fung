/* Unplaced templates stay in memory; occupied slots are saved by the viewer. */
(() => {
  "use strict";
  const bag = window.PaxXL;
  const scene = document.getElementById("scene");
  const shelf = document.getElementById("stock-items");
  const empty = document.getElementById("stock-empty");
  const status = document.getElementById("placement-status");
  const placeButton = document.getElementById("place-stock");
  const form = document.getElementById("ampoule-form");
  const editor = document.getElementById("bag-editor");
  const drawer = document.getElementById("drug-drawer");
  const content = document.getElementById("drug-content");
  const full = document.getElementById("bag-fullscreen");
  const learn = document.getElementById("mode-learn");
  const edit = document.getElementById("mode-edit");
  const mime = "application/x-notsan-ampoule";
  let stock = new Map();
  let editing = false;
  const embeddedTemplates = new URLSearchParams(location.search).get("templates") === "account" && window.parent !== window;
  let canEdit = !embeddedTemplates;
  let draft = null;
  let movingFrom = null;
  let drawerSlot = null;
  let pointer = null;
  let ghost = null;
  let sequence = 0;
  let selected = null;
  let activeDrag = null;
  const announce = text => { status.textContent = text; };

  function updateButton() {
    const slot = bag.getSelected();
    placeButton.hidden = !editing || (!selected && !movingFrom);
    placeButton.textContent = movingFrom ? "Hierher verschieben" : "Ampulle einlegen";
    placeButton.disabled = !editing || !slot || !!bag.getMedication(slot);
    for (const button of shelf.querySelectorAll(".stock-ampoule")) {
      button.setAttribute("aria-pressed", String(button.dataset.stockId === selected));
    }
  }

  function place(id, slot, position) {
    if (!editing) return false;
    const record = stock.get(id);
    if (!record) return false;
    if (!slot) { announce("Öffne eine Taschenebene und wähle einen freien Steckplatz."); return false; }
    if (bag.getMedication(slot)) { announce("Dieser Steckplatz ist bereits belegt."); return false; }
    bag.setMedication(slot, { ...record, position: position || undefined });
    selected = null;
    updateButton();
    announce(record.name + " wurde eingelegt.");
    return true;
  }

  function move(from, to, position) {
    if (!editing || !from || !to || (from !== to && bag.getMedication(to))) return false;
    const record = bag.getMedication(from);
    if (!record) return false;
    if (!bag.moveMedication(from, to, position)) return false;
    movingFrom = null;
    updateButton();
    announce(record.name + " wurde verschoben.");
    return true;
  }

  function bottle(color, volume, label) {
    const amp = document.createElement("span");
    amp.className = "ampoule";
    amp.dataset.glass = color;
    if ([1, 2, 3, 5, 10, 20].includes(volume)) amp.dataset.volume = volume + "ml";
    amp.setAttribute("aria-hidden", "true");
    for (const [part, text] of [["neck", ""], ["ring", ""], ["label", label]]) {
      const piece = document.createElement("span");
      piece.className = "ampoule-" + part;
      piece.textContent = text;
      amp.append(piece);
    }
    return amp;
  }

  function drawContainer(color, labels, volume) {
    const amp = document.createElement("figure");
    amp.className = "detail-ampoule";
    amp.dataset.glass = color;
    const caption = document.createElement("figcaption");
    for (const text of labels) {
      const field = document.createElement("span");
      field.textContent = text || "Nicht hinterlegt";
      caption.append(field);
    }
    const row = document.createElement("div");
    row.className = "detail-bottle-row";
    row.append(bottle(color, volume, volume ? volume + " ml" : "Ampulle"));
    amp.append(caption, row);
    return amp;
  }

  function showDrug(id, record) {
    drawerSlot = id;
    content.replaceChildren();
    const containers = document.createElement("div");
    containers.className = record.carrier ? "detail-containers paired" : "detail-containers";
    containers.append(drawContainer(record.ampoule?.color === "amber" ? "amber" : "clear", [record.activeIngredient, record.name, record.strength], record.volumeMl));
    if (record.carrier) containers.append(drawContainer("carrier", ["Trägerlösung", record.carrier]));
    const fields = document.createElement("dl");
    for (const [label, value] of [["Wirkstoff", record.activeIngredient], ["Handelsname", record.name], ["Stärke pro Packung", record.strength], ["Konzentration", record.concentration], ["Packungsvolumen", record.packageVolume || (record.volumeMl && record.volumeMl + " ml")], ["Trägerlösung", record.carrier], ["Notiz", record.notes]]) {
      if (!value) continue;
      const dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = label;
      dd.textContent = value;
      fields.append(dt, dd);
    }
    content.append(containers, fields);
    if (!drawer.open) drawer.showModal();
  }

  function clearDraft() {
    draft = null;
    form.reset();
    form.querySelector('[type="submit"]').textContent = "Zur Ampullenauswahl";
    document.getElementById("cancel-ampoule").hidden = true;
  }

  function editRecord(kind, id, record) {
    if (!editing || !record) return;
    draft = { kind, id };
    form.parentElement.open = true;
    form.elements.activeIngredient.value = record.activeIngredient || "";
    form.elements.name.value = record.name;
    form.elements.strengthMg.value = record.strengthMg ?? "";
    form.elements.volumeMl.value = record.volumeMl ?? "";
    form.elements.carrier.value = record.carrier || "";
    form.elements.notes.value = record.notes || "";
    form.querySelector('[type="submit"]').textContent = "Änderung übernehmen";
    document.getElementById("cancel-ampoule").hidden = false;
    form.elements.activeIngredient.focus();
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!editing || !form.reportValidity()) return;
    const { activeIngredient, name, strengthMg, carrier, notes, volumeMl } = form.elements;
    const volume = Number(volumeMl.value);
    const strength = strengthMg.valueAsNumber;
    if (!activeIngredient.value.trim() || !name.value.trim() || !Number.isFinite(strength) || strength <= 0) {
      announce("Bitte alle Pflichtfelder und eine Stärke größer als null eingeben.");
      return;
    }
    const previous = draft?.kind === "slot" ? bag.getMedication(draft.id) : stock.get(draft?.id);
    const record = { ...previous, id: previous?.id || "ampoule-" + (++sequence), activeIngredient: activeIngredient.value.trim(),
      name: name.value.trim(), strengthMg: strength, strength: new Intl.NumberFormat("de-DE", { maximumFractionDigits: 9 }).format(strength) + " mg", volumeMl: volume > 0 ? volume : undefined, packageVolume: volume > 0 ? new Intl.NumberFormat("de-DE").format(volume) + " ml" : previous?.volumeMl ? undefined : previous?.packageVolume, concentration: strength === previous?.strengthMg && (volume || undefined) === previous?.volumeMl ? previous.concentration : undefined, carrier: carrier.value.trim(), notes: notes.value.trim() };
    if (draft?.kind === "slot") bag.setMedication(draft.id, record);
    else { stock.set(record.id, record); renderShelf(); }
    clearDraft();
    announce(record.name + " wurde übernommen.");
  });
  document.getElementById("cancel-ampoule").addEventListener("click", clearDraft);
  document.getElementById("close-drawer").addEventListener("click", () => drawer.close());
  document.getElementById("edit-drug").addEventListener("click", () => {
    if (!editing) return;
    drawer.close();
    editRecord("slot", drawerSlot, bag.getMedication(drawerSlot));
  });
  document.getElementById("delete-drug").addEventListener("click", () => {
    if (!editing || !drawerSlot) return;
    bag.removeMedication(drawerSlot);
    drawer.close();
    updateButton();
    announce("Steckplatz geleert.");
  });
  document.getElementById("move-drug").addEventListener("click", () => {
    if (!editing || !drawerSlot) return;
    movingFrom = drawerSlot;
    selected = null;
    drawer.close();
    updateButton();
    announce("Wähle einen freien Zielsteckplatz. Du kannst auch die Taschenebene wechseln.");
  });
  function setMode(value) {
    if (value === "edit" && !canEdit) return;
    editing = value === "edit";
    bag.setMode(value);
    document.getElementById("pax-app").dataset.mode = value;
    editor.hidden = !editing;
    learn.setAttribute("aria-pressed", String(!editing));
    edit.setAttribute("aria-pressed", String(editing));
    document.getElementById("drawer-edit").hidden = !editing;
    selected = movingFrom = null;
    pointer = null;
    clearGhost();
    if (!editing) clearDraft();
    updateButton();
  }
  learn.addEventListener("click", () => setMode("learn"));
  edit.addEventListener("click", () => setMode("edit"));
  if (embeddedTemplates) {
    edit.hidden = true;
    bag.setTemplateEditing = (allowed, startEditing = false) => {
      canEdit = allowed === true;
      bag.setTemplateWritable(canEdit);
      edit.hidden = !canEdit;
      if (!canEdit) setMode("learn");
      else if (startEditing) setMode("edit");
    };
  }
  full.addEventListener("click", async () => {
    if (window.parent !== window) {
      window.parent.postMessage({ type: "notsan-pax-xl-fullscreen" }, location.origin);
      return;
    }
    if (document.fullscreenElement) { await document.exitFullscreen(); return; }
    if (document.documentElement.classList.contains("standalone-max")) {
      document.documentElement.classList.remove("standalone-max");
      updateFullscreen(false);
      return;
    }
    try { if (!document.documentElement.requestFullscreen) throw Error(); await document.documentElement.requestFullscreen(); }
    catch {
      document.documentElement.classList.add("standalone-max");
      updateFullscreen(true);
    }
  });
  function updateFullscreen(active) {
    full.setAttribute("aria-pressed", String(active));
    full.textContent = active ? "Vollbild beenden" : "⤢ Vollbild";
  }
  document.addEventListener("fullscreenchange", () => updateFullscreen(!!document.fullscreenElement));
  window.addEventListener("message", event => {
    if (event.source === window.parent && event.origin === location.origin && event.data?.type === "notsan-pax-xl-fullscreen-state") {
      updateFullscreen(event.data.active === true);
    }
  });

  placeButton.addEventListener("click", () => movingFrom ? move(movingFrom, bag.getSelected()) : place(selected, bag.getSelected()));
  window.addEventListener("pax:slot-selected", event => {
    updateButton();
    if (event.detail.medication) showDrug(event.detail.slot.id, event.detail.medication);
  });
  window.addEventListener("pax:stage-changed", updateButton);
  document.querySelectorAll("[data-stage], #next, #back, #clear-selection, #slot-select").forEach(control => {
    control.addEventListener("click", updateButton);
    control.addEventListener("change", updateButton);
  });
  const clearDrag = () => { activeDrag = null; delete scene.dataset.dropReady; };
  shelf.addEventListener("dragend", clearDrag);
  scene.addEventListener("dragover", event => {
    if (!editing || !activeDrag || !event.dataTransfer?.types.includes(mime)) return;
    event.preventDefault();
    const slot = bag.getDropTarget(event.clientX, event.clientY);
    const available = !!slot && !bag.getMedication(slot);
    scene.dataset.dropReady = String(available);
    event.dataTransfer.dropEffect = available ? "copy" : "none";
  });
  scene.addEventListener("dragleave", event => {
    if (!scene.contains(event.relatedTarget)) delete scene.dataset.dropReady;
  });
  scene.addEventListener("drop", event => {
    if (!editing || !activeDrag || !event.dataTransfer?.types.includes(mime)) return;
    event.preventDefault();
    const id = event.dataTransfer.getData(mime);
    if (id === activeDrag) place(id, bag.getDropTarget(event.clientX, event.clientY));
    clearDrag();
  });

  function clearGhost() { ghost?.remove(); ghost = null; delete scene.dataset.dropReady; }
  function preview(x, y, record, from) {
    if (!editing || !record) return;
    if (!ghost) {
      ghost = document.createElement("span");
      ghost.className = "ampoule-ghost";
      const label = document.createElement("span");
      label.textContent = record.name;
      ghost.append(bottle(record.ampoule?.color === "amber" ? "amber" : "clear", record.volumeMl, record.volumeMl ? record.volumeMl + " ml" : ""), label);
      document.body.append(ghost);
    }
    ghost.style.transform = "translate(" + x + "px," + y + "px)";
    const slot = bag.getDropTarget(x, y);
    scene.dataset.dropReady = String(slot ? slot === from || !bag.getMedication(slot) : !!bag.getSlotPosition(from, x, y));
  }
  window.addEventListener("pax:move-preview", ({ detail }) => preview(detail.x, detail.y, detail.record, detail.from));
  window.addEventListener("pax:move-finish", ({ detail }) => {
    clearGhost();
    const {from, to, x, y} = detail;
    if (from && bag.getMedication(from)) {
      if (to && to !== from) {
        const pos = bag.getSlotPosition(to, x, y);
        move(from, to, pos);
      }
      else {
        const pos = bag.getSlotPosition(from, x, y);
        if (pos) move(from, from, pos);
      }
    }
  });
  window.addEventListener("pax:move-cancel", clearGhost);
  function renderShelf() {
      shelf.replaceChildren();
      empty.hidden = stock.size > 0;
      for (const [id, record] of stock) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "stock-ampoule";
        button.draggable = true;
        button.dataset.stockId = id;
        const illustration = bottle(record.ampoule?.color === "amber" ? "amber" : "clear", record.volumeMl, record.volumeMl ? record.volumeMl + " ml" : "");
        const label = document.createElement("span");
        label.textContent = [record.name, record.strength, record.packageVolume || (record.volumeMl && record.volumeMl + " ml"), record.carrier && "Trägerlösung: " + record.carrier].filter(Boolean).join(" · ");
        button.append(illustration, label);
        button.addEventListener("click", () => {
          if (!editing || pointer?.moved) return;
          selected = selected === id ? null : id;
          movingFrom = null;
          updateButton();
          if (selected) announce("Steckplatz wählen und Ampulle einlegen.");
        });
        button.addEventListener("dragstart", event => {
          if (!editing || !event.dataTransfer) return;
          activeDrag = id;
          event.dataTransfer.effectAllowed = "copy";
          event.dataTransfer.setData(mime, id);
        });
        button.addEventListener("pointerdown", event => {
          if (!editing || event.pointerType === "mouse" || pointer) return;
          pointer = { id, key: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
          button.setPointerCapture(event.pointerId);
        });
        button.addEventListener("pointermove", event => {
          if (pointer?.key !== event.pointerId) return;
          pointer.moved ||= Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > 7;
          if (pointer.moved) preview(event.clientX, event.clientY, record);
        });
        button.addEventListener("pointerup", event => {
          if (pointer?.key !== event.pointerId) return;
          if (pointer.moved) {
            const slot = bag.getDropTarget(event.clientX, event.clientY);
            place(id, slot, bag.getSlotPosition(slot, event.clientX, event.clientY));
            const completed = pointer;
            setTimeout(() => { if (pointer === completed) pointer = null; }, 0);
          } else pointer = null;
          clearGhost();
        });
        button.addEventListener("pointercancel", () => { pointer = null; clearGhost(); });
        button.addEventListener("lostpointercapture", () => { if (pointer && !pointer.moved) pointer = null; clearGhost(); });
        const row = document.createElement("div");
        const actions = document.createElement("div");
        actions.className = "stock-actions";
        for (const [text, action] of [["Ändern", () => editRecord("stock", id, record)], ["Löschen", () => {
          if (!editing) return;
          stock.delete(id);
          if (selected === id) selected = null;
          renderShelf();
        }]]) {
          const control = document.createElement("button");
          control.type = "button";
          control.textContent = text;
          control.addEventListener("click", action);
          actions.append(control);
        }
        row.append(button, actions);
        shelf.append(row);
      }
      updateButton();
  }
  renderShelf();
  setMode("learn");
  if (new URLSearchParams(location.search).get("local-standard") === "1" &&
      window.parent === window && ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) {
    fetch("/api/local-medication-packages", {cache: "no-store"})
      .then(response => { if (!response.ok) throw Error(); return response.json(); })
      .then(packages => {
        for (const record of window.PAX_CATALOG.fromPackages(packages)) stock.set(record.id, record);
        renderShelf();
      })
      .catch(() => announce("Die lokale Medikamentenliste konnte nicht geladen werden."));
    document.getElementById("mode-edit").click();
  }

  const cameraHelp = document.getElementById("bag-camera-help");
  if (cameraHelp && window.matchMedia) {
    const { userAgent, platform, maxTouchPoints } = window.navigator;
    // iPadOS can identify itself as a Mac when requesting desktop websites.
    const mobileDevice = /Android|iPhone|iPad|iPod|Mobile/i.test(userAgent) ||
      (/^Mac/i.test(platform) && maxTouchPoints > 1);
    const desktopPointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    function updateCameraHelp() {
      cameraHelp.hidden = mobileDevice || !desktopPointer.matches;
      const canvas = cameraHelp.previousElementSibling?.querySelector("canvas");
      if (cameraHelp.hidden) canvas?.removeAttribute("aria-describedby");
      else canvas?.setAttribute("aria-describedby", cameraHelp.id);
    }
    updateCameraHelp();
    desktopPointer.addEventListener?.("change", updateCameraHelp);
  }

  if (window.parent !== window && window.ResizeObserver) {
    new ResizeObserver(() => {
      window.parent.postMessage({ type: "notsan-pax-xl-height", height: Math.ceil(document.getElementById("pax-app").getBoundingClientRect().height) }, window.location.origin);
    }).observe(document.getElementById("pax-app"));
  }
})();
