/* NEXUS in-browser test runner v0.3.0 */
(() => {
  "use strict";
  function run() {
    const results = [];
    const test = (name, fn) => { try { fn(); results.push({ name, passed: true }); } catch (error) { results.push({ name, passed: false, message: error?.message || "Falha desconhecida" }); } };
    const assert = (condition, message) => { if (!condition) throw new Error(message || "Asserção não satisfeita."); };
    test("Módulos essenciais carregados", () => assert(window.NexusDiagnostics.inspect().ok, "Há módulos essenciais ausentes."));
    test("Calculadora: operações e precedência", () => { assert(NexusCalculator.evaluate("2+3*4") === 14); assert(NexusCalculator.evaluate("(10-4)/2") === 3); });
    test("Calculadora: bloqueio de divisão por zero", () => { let blocked = false; try { NexusCalculator.evaluate("5/0"); } catch { blocked = true; } assert(blocked); });
    test("Armazenamento: gravação e leitura temporária", () => { const key = "diagnostic_probe"; const value = { ok: true, version: 3 }; const saved = NexusStorage.write(key, value); assert(saved.ok, "Não foi possível gravar no armazenamento."); const read = NexusStorage.read(key); NexusStorage.remove(key); assert(read?.ok === true && read?.version === 3, "Leitura diferente do valor gravado."); });
    test("Registros: interface e validação", () => { assert(typeof NexusRecords.all === "function" && typeof NexusRecords.add === "function" && typeof NexusRecords.remove === "function"); let rejected = false; try { NexusRecords.add("", ""); } catch { rejected = true; } assert(rejected, "A validação de campos vazios não foi aplicada."); });
    test("Simulador: interface de controle", () => { assert(typeof NexusSimulator.start === "function" && typeof NexusSimulator.stop === "function" && typeof NexusSimulator.isRunning === "function"); });
    test("Logger: interface de eventos", () => { assert(typeof NexusLogger.info === "function" && Array.isArray(NexusLogger.all())); });
    test("Serviços: modo local sem conexão remota", () => { const status=NexusService.status(); assert(status.mode==="local" && status.connected===false && status.endpointConfigured===false); });
    test("Registros: importação rejeita dados inválidos", () => { let rejected=false; try { NexusRecords.importMany([{title:"",body:""}]); } catch { rejected=true; } assert(rejected); });
    test("Monitor de erros: interface e instalação", () => { assert(typeof NexusErrorMonitor.capture === "function" && typeof NexusErrorMonitor.all === "function" && typeof NexusErrorMonitor.clear === "function"); assert(NexusErrorMonitor.isInstalled()); });
    test("Armazenamento: bloqueia chaves inválidas", () => { assert(NexusStorage.write("__proto__", {bad:true}).ok === false); assert(NexusStorage.read("../records", "fallback") === "fallback"); });
    test("Backup: envelope oficial e versão", () => { const pack=NexusBackup.create([]); assert(pack.app==="NEXUS AI — Laboratory" && pack.formatVersion===2); assert(NexusBackup.validate(pack).count===0); });
    test("Backup: rejeita origem desconhecida", () => { let rejected=false; try { NexusBackup.validate({app:"Outro app",formatVersion:2,records:[]}); } catch { rejected=true; } assert(rejected); });
    test("Backup: rejeita excesso de conteúdo", () => { let rejected=false; try { NexusBackup.validate({app:"NEXUS AI — Laboratory",formatVersion:2,records:[{title:"x",body:"y".repeat(5001)}]}); } catch { rejected=true; } assert(rejected); });
    test("Backup: mantém compatibilidade com lista antiga", () => { const result=NexusBackup.validate([{title:"Antigo",body:"Registro"}]); assert(result.legacy && result.count===1); });
    test("Gerenciador: interface e limites", () => { assert(typeof NexusTaskManager.enqueue==="function" && typeof NexusTaskManager.cancel==="function" && NexusTaskManager.limits.pending===20); });
    test("Gerenciador: rejeita tarefa sem função", () => { let rejected=false; try { NexusTaskManager.enqueue("Tarefa inválida", null); } catch { rejected=true; } assert(rejected); });
    test("Gerenciador: cancela tarefa pendente", () => { NexusTaskManager.enqueue("Tarefa anterior", () => true); const id=NexusTaskManager.enqueue("Teste cancelável", () => true); assert(NexusTaskManager.cancel(id)); assert(NexusTaskManager.all().some(item=>item.id===id && item.status==="cancelled")); });
    test("API: contrato documentado sem conexão remota", () => { const contract=NexusService.describeContract(); const status=NexusService.status(); assert(contract.implemented===false && contract.plannedEndpoints.length>=3); assert(status.mode==="local" && status.connected===false); });
    return { results, passed: results.filter(x => x.passed).length, failed: results.filter(x => !x.passed).length, total: results.length, timestamp: new Date().toISOString() };
  }
  window.NexusTests = Object.freeze({ run });
})();
