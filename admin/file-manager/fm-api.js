// File Manager connection to this Web C Builder's own admin API.
// Runs inside admin/file-manager/index.html, which the admin page shows in
// an iframe on the File Manager tab. It uses the login typed on the admin
// page (same origin), so nothing is stored here. Every path is checked
// again on the server by safe-path.js.
(() => {
  "use strict";
  const MAX_EDIT = 2000000;
  const MAX_CHUNK = 2 * 1024 * 1024; // same chunk size as the classic uploader

  const cleanFolder = (value) => {
    const s = String(value ?? "");
    if (!s) return "";
    if (s.length > 300 || s.startsWith("/") || /[\\\u0000-\u001f]/.test(s)) return null;
    return s.split("/").every((part) => part && part !== "." && part !== "..") ? s : null;
  };
  const cleanName = (value) => {
    const s = String(value ?? "");
    return s && s.length <= 200 && !/[\\/\u0000-\u001f]/.test(s) && s !== "." && s !== ".." ? s : null;
  };
  const join = (folder, name) => folder ? folder + "/" + name : name;
  const fromBase64 = (value) => {
    const raw = atob(String(value || ""));
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return bytes;
  };
  const authHeader = () => {
    try {
      const doc = window.parent.document;
      const user = doc.getElementById("username")?.value || "";
      const pass = doc.getElementById("password")?.value || "";
      return pass ? "Basic " + btoa(user + ":" + pass) : null;
    } catch (e) { return null; }
  };
  const NO_LOGIN = { ok: false, error: "Log in on the Login tab first, then press Refresh.", nologin: true };

  async function admin(method, path, body) {
    const auth = authHeader();
    if (!auth) return { status: 401, json: null };
    const headers = { Authorization: auth };
    if (body) headers["Content-Type"] = "application/json";
    const r = await fetch("/admin" + path, { method, headers, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
    let json = null;
    try { json = await r.json(); } catch (e) { /* not JSON */ }
    return { status: r.status, json };
  }

  async function call(m) {
    const folder = cleanFolder(m.folder);
    const name = cleanName(m.name);
    if (folder === null || (!["fm-list", "rmfiles", "rmdir", "fm-sizes"].includes(m.op) && !name)) return { ok: false, error: "The file path is not valid." };
    if (!authHeader()) return NO_LOGIN;
    const denied = (r) => r.status === 401 ? NO_LOGIN : null;

    if (m.op === "fm-list") {
      const r = await admin("GET", "/list-files?folder=" + encodeURIComponent(folder));
      if (denied(r)) return denied(r);
      if (r.status !== 200 || !Array.isArray(r.json)) return { ok: false, error: "Could not list this folder." };
      return { ok: true, entries: r.json.filter((x) => x && (x.type === "file" || x.type === "folder") && cleanName(x.name)).slice(0, 1000).map((x) => ({ name: x.name, type: x.type, size: Number.isFinite(x.size) ? x.size : null })) };
    }
    if (m.op === "fm-sum") {
      const r = await admin("GET", "/checksum?path=" + encodeURIComponent(join(folder, name)));
      if (denied(r)) return denied(r);
      const sum = r.json && typeof r.json.checksum === "string" && /^[0-9a-f]{64}$/i.test(r.json.checksum) ? r.json.checksum.toLowerCase() : "";
      return sum ? { ok: true, sha256: sum } : { ok: false, error: "Web C Builder did not return a checksum." };
    }
    if (m.op === "fm-read") {
      const r = await admin("GET", "/file?path=" + encodeURIComponent(join(folder, name)));
      if (denied(r)) return denied(r);
      if (r.status !== 200 || !r.json || typeof r.json.content !== "string") return { ok: false, error: "Could not read this file." };
      if (r.json.content.length > MAX_EDIT) return { ok: false, error: "This file is too large to edit here." };
      return { ok: true, content: r.json.content };
    }
    if (m.op === "fm-save") {
      if (typeof m.content !== "string" || m.content.length > MAX_EDIT) return { ok: false, error: "The editor limit is 2 MB." };
      const body = { path: join(folder, name), content: m.content };
      const newName = m.newName ? cleanName(m.newName) : null;
      if (newName && newName !== name) body.newPath = join(folder, newName);
      const r = await admin("POST", "/file", body);
      return denied(r) || (r.status === 200 ? { ok: true } : { ok: false, error: "Web C Builder did not save the file." });
    }
    if (m.op === "mkdir") {
      const r = await admin("POST", "/create-folder", { base: folder, folder: name });
      return denied(r) || (r.status === 200 ? { ok: true } : { ok: false, error: "Folder was not created." });
    }
    if (m.op === "rmfiles") {
      const names = Array.isArray(m.names) ? m.names.map(cleanName) : [];
      if (!names.length || names.length > 100 || names.some((x) => !x)) return { ok: false, error: "The selected file list is not valid." };
      const r = await admin("POST", "/delete-files", { files: names.map((x) => join(folder, x)) });
      return denied(r) || (r.status === 200 ? { ok: true } : { ok: false, error: "Files were not deleted." });
    }
    if (m.op === "rmdir") {
      if (!name) return { ok: false, error: "The folder name is not valid." };
      const r = await admin("POST", "/delete-folder", { folder: join(folder, name) });
      return denied(r) || (r.status === 200 ? { ok: true } : { ok: false, error: "Folder was not deleted." });
    }
    if (m.op === "upload") {
      const no = Number(m.chunkNo), total = Number(m.totalChunks);
      if (!Number.isInteger(no) || !Number.isInteger(total) || total < 1 || total > 500 || no < 1 || no > total || typeof m.data !== "string") return { ok: false, error: "The upload chunk is not valid." };
      const bytes = fromBase64(m.data);
      if (bytes.length > MAX_CHUNK) return { ok: false, error: "The upload chunk is too large." };
      const form = new FormData();
      form.append("files", new Blob([bytes]));
      form.append("filename", name);
      form.append("chunkNo", String(no));
      form.append("totalChunks", String(total));
      const r = await fetch("/admin/upload", { method: "POST", cache: "no-store", headers: { Authorization: authHeader(), "x-upload-folder": encodeURIComponent(folder) }, body: form });
      if (r.status === 401) return NO_LOGIN;
      return r.status === 200 ? { ok: true } : { ok: false, error: "Sending refused (" + r.status + ")." };
    }
    if (m.op === "fm-sizes") {
      // Fallback for servers without sizes in list-files: ask the public site
      // for each file's Content-Length (HEAD, nothing downloaded).
      const names = Array.isArray(m.names) ? m.names.map(cleanName) : [];
      if (!names.length || names.length > 200 || names.some((x) => !x)) return { ok: false, error: "The file list is not valid." };
      const sizes = {};
      const one = async (n) => {
        const url = "/" + join(folder, n).split("/").map(encodeURIComponent).join("/");
        try {
          const r = await fetch(url, { method: "HEAD", cache: "no-store" });
          const h = r.headers.get("content-length");
          sizes[n] = r.ok && h !== null && /^\d+$/.test(h) ? Number(h) : null;
        } catch (e) { sizes[n] = null; }
      };
      const queue = names.slice();
      await Promise.all(Array.from({ length: Math.min(6, queue.length) }, async () => { while (queue.length) await one(queue.shift()); }));
      return { ok: true, sizes };
    }
    return { ok: false, error: "Unknown file-manager operation." };
  }

  window.WcbFileApi = {
    call: (m) => call(m).catch((e) => ({ ok: false, error: String(e && e.message || e) })),
  };
  // Display settings live in this browser's local storage.
  window.WcbFilePrefs = {
    get: (key) => { try { return JSON.parse(localStorage.getItem("wcbFm." + key)); } catch (e) { return null; } },
    set: (key, value) => { try { localStorage.setItem("wcbFm." + key, JSON.stringify(value)); } catch (e) { /* storage off */ } },
  };
})();
