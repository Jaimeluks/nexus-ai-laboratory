/* NEXUS Core Diagnostics v0.3.0 */
(() => {
  "use strict";
  const required = ["NexusStorage", "NexusLogger", "NexusCalculator", "NexusSimulator", "NexusRecords", "NexusTests", "NexusService", "NexusErrorMonitor", "NexusTaskManager", "NexusDiagnosticReport"];
  function inspect() {
    const modules = required.map(name => ({ name, ok: Boolean(window[name]) }));
    const missing = modules.filter(item => !item.ok);
    return { ok: missing.length === 0, modules, missing: missing.map(item => item.name), timestamp: new Date().toISOString() };
  }
  window.NexusDiagnostics = Object.freeze({ inspect });
})();
