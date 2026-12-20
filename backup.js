/* NEXUS Backup Guard v0.7.0 */
(() => {
  "use strict";
  const APP = "NEXUS AI — Laboratory";
  const MAX_RECORDS = 200;
  const MAX_FILE_BYTES = 1024 * 1024;
  function validate(payload) {
    let records, legacy = false;
    if (Array.isArray(payload)) {
      records = payload;
      legacy = true;
    } else {
      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        throw Error("Estrutura de backup inválida.");
      }
      if (payload.app !== APP) throw Error("Este arquivo não foi identificado como backup do NEXUS.");
      if (![1, 2].includes(payload.formatVersion)) throw Error("Versão de backup não suportada.");
      records = payload.records;
    }
    if (!Array.isArray(records)) throw Error("A lista de registros não foi encontrada.");
    if (records.length > MAX_RECORDS) throw Error("O backup excede o limite de 200 registros.");
    let totalChars = 0;
    const ids = new Set();
    const clean = records.map((item, index) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) throw Error(`Registro ${index+1} possui formato inválido.`);
      if (typeof item.title !== "string" || typeof item.body !== "string") throw Error(`Registro ${index+1} possui campos inválidos.`);
      const title = item.title.trim(), body = item.body.trim();
      if (!title || !body || title.length > 90 || body.length > 5000) throw Error(`Registro ${index+1} possui campos vazios ou acima do limite.`);
      const id = typeof item.id === "string" ? item.id.trim() : "";
      if (id.length > 128 || /[\u0000-\u001f]/.test(id)) throw Error(`Identificador inválido no registro ${index+1}.`);
      const date = item.createdAt || item.date;
      if (date !== undefined && (typeof date !== "string" || !Number.isFinite(Date.parse(date)))) throw Error(`Data inválida no registro ${index+1}.`);
      totalChars += title.length + body.length;
      if (totalChars > 500_000) throw Error("O conteúdo total do backup excede o limite permitido.");
      if (id) ids.add(id);
      return { id: id || null, title, body, createdAt: date ? new Date(date).toISOString() : null };
    });
    return { records: clean, count: clean.length, legacy, duplicateIds: clean.length - ids.size };
  }
  function create(records) {
    if (!Array.isArray(records) || records.length > MAX_RECORDS) throw Error("Não foi possível criar o backup: limite de registros excedido.");
    return { app: APP, formatVersion: 2, exportedAt: new Date().toISOString(), records };
  }
  window.NexusBackup = Object.freeze({ validate, create, maxFileBytes: MAX_FILE_BYTES });
})();