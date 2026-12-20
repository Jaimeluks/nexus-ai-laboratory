/* NEXUS Diagnostic Report v1.3.0 — privacy-preserving local export */
(() => {
  "use strict";
  const VERSION = "1.3.0";
  function countBy(items, key) {
    return items.reduce((result, item) => {
      const value = String(item?.[key] || "unknown");
      result[value] = (result[value] || 0) + 1;
      return result;
    }, {});
  }
  function create() {
    const health = window.NexusDiagnostics.inspect();
    const tests = window.NexusTests.run();
    const errors = window.NexusErrorMonitor.all();
    const events = window.NexusLogger.all();
    const tasks = window.NexusTaskManager.all();
    const records = window.NexusRecords.all();
    return {
      app: "NEXUS AI — Laboratory",
      appVersion: VERSION,
      reportSchemaVersion: 1,
      generatedAt: new Date().toISOString(),
      mode: "local",
      privacy: {
        includesRecordContent: false,
        includesEventMessages: false,
        includesTaskLabels: false,
        description: "Relatório técnico agregado; não contém títulos ou conteúdos dos registros, mensagens de eventos ou nomes de tarefas."
      },
      health: {
        ok: health.ok,
        modules: health.modules,
        missing: health.missing
      },
      tests: {
        total: tests.total,
        passed: tests.passed,
        failed: tests.failed,
        results: tests.results.map(item => ({ name: item.name, passed: item.passed }))
      },
      storage: {
        available: window.NexusStorage.available(),
        recordCount: records.length
      },
      errors: {
        count: errors.length,
        bySource: countBy(errors, "source")
      },
      events: {
        count: events.length,
        byLevel: countBy(events, "level")
      },
      tasks: {
        count: tasks.length,
        byStatus: countBy(tasks, "status")
      },
      service: window.NexusService.status()
    };
  }
  window.NexusDiagnosticReport = Object.freeze({ create, version: VERSION });
})();
