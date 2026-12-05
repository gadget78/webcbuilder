(() => {
  "use strict";
  // Web C Builder File Manager. Shown in an iframe on the admin page's File
  // Manager tab. Every file operation goes through fm-api.js, which calls this
  // Web C Builder's own admin API with the login typed on the admin page.
  // This page never stores files anywhere else.
  const text = (value) => String(value || "").trim();
  const normalizeMode = (value) => ["dark", "medium", "light"].includes(value) ? value : "medium"; // starting view: Medium (v1.9.518)
  const applyMode = (value) => {
    const mode = normalizeMode(value);
    document.documentElement.dataset.wcbMode = mode;
    document.querySelectorAll(".wcb-fm-mode-button").forEach((button) => {
      const active = button.dataset.mode === mode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  };
  applyMode("medium");
  const prefs = window.WcbFilePrefs;
  applyMode(prefs.get("mode"));
  const send = (message) => window.WcbFileApi.call(message);

  // ---------- Icons (inline SVG, stroke style) ----------
  const ICONS = {
    folder: ["M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"],
    upload: ["M12 16V4", "M7 9l5-5 5 5", "M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"],
    archive: ["M6 3h12v18H6z", "M12 5v2", "M12 9v2", "M10 13h4v4h-4z"],
    folderPlus: ["M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", "M12 10v6", "M9 13h6"],
    trash: ["M4 7h16", "M9 7V4h6v3", "M6 7l1 13h10l1-13", "M10 11v6", "M14 11v6"],
    refresh: ["M20 11a8 8 0 0 0-14.9-3.9L4 8", "M4 4v4h4", "M4 13a8 8 0 0 0 14.9 3.9L20 16", "M20 20v-4h-4"],
    search: ["M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z", "M20 20l-4-4"],
    x: ["M6 6l12 12", "M18 6L6 18"],
    layers: ["M12 3l9 5-9 5-9-5z", "M3 13l9 5 9-5"],
    files: ["M8 3h8l4 4v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z", "M16 3v4h4"],
    settings: ["M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", "M12 2v3", "M12 19v3", "M2 12h3", "M19 12h3", "M4.9 4.9l2.1 2.1", "M17 17l2.1 2.1", "M4.9 19.1L7 17", "M17 7l2.1-2.1"],
    help: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", "M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6", "M12 17h.01"],
    info: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", "M12 11v5", "M12 8h.01"],
    check: ["M5 12l5 5L20 7"],
    shield: ["M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z", "M9 12l2 2 4-4"],
    moon: ["M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"],
    sun: ["M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", "M12 2v2", "M12 20v2", "M2 12h2", "M20 12h2", "M4.9 4.9l1.4 1.4", "M17.7 17.7l1.4 1.4", "M4.9 19.1l1.4-1.4", "M17.7 6.3l1.4-1.4"],
    maximize: ["M4 9V4h5", "M20 9V4h-5", "M4 15v5h5", "M20 15v5h-5"],
    restore: ["M9 4v5H4", "M15 4v5h5", "M9 20v-5H4", "M15 20v-5h5"],
    database: ["M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3z", "M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6", "M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"],
    pencil: ["M4 20h4L19 9l-4-4L4 16z", "M14 6l4 4"],
    chevron: ["M9 6l6 6-6 6"],
    cloud: ["M7 19a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.5a4.5 4.5 0 0 1-.5 9.5H7z", "M12 12v5", "M9.5 14.5L12 12l2.5 2.5"],
    code: ["M9 8l-4 4 4 4", "M15 8l4 4-4 4"],
    image: ["M4 5h16v14H4z", "M4 16l5-5 4 4 2-2 5 5", "M15 9h.01"],
    fileText: ["M8 3h8l4 4v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z", "M16 3v4h4", "M9 13h7", "M9 17h7"],
    menu: ["M4 6h16", "M4 12h16", "M4 18h16"],
  };
  const SVG_NS = "http://www.w3.org/2000/svg";
  const icon = (name, cls = "") => {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", ("wcb-i " + cls).trim());
    for (const d of ICONS[name] || []) { const p = document.createElementNS(SVG_NS, "path"); p.setAttribute("d", d); svg.append(p); }
    return svg;
  };
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt !== undefined) n.textContent = txt; return n; };
  const btn = (label, cls, iconName) => {
    const b = el("button", cls); b.type = "button";
    if (iconName) b.append(icon(iconName));
    if (label) b.append(el("span", "wcb-b-label", label));
    return b;
  };

  function openManager(info) {
    document.getElementById("wcb-fm-overlay")?.remove();
    const overlay = el("div"); overlay.id = "wcb-fm-overlay";
    const modal = el("section"); modal.id = "wcb-fm-modal"; modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("aria-label", `File Manager, ${info.label}`);

    // ---------- Header ----------
    const head = el("header"); head.id = "wcb-fm-head";
    const menuButton = btn("", "wcb-fm-icon-btn wcb-fm-menu", "menu"); menuButton.setAttribute("aria-label", "Show navigation"); menuButton.setAttribute("aria-expanded", "false");
    const logo = el("span", "wcb-fm-logo"); logo.append(icon("folder", "wcb-i-fill"));
    const h = el("h2"); h.append(document.createTextNode("File Manager · "), el("span", "wcb-fm-num", info.label));
    const badges = el("div", "wcb-fm-badges");
    const connectionBadge = el("span", "wcb-fm-pill wcb-fm-connection"); connectionBadge.append(el("span", "wcb-fm-dot"), document.createTextNode("Connected")); connectionBadge.hidden = true;
    // Shown only after the instance answered: Web C Builder keeps every file under
    // /home/everweb/public, and the host keeps /home (confirmed by Gadget78).
    const safeBadge = el("span", "wcb-fm-pill wcb-fm-safe"); safeBadge.append(icon("shield"), document.createTextNode("Files are safe")); safeBadge.hidden = true; safeBadge.tabIndex = 0;
    const safeText = "Your files are stored in /home/everweb/public on this instance. The host keeps /home through restarts, upgrades and lease renewals. They are removed only when the instance expires or is deleted.";
    safeBadge.setAttribute("aria-label", "Files are safe. " + safeText);
    const modePicker = el("div", "wcb-fm-mode-picker"); modePicker.setAttribute("role", "group"); modePicker.setAttribute("aria-label", "Display mode");
    [["dark", "moon"], ["medium", "sun"], ["light", "sun"]].forEach(([mode, ic]) => {
      const b = btn(mode[0].toUpperCase() + mode.slice(1), "wcb-fm-mode-button", ic); b.dataset.mode = mode;
      b.addEventListener("click", () => { applyMode(mode); prefs.set("mode", mode); });
      modePicker.append(b);
    });
    const maximize = btn("", "wcb-fm-icon-btn wcb-fm-maximize", "maximize"); maximize.setAttribute("aria-label", "Maximize File Manager");
    const close = btn("", "wcb-fm-icon-btn wcb-fm-close", "x"); close.setAttribute("aria-label", "Close File Manager");
    badges.append(connectionBadge, safeBadge);
    head.append(menuButton, logo, h, badges, modePicker, maximize, close);

    // ---------- Connection bar ----------
    const login = el("div"); login.id = "wcb-fm-login";
    const loginIcon = el("span", "wcb-fm-login-icon"); loginIcon.append(icon("info"));
    const loginNote = el("span", "wcb-fm-login-note", "Connecting to this instance…");
    const connect = btn("Connect", "wcb-b wcb-b-blue wcb-fm-connect");
    login.append(loginIcon, loginNote, el("span", "wcb-fm-vsep"), connect);

    // ---------- Sidebar ----------
    const side = el("aside"); side.id = "wcb-fm-side"; side.setAttribute("aria-label", "File Manager sections");
    const nav = el("nav", "wcb-fm-nav");
    const navItem = (label, ic, section) => { const b = btn(label, "wcb-fm-nav-item", ic); b.dataset.section = section; return b; };
    const navStage = navItem("Stage", "layers", "stage");
    const navAll = navItem("All Files", "files", "all");
    const navFolders = navItem("Folders", "folder", "folders"); navFolders.setAttribute("aria-expanded", "false");
    const navChevron = icon("chevron", "wcb-fm-nav-chevron"); navFolders.append(navChevron);
    const tree = el("div", "wcb-fm-tree"); tree.id = "wcb-fm-tree"; tree.hidden = true;
    const navSettings = navItem("Settings", "settings", "settings");
    const navHelp = navItem("Help", "help", "help");
    nav.append(navStage, navAll, navFolders, tree, el("hr", "wcb-fm-side-sep"), navSettings, navHelp);
    const persist = el("div", "wcb-fm-persist"); persist.hidden = true; persist.tabIndex = 0;
    const persistTop = el("div", "wcb-fm-persist-top");
    const persistCheck = el("span", "wcb-fm-persist-check"); persistCheck.append(icon("check"));
    persistTop.append(icon("database", "wcb-fm-persist-db"), el("strong", "", "Files are Persistent"), persistCheck);
    persist.append(persistTop, el("p", "", "Files are saved and will remain across sessions."));
    persist.setAttribute("aria-label", "Files are Persistent. " + safeText);
    side.append(nav, persist);

    // ---------- Main: toolbar ----------
    const main = el("main"); main.id = "wcb-fm-main";
    const tools = el("div"); tools.id = "wcb-fm-tools"; tools.hidden = true;
    const uploadRow = el("div", "wcb-fm-tool-row");
    const pick = btn("Choose files", "wcb-b wcb-b-blue wcb-b-big", "upload");
    const pickFolder = btn("Choose folder", "wcb-b wcb-b-green wcb-b-big", "folder");
    const pickArchive = btn("Choose archive", "wcb-b wcb-b-yellow wcb-b-big", "archive");
    const picker = el("input"); picker.type = "file"; picker.multiple = true; picker.hidden = true;
    const folderPicker = el("input"); folderPicker.type = "file"; folderPicker.multiple = true; folderPicker.hidden = true; folderPicker.setAttribute("webkitdirectory", ""); folderPicker.setAttribute("directory", "");
    const archivePicker = el("input"); archivePicker.type = "file"; archivePicker.accept = ".zip,.tar,.tar.gz,.tgz"; archivePicker.hidden = true;
    uploadRow.append(pick, pickFolder, pickArchive, picker, folderPicker, archivePicker);
    const manageRow = el("div", "wcb-fm-tool-row");
    const folderName = el("input", "wcb-fm-input"); folderName.placeholder = "New folder name..."; folderName.maxLength = 200; folderName.setAttribute("aria-label", "New folder name");
    const newFolder = btn("Create folder", "wcb-b wcb-b-outline-blue", "folderPlus");
    const thumbLabel = el("label", "wcb-fm-thumb-control"); thumbLabel.append(el("span", "", "Thumbs"));
    const thumbRange = el("input"); thumbRange.type = "range"; thumbRange.min = "40"; thumbRange.max = "96"; thumbRange.value = "60"; thumbRange.step = "4"; thumbRange.setAttribute("aria-label", "Thumbnail size");
    const thumbValue = el("output", "", "60 px"); thumbLabel.append(thumbRange, thumbValue);
    const removeButton = btn("Delete selected", "wcb-b wcb-b-outline-red", "trash"); removeButton.disabled = true;
    const refresh = btn("Refresh", "wcb-b wcb-b-neutral", "refresh");
    manageRow.append(folderName, newFolder, thumbLabel, removeButton, refresh);
    tools.append(uploadRow, manageRow);

    // ---------- Main: section title and search (sticky) ----------
    const sectionBar = el("div", "wcb-fm-section"); sectionBar.hidden = true;
    const titleWrap = el("div", "wcb-fm-title");
    const titleIcon = el("span", "wcb-fm-title-icon"); titleIcon.append(icon("layers"));
    const title = el("h3", "", "Stage");
    const path = el("div"); path.id = "wcb-fm-path";
    titleWrap.append(titleIcon, title, path);
    const search = el("div", "wcb-fm-search");
    const searchInput = el("input"); searchInput.type = "search"; searchInput.placeholder = "Search files and folders..."; searchInput.setAttribute("aria-label", "Search files and folders"); searchInput.autocomplete = "off";
    const scope = el("select", "wcb-fm-scope"); scope.setAttribute("aria-label", "Search where");
    [["here", "This folder"], ["all", "All files"]].forEach(([v, t]) => { const o = el("option", "", t); o.value = v; scope.append(o); });
    const searchCount = el("span", "wcb-fm-count"); searchCount.setAttribute("aria-live", "polite");
    const clearSearch = btn("", "wcb-fm-clear", "x"); clearSearch.setAttribute("aria-label", "Clear search"); clearSearch.hidden = true;
    search.append(icon("search", "wcb-fm-search-icon"), searchInput, searchCount, clearSearch, scope);
    sectionBar.append(titleWrap, search);

    // ---------- Main: views ----------
    const filesView = el("div", "wcb-fm-view"); filesView.hidden = true;
    const foldersCard = el("div", "wcb-fm-card wcb-fm-folders");
    const foldersHead = el("div", "wcb-fm-card-head", "Folders");
    const foldersList = el("div", "wcb-fm-folder-list");
    foldersCard.append(foldersHead, foldersList);
    const drop = el("div"); drop.id = "wcb-fm-drop"; drop.tabIndex = 0; drop.setAttribute("role", "button");
    drop.append(icon("cloud", "wcb-fm-drop-icon"), el("strong", "", "Drop files here to add them to the stage"), el("span", "", "or click Choose files above"));
    const list = el("div"); list.id = "wcb-fm-list";
    const editorWrap = el("div", "wcb-fm-card wcb-fm-editor-wrap"); editorWrap.hidden = true;
    const editorTitle = el("div", "wcb-fm-card-head", "Editing");
    const editor = el("textarea"); editor.id = "wcb-fm-editor"; editor.spellcheck = false;
    const editorButtons = el("div", "wcb-fm-tool-row");
    const save = btn("Save file", "wcb-b wcb-b-blue", "check");
    const cancelEdit = btn("Cancel", "wcb-b wcb-b-neutral", "x");
    editorButtons.append(save, cancelEdit);
    editorWrap.append(editorTitle, editor, editorButtons);
    filesView.append(foldersCard, drop, list, editorWrap);

    const settingsView = el("div", "wcb-fm-view wcb-fm-card wcb-fm-page"); settingsView.hidden = true;
    const helpView = el("div", "wcb-fm-view wcb-fm-card wcb-fm-page"); helpView.hidden = true;
    const status = el("div"); status.id = "wcb-fm-status"; status.setAttribute("role", "status");
    main.append(tools, sectionBar, filesView, settingsView, helpView, status);

    const body = el("div", "wcb-fm-body"); body.append(side, main);
    modal.append(head, login, body); overlay.append(modal); document.body.append(overlay);
    applyMode(document.documentElement.dataset.wcbMode || "medium");

    // ---------- Own tooltip (never the browser's) ----------
    const tip = el("div", "wcb-fm-tip"); tip.setAttribute("role", "tooltip"); tip.hidden = true; overlay.append(tip);
    const attachTip = (target, message) => {
      const show = () => { tip.textContent = message; tip.hidden = false; const r = target.getBoundingClientRect(); const t = tip.getBoundingClientRect(); tip.style.left = Math.max(8, Math.min(r.left + r.width / 2 - t.width / 2, innerWidth - t.width - 8)) + "px"; const below = r.bottom + 10; tip.style.top = (below + t.height > innerHeight - 8 ? Math.max(8, r.top - t.height - 10) : below) + "px"; };
      const hide = () => { tip.hidden = true; };
      target.addEventListener("mouseenter", show); target.addEventListener("focus", show); target.addEventListener("mouseleave", hide); target.addEventListener("blur", hide);
    };
    attachTip(safeBadge, safeText); attachTip(persist, safeText);

    // ---------- Confirm dialog for destructive actions ----------
    let confirmOpen = null;
    const askConfirm = (message, okLabel = "Delete") => new Promise((resolve) => {
      const back = el("div", "wcb-fm-confirm-back");
      const box = el("div", "wcb-fm-confirm"); box.setAttribute("role", "alertdialog"); box.setAttribute("aria-modal", "true");
      const msg = el("p", "", message);
      const row = el("div", "wcb-fm-tool-row wcb-fm-confirm-row");
      const no = btn("Cancel", "wcb-b wcb-b-neutral"); const yes = btn(okLabel, "wcb-b wcb-b-red", "trash");
      row.append(no, yes); box.append(msg, row); back.append(box); modal.append(back);
      const done = (v) => { back.remove(); confirmOpen = null; resolve(v); };
      confirmOpen = () => done(false);
      no.addEventListener("click", () => done(false)); yes.addEventListener("click", () => done(true));
      back.addEventListener("click", (e) => { if (e.target === back) done(false); });
      no.focus();
    });

    // ---------- Maximize, drag, resize ----------
    let maximized = false;
    maximize.addEventListener("click", () => {
      maximized = !maximized; modal.classList.toggle("wcb-fm-maximized", maximized);
      maximize.setAttribute("aria-label", maximized ? "Restore File Manager" : "Maximize File Manager");
      maximize.replaceChildren(icon(maximized ? "restore" : "maximize"));
      window.parent.postMessage({ source: "wcb-file-manager", type: "maximize", maximized }, "*");
    });
    let dragX = 0, dragY = 0;
    const applyDrag = () => { modal.style.transform = dragX || dragY ? `translate(${Math.round(dragX)}px, ${Math.round(dragY)}px)` : ""; };
    head.addEventListener("pointerdown", (event) => {
      if (maximized || event.button !== 0 || event.target.closest("button, input, a, select, textarea, .wcb-fm-mode-picker, .wcb-fm-pill")) return;
      event.preventDefault();
      const x0 = event.clientX, y0 = event.clientY, startX = dragX, startY = dragY;
      head.setPointerCapture(event.pointerId); modal.classList.add("wcb-fm-dragging");
      const move = (next) => { dragX = startX + next.clientX - x0; dragY = startY + next.clientY - y0; applyDrag(); };
      const stop = () => { modal.classList.remove("wcb-fm-dragging"); head.removeEventListener("pointermove", move); head.removeEventListener("pointerup", stop); head.removeEventListener("pointercancel", stop); };
      head.addEventListener("pointermove", move); head.addEventListener("pointerup", stop); head.addEventListener("pointercancel", stop);
    });
    const setModalSize = (width, height) => { modal.classList.add("wcb-fm-sized"); modal.style.width = `${Math.round(Math.max(520, Math.min(width, window.innerWidth - 8)))}px`; modal.style.height = `${Math.round(Math.max(360, Math.min(height, window.innerHeight - 8)))}px`; };
    ["left", "right", "top", "bottom"].forEach((sideName) => {
      const grip = el("div", `wcb-fm-grip wcb-fm-grip-${sideName}`); grip.tabIndex = 0; grip.setAttribute("role", "separator"); grip.setAttribute("aria-orientation", sideName === "left" || sideName === "right" ? "vertical" : "horizontal"); grip.setAttribute("aria-label", `Resize ${sideName} edge`);
      const horizontal = sideName === "left" || sideName === "right", direction = sideName === "left" || sideName === "top" ? -1 : 1;
      grip.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        event.preventDefault(); event.stopPropagation();
        const rect = modal.getBoundingClientRect(), x0 = event.clientX, y0 = event.clientY;
        grip.setPointerCapture(event.pointerId); modal.classList.add("wcb-fm-resizing");
        const move = (next) => { const delta = horizontal ? next.clientX - x0 : next.clientY - y0; setModalSize(rect.width + (horizontal ? 2 * direction * delta : 0), rect.height + (horizontal ? 0 : 2 * direction * delta)); };
        const stop = () => { modal.classList.remove("wcb-fm-resizing"); grip.removeEventListener("pointermove", move); grip.removeEventListener("pointerup", stop); grip.removeEventListener("pointercancel", stop); };
        grip.addEventListener("pointermove", move); grip.addEventListener("pointerup", stop); grip.addEventListener("pointercancel", stop);
      });
      grip.addEventListener("keydown", (event) => {
        const step = 20 * (event.shiftKey ? 2 : 1); const change = horizontal ? ((event.key === "ArrowRight" ? step : event.key === "ArrowLeft" ? -step : 0) * (sideName === "left" ? -1 : 1)) : ((event.key === "ArrowDown" ? step : event.key === "ArrowUp" ? -step : 0) * (sideName === "top" ? -1 : 1));
        if (!change) return; event.preventDefault(); const rect = modal.getBoundingClientRect(); setModalSize(rect.width + (horizontal ? 2 * change : 0), rect.height + (horizontal ? 0 : 2 * change));
      });
      modal.append(grip);
    });

    // ---------- State and helpers ----------
    let folder = "", editing = null, section = "stage", entries = [], connected = false, crawlCache = null, crawlToken = 0;
    const setStatus = (value, bad = false) => { status.textContent = value || ""; status.classList.toggle("is-bad", !!bad); };
    const formatSize = (value) => { const n = Number(value); if (value === null || value === undefined || !Number.isFinite(n)) return "Size unknown"; if (n < 1024) return `${n} B`; if (n < 1048576) return `${Math.round(n / 1024)} KB`; return `${(n / 1048576).toFixed(1)} MB`; };
    const fileExtension = (name) => { const m = /\.([a-z0-9]+)$/i.exec(name); return m ? m[1].toUpperCase() : "FILE"; };
    const joinPath = (parent, name) => parent ? `${parent}/${name}` : name;
    const showToast = (message) => { const toast = el("div", "wcb-fm-toast", message); modal.append(toast); window.setTimeout(() => toast.remove(), 3600); };
    const copyText = async (value) => { try { await navigator.clipboard.writeText(value); } catch (error) { const area = el("textarea"); area.value = value; area.style.position = "fixed"; area.style.opacity = "0"; document.body.append(area); area.select(); document.execCommand("copy"); area.remove(); } };
    const preview = el("div", "wcb-fm-preview"); preview.hidden = true;
    const previewImage = el("img"); previewImage.alt = "Image preview"; preview.append(previewImage); modal.append(preview);
    let previewTimer = 0;
    const hidePreview = () => { window.clearTimeout(previewTimer); previewTimer = window.setTimeout(() => { preview.hidden = true; }, 120); };
    const attachPreview = (target, url) => { if (!target) return; target.addEventListener("mouseenter", () => { window.clearTimeout(previewTimer); previewImage.src = url; preview.hidden = false; const rect = target.getBoundingClientRect(); const left = Math.min(window.innerWidth - 300, rect.right + 12); preview.style.left = `${Math.max(12, left)}px`; preview.style.top = `${Math.max(12, Math.min(window.innerHeight - 260, rect.top - 20))}px`; }); target.addEventListener("mouseleave", hidePreview); };
    preview.addEventListener("mouseenter", () => window.clearTimeout(previewTimer)); preview.addEventListener("mouseleave", hidePreview);
    const setThumbSize = (value) => { const v = Math.max(40, Math.min(96, Number(value) || 60)); thumbRange.value = String(v); modal.style.setProperty("--wcb-thumb-size", `${v}px`); thumbValue.textContent = `${v} px`; settingsThumb.value = String(v); settingsThumbValue.textContent = `${v} px`; };
    const op = (extra) => send({ domain: info.domain, folder, ...extra });
    const opAt = (target, extra) => send({ domain: info.domain, folder: target, ...extra });
    const listFolder = (target) => opAt(target, { op: "fm-list" });
    const fileUrl = (parent, name) => `${location.protocol}//${info.domain}/${joinPath(parent, name).split("/").filter(Boolean).map((part) => encodeURIComponent(part)).join("/")}`;
    // Edit opens a file as text, so it is offered only for text files. Images and
    // other binary files would be corrupted by a text save.
    const isTextFile = (name) => /\.(html?|css|m?js|cjs|ts|json|xml|svg|txt|md|csv|log|ya?ml|ini|map|php|py|sh|toml|htaccess)$/i.test(name) || !/\.[a-z0-9]+$/i.test(name);
    const isImage = (name) => /\.(avif|bmp|gif|jpe?g|png|svg|webp|ico)$/i.test(name);
    const fileIconName = (name) => /\.(html?|css|m?js|ts|json|xml|php|py|sh)$/i.test(name) ? "code" : /\.(zip|tar|gz|tgz|rar|7z)$/i.test(name) ? "archive" : /\.(txt|md|csv|log|ya?ml|ini)$/i.test(name) ? "fileText" : "files";

    const setConnected = () => {
      connected = true;
      login.hidden = true; // the header already shows Connected; the bar returns only if connecting fails
      connectionBadge.hidden = false; safeBadge.hidden = false; persist.hidden = false;
      tools.hidden = false; sectionBar.hidden = false;
    };

    // ---------- Search across all folders: walk the stage with the same listing call ----------
    const MAX_FOLDERS = 400, MAX_ITEMS = 5000;
    // Six folder listings run at once; every caller shares one walk, and a busy
    // box shows live progress and elapsed time while it runs.
    let crawlPromise = null, renderSeq = 0;
    const busy = el("div", "wcb-fm-busy"); busy.hidden = true; busy.setAttribute("role", "status");
    const busySpin = el("span", "wcb-fm-spinner"); const busyText = el("span", "wcb-fm-busy-text"); const busyTime = el("span", "wcb-fm-busy-time");
    busy.append(busySpin, busyText, busyTime); filesView.prepend(busy);
    const crawl = () => {
      if (crawlCache) return Promise.resolve(crawlCache);
      if (crawlPromise) return crawlPromise;
      const token = ++crawlToken, started = Date.now();
      const files = [], folders = [], queue = [""];
      let truncated = false, failed = false, active = 0, read = 0, found = 1;
      const tick = () => {
        busyText.textContent = `Searching all folders: ${read} of ${found} read, ${files.length} ${files.length === 1 ? "file" : "files"} found`;
        busyTime.textContent = `${Math.floor((Date.now() - started) / 1000)}s`;
        searchCount.textContent = "Searching…";
      };
      busy.hidden = false; tick(); const timer = window.setInterval(tick, 250);
      const promise = (async () => {
        await new Promise((resolve) => {
          const pump = () => {
            if (token !== crawlToken) { resolve(); return; }
            while (active < 6 && queue.length) {
              if (folders.length >= MAX_FOLDERS || files.length + folders.length >= MAX_ITEMS) { truncated = true; queue.length = 0; break; }
              const parent = queue.shift(); active++;
              listFolder(parent).then((r) => {
                active--; read++;
                if (!r.ok) failed = true;
                else for (const entry of r.entries || []) {
                  if (entry.type === "folder") { folders.push({ ...entry, parent }); queue.push(joinPath(parent, entry.name)); found++; }
                  else files.push({ ...entry, parent });
                }
                pump();
              });
            }
            if (!active && !queue.length) resolve();
          };
          pump();
        });
        if (token !== crawlToken) return null;
        crawlCache = { files, folders, truncated, failed };
        return crawlCache;
      })();
      crawlPromise = promise;
      promise.finally(() => { window.clearInterval(timer); if (crawlPromise === promise) { crawlPromise = null; busy.hidden = true; } });
      return promise;
    };
    const matches = (item, q) => !q || `${item.name} ${fileExtension(item.name)} ${joinPath(item.parent || "", item.name)}`.toLowerCase().includes(q);

    // ---------- Rows ----------
    const syncDeleteButton = () => { removeButton.disabled = !filesView.querySelector(".wcb-fm-check:checked"); };
    const makeFileRow = (entry, parent, showPath) => {
      const row = el("div", "wcb-fm-row");
      const check = el("input", "wcb-fm-check"); check.type = "checkbox"; check.dataset.name = entry.name; check.dataset.folder = parent; check.setAttribute("aria-label", `Select ${entry.name}`); check.addEventListener("change", syncDeleteButton);
      const url = fileUrl(parent, entry.name);
      let visual;
      if (isImage(entry.name)) { visual = el("img", "wcb-fm-thumb"); visual.src = url; visual.alt = ""; visual.loading = "lazy"; visual.referrerPolicy = "no-referrer"; }
      else { visual = el("div", "wcb-fm-type-icon"); visual.append(icon(fileIconName(entry.name))); }
      const metadata = el("div", "wcb-fm-metadata");
      const link = el("a", "wcb-fm-file-link", entry.name); link.href = url; link.target = "_blank"; link.rel = "noopener noreferrer";
      const full = joinPath(parent, entry.name);
      const knownSize = entry.size !== null && entry.size !== undefined ? entry.size : sizeCache.get(full);
      const detail = el("small", "wcb-fm-size", knownSize !== undefined && knownSize !== null ? `${formatSize(knownSize)} · ${fileExtension(entry.name)}` : `Size … · ${fileExtension(entry.name)}`);
      if (knownSize === undefined) { detail.dataset.sizeFor = full; detail.dataset.parent = parent; detail.dataset.name = entry.name; }
      metadata.append(link, detail);
      if (showPath) metadata.append(el("small", "wcb-fm-path-note", "/" + joinPath(parent, entry.name)));
      if (isImage(entry.name)) { attachPreview(visual, url); attachPreview(link, url); }
      const properties = el("div", "wcb-fm-properties"); properties.hidden = true;
      const copyButton = btn("Copy file link", "wcb-b wcb-b-neutral wcb-b-small");
      copyButton.addEventListener("click", async (event) => { event.stopPropagation(); await copyText(url); showToast("Copied to clipboard"); });
      properties.append(el("strong", "", entry.name), el("div", "", `${formatSize(entry.size)} · ${fileExtension(entry.name)} · ${url}`), copyButton);
      let propertyTimer = 0;
      const hideProperties = () => { window.clearTimeout(propertyTimer); propertyTimer = window.setTimeout(() => { properties.hidden = true; }, 140); };
      const showProperties = () => { window.clearTimeout(propertyTimer); properties.hidden = false; };
      metadata.addEventListener("mouseenter", showProperties); metadata.addEventListener("mouseleave", hideProperties); properties.addEventListener("mouseenter", showProperties); properties.addEventListener("mouseleave", hideProperties);
      const actions = el("div", "wcb-fm-action-group");
      const edit = btn("Edit", "wcb-b wcb-b-outline-blue wcb-b-small", "pencil");
      edit.addEventListener("click", async () => {
        if (!isTextFile(entry.name)) return;
        const r = await opAt(parent, { op: "fm-read", name: entry.name }); if (!r.ok) { setStatus(r.error, true); return; }
        editing = { name: entry.name, folder: parent }; editor.value = r.content; editorTitle.textContent = `Editing /${joinPath(parent, entry.name)}`; editorWrap.hidden = false; editor.focus(); setStatus(`Editing ${entry.name}`);
        editorWrap.scrollIntoView({ block: "nearest" });
      });
      const trash = btn("", "wcb-b wcb-b-outline-red wcb-b-square", "trash"); trash.setAttribute("aria-label", `Delete ${entry.name}`);
      trash.addEventListener("click", async () => {
        if (!(await askConfirm(`Delete “${entry.name}”? This cannot be undone.`))) return;
        trash.disabled = true;
        const r = await opAt(parent, { op: "rmfiles", names: [entry.name] });
        if (!r.ok) { trash.disabled = false; setStatus(r.error || `Could not delete ${entry.name}.`, true); return; }
        showToast(`Deleted “${entry.name}”`); await reload();
      });
      if (isTextFile(entry.name)) actions.append(edit);
      actions.append(trash);
      row.append(check, visual, metadata, actions, properties);
      return row;
    };
    const makeFolderRow = (entry, parent, depth, showPath) => {
      const value = joinPath(parent, entry.name);
      const wrap = el("div", "wcb-fm-folder-wrap");
      const row = el("div", "wcb-fm-folder-row"); row.style.setProperty("--depth", depth);
      const toggle = btn("", "wcb-fm-folder-toggle", "chevron"); toggle.setAttribute("aria-label", `Expand ${entry.name}`); toggle.setAttribute("aria-expanded", "false");
      const ic = el("span", "wcb-fm-folder-icon"); ic.append(icon("folder", "wcb-i-fill"));
      const name = btn(entry.name, "wcb-fm-folder-name"); name.setAttribute("aria-label", `Open folder ${entry.name}`);
      const pathNote = showPath ? el("small", "wcb-fm-path-note", "/" + value) : null;
      const trash = btn("", "wcb-b wcb-b-outline-red wcb-b-square wcb-b-small", "trash"); trash.setAttribute("aria-label", `Delete folder ${entry.name}`);
      const children = el("div", "wcb-fm-folder-children"); children.hidden = true;
      name.addEventListener("click", () => openFolder(value));
      toggle.addEventListener("click", async () => {
        if (!children.hidden) { children.hidden = true; toggle.setAttribute("aria-expanded", "false"); toggle.classList.remove("is-open"); return; }
        if (!children.dataset.loaded) {
          const r = await listFolder(value); if (!r.ok) { setStatus(r.error, true); return; }
          const items = (r.entries || []).sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name));
          if (!items.length) children.append(el("div", "wcb-fm-empty-note", "This folder is empty."));
          items.forEach((child) => children.append(child.type === "folder" ? makeFolderRow(child, value, depth + 1, false) : makeFileRow(child, value, false)));
          children.dataset.loaded = "1";
        }
        children.hidden = false; toggle.setAttribute("aria-expanded", "true"); toggle.classList.add("is-open");
      });
      trash.addEventListener("click", async () => {
        if (!(await askConfirm(`Delete the folder “${entry.name}”? This cannot be undone.`))) return;
        trash.disabled = true;
        const r = await opAt(parent, { op: "rmdir", name: entry.name });
        if (!r.ok) { trash.disabled = false; setStatus(r.error || `Could not delete ${entry.name}.`, true); return; }
        showToast(`Deleted folder “${entry.name}”`); await reload();
      });
      const label = el("div", "wcb-fm-folder-label"); label.append(name); if (pathNote) label.append(pathNote);
      row.append(toggle, ic, label, trash);
      wrap.append(row, children);
      return wrap;
    };

    // ---------- Sidebar folder tree (from the stage root) ----------
    const renderTree = async () => {
      tree.replaceChildren();
      const r = await listFolder(""); if (!r.ok) return;
      const folders = (r.entries || []).filter((x) => x.type === "folder").sort((a, b) => a.name.localeCompare(b.name));
      if (!folders.length) { tree.append(el("div", "wcb-fm-empty-note", "No folders yet.")); return; }
      const addNode = (name, value, parentEl, depth) => {
        const line = el("div", "wcb-fm-tree-node"); line.style.setProperty("--depth", depth);
        const toggle = btn("", "wcb-fm-tree-toggle", "chevron"); toggle.setAttribute("aria-label", `Expand ${name}`); toggle.setAttribute("aria-expanded", "false");
        const link = btn(name, "wcb-fm-tree-link"); link.dataset.path = value;
        const children = el("div", "wcb-fm-tree-children"); children.hidden = true;
        link.addEventListener("click", () => openFolder(value));
        toggle.addEventListener("click", async () => {
          if (!children.hidden) { children.hidden = true; toggle.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); return; }
          if (!children.dataset.loaded) {
            const res = await listFolder(value); if (!res.ok) { setStatus(res.error, true); return; }
            (res.entries || []).filter((x) => x.type === "folder").sort((a, b) => a.name.localeCompare(b.name)).forEach((x) => addNode(x.name, joinPath(value, x.name), children, depth + 1));
            children.dataset.loaded = "1";
          }
          children.hidden = false; toggle.classList.add("is-open"); toggle.setAttribute("aria-expanded", "true");
        });
        line.append(toggle, link); parentEl.append(line, children);
      };
      folders.forEach((x) => addNode(x.name, x.name, tree, 0));
      markTree();
    };
    const markTree = () => tree.querySelectorAll(".wcb-fm-tree-link").forEach((l) => l.classList.toggle("is-active", section === "stage" && l.dataset.path === folder));

    // ---------- Rendering ----------
    const renderPath = () => {
      path.replaceChildren();
      if (section !== "stage" || !folder) return;
      let value = "";
      const root = btn("Stage", "wcb-fm-crumb"); root.addEventListener("click", () => openFolder("")); path.append(el("span", "wcb-fm-crumb-sep", "/"));
      path.prepend(root);
      const parts = folder.split("/").filter(Boolean);
      parts.forEach((part, i) => {
        value = joinPath(value, part); const target = value;
        const b = btn(part, "wcb-fm-crumb"); b.addEventListener("click", () => openFolder(target)); path.append(b);
        if (i < parts.length - 1) path.append(el("span", "wcb-fm-crumb-sep", "/"));
      });
    };
    const setNav = () => {
      [navStage, navAll, navSettings, navHelp].forEach((b) => { const on = b.dataset.section === section; b.classList.toggle("is-active", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
      markTree();
    };
    const render = async () => {
      const seq = ++renderSeq;
      setNav();
      const isFiles = section === "stage" || section === "all";
      filesView.hidden = !isFiles || !connected; settingsView.hidden = section !== "settings"; helpView.hidden = section !== "help";
      sectionBar.hidden = !connected; search.hidden = !isFiles;
      titleIcon.replaceChildren(icon({ stage: "layers", all: "files", settings: "settings", help: "help" }[section]));
      title.textContent = { stage: folder ? folder.split("/").pop() : "Stage", all: "All Files", settings: "Settings", help: "Help" }[section];
      renderPath();
      if (!isFiles || !connected) return;
      const q = searchInput.value.trim().toLowerCase();
      clearSearch.hidden = !q;
      const useAll = section === "all" || (q && scope.value === "all");
      drop.hidden = section !== "stage" || !!q;
      let folders = [], files = [];
      if (useAll) {
        if (!crawlCache) { foldersList.replaceChildren(); list.replaceChildren(); foldersCard.hidden = true; }
        const data = await crawl(); if (!data || seq !== renderSeq) return;
        folders = q ? data.folders.filter((f) => matches(f, q)) : [];
        files = data.files.filter((f) => matches(f, q));
        if (data.truncated) setStatus(`Showing the first ${MAX_ITEMS} items. Narrow the search to find more.`, true);
        else if (data.failed) setStatus("Some folders could not be read, so results may be incomplete.", true);
      } else {
        folders = entries.filter((x) => x.type === "folder" && matches({ ...x, parent: folder }, q)).map((x) => ({ ...x, parent: folder }));
        files = entries.filter((x) => x.type === "file" && matches({ ...x, parent: folder }, q)).map((x) => ({ ...x, parent: folder }));
      }
      folders.sort((a, b) => joinPath(a.parent, a.name).localeCompare(joinPath(b.parent, b.name)));
      files.sort((a, b) => joinPath(a.parent, a.name).localeCompare(joinPath(b.parent, b.name)));
      const total = folders.length + files.length;
      searchCount.textContent = q ? `${total} ${total === 1 ? "match" : "matches"}` : (section === "all" ? `${files.length} ${files.length === 1 ? "file" : "files"}` : "");
      foldersList.replaceChildren(); list.replaceChildren();
      foldersCard.hidden = !folders.length;
      folders.forEach((f) => foldersList.append(makeFolderRow(f, f.parent, 0, useAll)));
      files.forEach((f) => list.append(makeFileRow(f, f.parent, useAll)));
      if (!total) list.append(el("div", "wcb-fm-empty", q ? `No files or folders match “${searchInput.value.trim()}”.` : (section === "all" ? "There are no files yet." : "This folder is empty.")));
      syncDeleteButton();
      fillSizes();
    };
    // Sizes come from the instance's own site (HEAD, nothing downloaded), at most
    // 200 per request and 600 rows per screen, cached until the next change.
    const sizeCache = new Map();
    let sizeSeq = 0;
    const fillSizes = async () => {
      const seq = ++sizeSeq;
      const pending = [...filesView.querySelectorAll("small.wcb-fm-size[data-size-for]")].slice(0, 600);
      const groups = new Map();
      pending.forEach((d) => { const p = d.dataset.parent || ""; if (!groups.has(p)) groups.set(p, []); groups.get(p).push(d.dataset.name); });
      for (const [parent, names] of groups) {
        for (let i = 0; i < names.length; i += 200) {
          const part = [...new Set(names.slice(i, i + 200))];
          const r = await opAt(parent, { op: "fm-sizes", names: part });
          if (seq !== sizeSeq) return;
          part.forEach((n) => sizeCache.set(joinPath(parent, n), r.ok && Number.isFinite(r.sizes?.[n]) ? r.sizes[n] : null));
          filesView.querySelectorAll("small.wcb-fm-size[data-size-for]").forEach((d) => {
            if (!sizeCache.has(d.dataset.sizeFor)) return;
            const v = sizeCache.get(d.dataset.sizeFor);
            d.textContent = `${v === null ? "Size unknown" : formatSize(v)} · ${fileExtension(d.dataset.name)}`;
            delete d.dataset.sizeFor;
          });
        }
      }
    };
    const load = async () => {
      const r = await op({ op: "fm-list" });
      if (!r.ok) { setStatus(r.error, true); return false; }
      entries = r.entries || []; setConnected(); await render(); return true;
    };
    const reload = async () => { sizeCache.clear(); crawlCache = null; crawlToken++; crawlPromise = null; busy.hidden = true; await load(); renderTree(); };
    const openFolder = async (value) => { folder = value; section = "stage"; closeNav(); await load(); };
    const showSection = async (name) => { section = name; closeNav(); await render(); };

    // ---------- Settings and Help pages ----------
    const settingsThumb = el("input"); settingsThumb.type = "range"; settingsThumb.min = "40"; settingsThumb.max = "96"; settingsThumb.step = "4"; settingsThumb.setAttribute("aria-label", "Thumbnail size");
    const settingsThumbValue = el("output", "", "56 px");
    const settingsScope = el("select", "wcb-fm-scope"); settingsScope.setAttribute("aria-label", "Default search scope");
    [["here", "This folder"], ["all", "All files"]].forEach(([v, t]) => { const o = el("option", "", t); o.value = v; settingsScope.append(o); });
    const settingsModes = el("div", "wcb-fm-mode-picker wcb-fm-mode-picker-wide");
    [["dark", "moon"], ["medium", "sun"], ["light", "sun"]].forEach(([mode, ic]) => { const b = btn(mode[0].toUpperCase() + mode.slice(1), "wcb-fm-mode-button", ic); b.dataset.mode = mode; b.addEventListener("click", () => { applyMode(mode); prefs.set("mode", mode); }); settingsModes.append(b); });
    const settingRow = (label, note, control) => { const r = el("div", "wcb-fm-setting"); const t = el("div"); t.append(el("strong", "", label), el("small", "", note)); r.append(t, control); return r; };
    const thumbBox = el("div", "wcb-fm-thumb-control"); thumbBox.append(settingsThumb, settingsThumbValue);
    settingsView.append(
      el("h4", "", "Display"),
      settingRow("Theme", "Dark, Medium or Light. Remembered on this computer.", settingsModes),
      settingRow("Thumbnail size", "Size of image previews in the file list.", thumbBox),
      el("h4", "", "Search"),
      settingRow("Default search scope", "Where the search box looks first. You can change it next to the box at any time.", settingsScope),
    );
    const helpItems = [
      ["Add files", "Click Choose files, Choose folder or Choose archive, or drop files on the dashed area. Each file is checked after sending, so you know it arrived whole."],
      ["Folders", "Click a folder name to open it. Click the arrow to look inside without leaving the current folder. The sidebar lists every top-level folder."],
      ["Search", "Type in the search box to filter instantly. Choose All files to search every folder; results show each item's path."],
      ["Edit and delete", "Edit opens a text file here; Save writes it back. Delete always asks first and cannot be undone."],
      ["Where files are kept", safeText],
    ];
    helpView.append(el("h4", "", "How the File Manager works"));
    const helpList = el("ol", "wcb-fm-help");
    helpItems.forEach(([t, d]) => { const li = el("li"); li.append(el("strong", "", t), el("span", "", d)); helpList.append(li); });
    helpView.append(helpList);
    settingsThumb.addEventListener("input", () => setThumbSize(settingsThumb.value));
    thumbRange.addEventListener("input", () => setThumbSize(thumbRange.value));
    setThumbSize(60);
    const setScope = (v) => { const val = v === "all" ? "all" : "here"; scope.value = val; settingsScope.value = val; };
    setScope(prefs.get("scope")); if (prefs.get("thumb")) setThumbSize(prefs.get("thumb"));
    settingsScope.addEventListener("change", () => { setScope(settingsScope.value); prefs.set("scope", settingsScope.value); });
    scope.addEventListener("change", () => { setScope(scope.value); render(); });
    const saveThumb = () => prefs.set("thumb", Number(thumbRange.value));
    thumbRange.addEventListener("change", saveThumb); settingsThumb.addEventListener("change", saveThumb);

    // ---------- Navigation ----------
    const closeNav = () => { modal.classList.remove("wcb-fm-nav-open"); menuButton.setAttribute("aria-expanded", "false"); };
    menuButton.addEventListener("click", () => { const open = !modal.classList.contains("wcb-fm-nav-open"); modal.classList.toggle("wcb-fm-nav-open", open); menuButton.setAttribute("aria-expanded", String(open)); });
    navStage.addEventListener("click", () => openFolder(""));
    navAll.addEventListener("click", () => showSection("all"));
    navSettings.addEventListener("click", () => showSection("settings"));
    navHelp.addEventListener("click", () => showSection("help"));
    navFolders.addEventListener("click", async () => {
      const open = tree.hidden; tree.hidden = !open; navFolders.setAttribute("aria-expanded", String(open)); navFolders.classList.toggle("is-open", open);
      if (open && !tree.childElementCount) await renderTree();
    });
    let searchTimer = 0;
    searchInput.addEventListener("input", () => { window.clearTimeout(searchTimer); searchTimer = window.setTimeout(render, scope.value === "all" || section === "all" ? 120 : 0); });
    clearSearch.addEventListener("click", () => { searchInput.value = ""; render(); searchInput.focus(); });

    // ---------- Uploads (unchanged logic: 2 MB chunks, SHA-256 check) ----------
    const digest = async (blob) => { const hash = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer()); return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join(""); };
    const base64 = (blob) => new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(",")[1] || ""); reader.onerror = () => reject(reader.error || new Error("Could not read the file.")); reader.readAsDataURL(blob); });
    const folderCache = new Set();
    const ensureFolder = async (target) => {
      const parts = target.split("/").filter(Boolean);
      let current = folder;
      for (const part of parts.slice(folder ? folder.split("/").filter(Boolean).length : 0)) {
        const next = current ? `${current}/${part}` : part;
        if (!folderCache.has(next)) {
          const existing = await opAt(current, { op: "fm-list" });
          if (!existing.ok) throw new Error(existing.error || `Could not inspect ${current || "the stage"}.`);
          if (!(existing.entries || []).some((entry) => entry.type === "folder" && entry.name === part)) {
            const made = await opAt(current, { op: "mkdir", name: part });
            if (!made.ok) throw new Error(made.error || `Could not create folder ${next}.`);
          }
          folderCache.add(next);
        }
        current = next;
      }
    };
    // Sending window: always centered over the File Manager while files are sent.
    // Large green striped meter, real progress from bytes sent, file count, elapsed time.
    const sendBack = el("div", "wcb-fm-send-back"); sendBack.hidden = true;
    const sendBox = el("div", "wcb-fm-send"); sendBox.setAttribute("role", "status"); sendBox.setAttribute("aria-live", "polite");
    const sendTitle = el("strong", "wcb-fm-send-title", "Sending files");
    const sendName = el("div", "wcb-fm-send-name");
    const sendTrack = el("div", "wcb-fm-send-track"); sendTrack.setAttribute("role", "progressbar"); sendTrack.setAttribute("aria-valuemin", "0"); sendTrack.setAttribute("aria-valuemax", "100");
    const sendFill = el("div", "wcb-fm-send-fill"); sendTrack.append(sendFill);
    const sendNums = el("div", "wcb-fm-send-nums"); const sendPct = el("span", "wcb-fm-send-pct", "0%"); const sendCount = el("span"); const sendTime = el("span");
    sendNums.append(sendPct, sendCount, sendTime);
    const sendStep = el("div", "wcb-fm-send-step");
    sendBox.append(sendTitle, sendName, sendTrack, sendNums, sendStep); sendBack.append(sendBox); modal.append(sendBack);
    const beginSend = (files) => {
      const totalBytes = files.reduce((n, f) => n + (f.size || 0), 0), count = files.length, started = Date.now();
      let doneBytes = 0, index = 0;
      const paint = () => {
        const pct = totalBytes ? Math.min(100, Math.floor((doneBytes / totalBytes) * 100)) : Math.floor((index / Math.max(1, count)) * 100);
        sendFill.style.width = pct + "%"; sendPct.textContent = pct + "%"; sendTrack.setAttribute("aria-valuenow", String(pct));
        sendCount.textContent = `File ${Math.min(index + 1, count)} of ${count}`;
        sendTime.textContent = `${Math.floor((Date.now() - started) / 1000)}s`;
      };
      sendBack.hidden = false; paint(); const timer = window.setInterval(paint, 250);
      return {
        file: (i, name) => { index = i; sendName.textContent = name; sendStep.textContent = "Sending…"; paint(); },
        add: (bytes) => { doneBytes += bytes; paint(); },
        step: (t) => { sendStep.textContent = t; },
        end: () => { window.clearInterval(timer); index = count; doneBytes = totalBytes; paint(); window.setTimeout(() => { sendBack.hidden = true; }, 400); },
      };
    };
    const uploadOne = async (file, targetFolder, name = file.name, job = null) => {
      if (file.size > 50 * 1024 * 1024) throw new Error(`${name} is larger than 50 MB.`);
      const total = Math.max(1, Math.ceil(file.size / (2 * 1024 * 1024)));
      for (let i = 0; i < total; i++) { setStatus(`Sending ${name}: chunk ${i + 1} of ${total}`); const chunk = file.slice(i * 2 * 1024 * 1024, (i + 1) * 2 * 1024 * 1024); const r = await opAt(targetFolder, { op: "upload", name, chunkNo: i + 1, totalChunks: total, data: await base64(chunk) }); if (!r.ok) throw new Error(r.error || "Sending failed."); if (job) job.add(chunk.size); }
      if (job) job.step("Checking the file arrived whole…");
      const local = await digest(file); const remote = await opAt(targetFolder, { op: "fm-sum", name });
      if (!remote.ok || remote.sha256 !== local) throw new Error("The file arrived, but checksum verification did not match.");
    };
    const uploadFiles = async (files, targetFolder = folder) => {
      if (!files.length) return;
      const job = beginSend(files);
      try {
        for (const [i, file] of files.entries()) {
          job.file(i, file.name);
          try { await uploadOne(file, targetFolder, file.name, job); setStatus(`${file.name} added and verified.`); }
          catch (error) { setStatus(error.message || String(error), true); break; }
        }
      } finally { job.end(); }
      await reload();
    };
    const uploadFolderFiles = async (files) => {
      if (!files.length) return;
      const job = beginSend(files);
      try {
        for (const [i, file] of files.entries()) {
          const relative = String(file.webkitRelativePath || file.name).replace(/\\/g, "/");
          const pieces = relative.split("/").filter(Boolean);
          const name = pieces.pop();
          if (!name || pieces.some((part) => !part || part === "." || part === ".." || /[\u0000-\u001f\\]/.test(part))) throw new Error(`Unsafe folder path: ${relative}`);
          const target = folder ? `${folder}/${pieces.join("/")}` : pieces.join("/");
          job.file(i, relative); job.step("Preparing the folder…");
          await ensureFolder(target);
          job.step("Sending…");
          await uploadOne(file, target, name, job);
          setStatus(`${relative} added and verified.`);
        }
      } catch (error) { setStatus(error.message || String(error), true); }
      finally { job.end(); }
      await reload();
    };
    const removeSelected = async () => {
      const checked = [...filesView.querySelectorAll(".wcb-fm-check:checked")];
      if (!checked.length) { setStatus("Select one or more files first.", true); return; }
      if (!(await askConfirm(`Delete ${checked.length} selected ${checked.length === 1 ? "file" : "files"}? This cannot be undone.`))) return;
      const groups = new Map();
      checked.forEach((c) => { const f = c.dataset.folder || ""; if (!groups.has(f)) groups.set(f, new Set()); groups.get(f).add(c.dataset.name); });
      for (const [parent, names] of groups) { const r = await opAt(parent, { op: "rmfiles", names: [...names] }); if (!r.ok) { setStatus(r.error, true); await reload(); return; } }
      setStatus("Selected files deleted."); await reload();
    };
    removeButton.addEventListener("click", removeSelected);
    pick.addEventListener("click", () => picker.click()); picker.addEventListener("change", () => { uploadFiles([...picker.files]); picker.value = ""; });
    pickFolder.addEventListener("click", () => folderPicker.click()); folderPicker.addEventListener("change", () => { uploadFolderFiles([...folderPicker.files]); folderPicker.value = ""; });
    pickArchive.addEventListener("click", () => archivePicker.click()); archivePicker.addEventListener("change", () => { uploadFiles([...archivePicker.files]); archivePicker.value = ""; });
    drop.addEventListener("click", () => picker.click());
    drop.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); picker.click(); } });
    drop.addEventListener("dragover", (event) => { event.preventDefault(); drop.classList.add("wcb-fm-drop-active"); }); drop.addEventListener("dragleave", () => drop.classList.remove("wcb-fm-drop-active")); drop.addEventListener("drop", (event) => { event.preventDefault(); drop.classList.remove("wcb-fm-drop-active"); uploadFiles([...event.dataTransfer.files]); });
    const connectNow = async () => {
      if (connected) return;
      loginNote.textContent = "Connecting to this instance…"; connect.disabled = true; connect.replaceChildren(el("span", "wcb-b-label", "Connecting…"));
      const ok = await load();
      if (!ok) { loginNote.textContent = "Could not connect to this instance."; connect.disabled = false; connect.replaceChildren(el("span", "wcb-b-label", "Try again")); return; }
      renderTree();
    };
    connect.addEventListener("click", connectNow);
    refresh.addEventListener("click", reload);
    newFolder.addEventListener("click", async () => { if (!folderName.value.trim()) return; const r = await op({ op: "mkdir", name: folderName.value.trim() }); if (!r.ok) { setStatus(r.error, true); return; } folderName.value = ""; setStatus("Folder created."); await reload(); });
    folderName.addEventListener("keydown", (event) => { if (event.key === "Enter") newFolder.click(); });
    save.addEventListener("click", async () => { if (!editing) return; const r = await opAt(editing.folder, { op: "fm-save", name: editing.name, content: editor.value }); setStatus(r.ok ? "Saved." : r.error, !r.ok); if (r.ok) { editorWrap.hidden = true; editing = null; await reload(); } });
    cancelEdit.addEventListener("click", () => { editorWrap.hidden = true; editing = null; setStatus(""); });
    const closeManager = () => { overlay.remove(); window.parent.postMessage({ source: "wcb-file-manager", type: "close" }, "*"); };
    close.addEventListener("click", closeManager);
    document.addEventListener("keydown", function onKey(e) {
      if (e.key !== "Escape") return;
      if (confirmOpen) { e.preventDefault(); confirmOpen(); return; }
      closeManager(); document.removeEventListener("keydown", onKey, true);
    }, true);
    setNav(); connect.focus(); window.setTimeout(connectNow, 0);
  }
  openManager({ domain: location.host, label: location.hostname });
})();
