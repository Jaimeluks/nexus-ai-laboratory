/* NEXUS Service Boundary v1.0.0 — local adapter only. */
(() => {
  "use strict";
  const contract = Object.freeze({
    version: "1.0.0",
    specification: "api/openapi.yaml",
    plannedEndpoints: Object.freeze([
      "GET /api/v1/health",
      "GET /api/v1/records",
      "POST /api/v1/records",
      "DELETE /api/v1/records/{recordId}"
    ]),
    implemented: false
  });
  const state = Object.freeze({ mode: "local", connected: false, endpointConfigured: false });
  function status() {
    return { ...state, message: "Nenhuma API remota está conectada nesta versão." };
  }
  function describeContract() {
    return { ...contract, plannedEndpoints: [...contract.plannedEndpoints] };
  }
  // Ponto único de integração para futuros serviços. Não realiza chamadas de rede.
  window.NexusService = Object.freeze({ status, describeContract });
})();