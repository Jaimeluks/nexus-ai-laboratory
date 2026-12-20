/* NEXUS Storage Core v0.7.0 — validated local storage boundary */
(() => {
  "use strict";
  const PREFIX = "nexus_v2_";
  const KEY_PATTERN = /^[a-z][a-z0-9_]{0,39}$/i;
  function validKey(key) {
    return typeof key === "string" && KEY_PATTERN.test(key) &&
      !["__proto__", "prototype", "constructor"].includes(key.toLowerCase());
  }
  function available() {
    try {
      const k = PREFIX + "probe";
      localStorage.setItem(k, "1");
      localStorage.removeItem(k);
      return true;
    } catch { return false; }
  }
  function read(key, fallback = null) {
    if (!validKey(key)) return fallback;
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch { return fallback; }
  }
  function write(key, value) {
    if (!validKey(key)) return { ok: false, error: "InvalidKey" };
    try {
      const serialized = JSON.stringify(value);
      if (typeof serialized !== "string") return { ok: false, error: "InvalidValue" };
      if (serialized.length > 2_000_000) return { ok: false, error: "ValueTooLarge" };
      localStorage.setItem(PREFIX + key, serialized);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error?.name || "StorageError" };
    }
  }
  function remove(key) {
    if (!validKey(key)) return false;
    try { localStorage.removeItem(PREFIX + key); return true; }
    catch { return false; }
  }
  window.NexusStorage = Object.freeze({ available, read, write, remove, validKey });
})();