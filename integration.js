/* NEXUS AI v1.2.0 — integration checks (Node.js, no dependencies) */
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const store = new Map();
const activeIntervals = new Map(); let nextInterval = 1;
const context = {
  console, Date, Math, JSON, Promise, Set, Map, Error, Object, Array, String, Number,
  crypto: require('node:crypto').webcrypto,
  localStorage: {
    setItem(k,v){store.set(k,String(v));}, getItem(k){return store.has(k)?store.get(k):null;},
    removeItem(k){store.delete(k);}
  },
  addEventListener(){},
  setInterval(fn,ms){const id=nextInterval++;activeIntervals.set(id,{fn,ms});return id;},
  clearInterval(id){activeIntervals.delete(id);},
};
context.window = context;
context.globalThis = context;
vm.createContext(context);
const files = [
  'src/core/storage.js','src/core/backup.js','src/core/logger.js','src/core/error-monitor.js',
  'src/core/diagnostics.js','src/core/service-client.js','src/modules/calculator.js',
  'src/modules/simulator.js','src/modules/records.js','src/modules/test-runner.js','src/modules/task-manager.js','src/core/diagnostic-report.js'
];
for (const file of files) vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
let passed=0;
function test(name,fn){try{fn();passed++;console.log('PASS',name);}catch(e){console.error('FAIL',name,e);process.exitCode=1;}}
async function asyncTest(name,fn){try{await fn();passed++;console.log('PASS',name);}catch(e){console.error('FAIL',name,e);process.exitCode=1;}}
test('Diagnóstico reconhece todos os módulos',()=>assert.equal(context.NexusDiagnostics.inspect().ok,true));
test('Calculadora integrada com expressão e precedência',()=>assert.equal(context.NexusCalculator.evaluate('(8+4)*3'),36));
test('Armazenamento grava, lê e remove dados',()=>{assert.equal(context.NexusStorage.write('integration_probe',{n:7}).ok,true);assert.equal(context.NexusStorage.read('integration_probe').n,7);assert.equal(context.NexusStorage.remove('integration_probe'),true);});
test('Registro é persistido e recuperado pelo módulo',()=>{const r=context.NexusRecords.add('Integração','Conteúdo de teste');assert.equal(context.NexusRecords.all()[0].id,r.id);});
test('Backup exportado é validado e preserva registros',()=>{const pack=context.NexusBackup.create(context.NexusRecords.all());const checked=context.NexusBackup.validate(pack);assert.equal(checked.count,1);assert.equal(checked.records[0].title,'Integração');});
test('Importação mescla sem duplicar IDs',()=>{const current=context.NexusRecords.all()[0];const result=context.NexusRecords.importMany([current,{title:'Novo',body:'Segundo'}]);assert.equal(result.duplicates,1);assert.equal(context.NexusRecords.all().length,2);});
test('Serviço permanece local e sem conexão remota',()=>{const s=context.NexusService.status();assert.equal(s.mode,'local');assert.equal(s.connected,false);});
test('Monitor de erros instala os ouvintes de sessão',()=>{assert.equal(context.NexusErrorMonitor.install(),true);assert.equal(context.NexusErrorMonitor.isInstalled(),true);});
test('Logger limita histórico e tamanho das mensagens',()=>{for(let i=0;i<120;i++)context.NexusLogger.info('x'.repeat(700));assert.equal(context.NexusLogger.all().length,100);assert.equal(context.NexusLogger.all()[0].message.length,500);});
test('Monitor de erros limita histórico e tamanho das mensagens',()=>{for(let i=0;i<60;i++)context.NexusErrorMonitor.capture('e'.repeat(700));assert.equal(context.NexusErrorMonitor.all().length,50);assert.equal(context.NexusErrorMonitor.all()[0].message.length,500);});
test('Simulador libera timer ao interromper',()=>{assert.equal(context.NexusSimulator.start({load:70,duration:5},{}),true);assert.equal(context.NexusSimulator.isRunning(),true);assert.equal(context.NexusSimulator.remaining(),5);assert.equal(activeIntervals.size,1);assert.equal(context.NexusSimulator.stop(false),true);assert.equal(context.NexusSimulator.isRunning(),false);assert.equal(activeIntervals.size,0);});
test('Simulador rejeita configuração ausente',()=>assert.throws(()=>context.NexusSimulator.start(null,{})));
test('Simulador conclui e limpa timer automaticamente',()=>{let completed=false;assert.equal(context.NexusSimulator.start({load:40,duration:1},{onStop:result=>{completed=result.completed;}}),true);const timer=[...activeIntervals.values()][0];timer.fn();assert.equal(completed,true);assert.equal(context.NexusSimulator.isRunning(),false);assert.equal(activeIntervals.size,0);});
test('Relatório técnico agrega estados sem exportar dados privados',()=>{const report=context.NexusDiagnosticReport.create();const raw=JSON.stringify(report);assert.equal(report.appVersion,'1.3.0');assert.equal(report.privacy.includesRecordContent,false);assert.equal(report.storage.recordCount,2);assert.equal(raw.includes('Conteúdo de teste'),false);assert.equal(raw.includes('Integração'),false);assert.equal(raw.includes('x'.repeat(50)),false);assert.equal(Object.hasOwn(report,'records'),false);});
test('Suite interna do navegador continua aprovada',()=>{const report=context.NexusTests.run();assert.equal(report.failed,0,JSON.stringify(report.results.filter(x=>!x.passed)));});
(async()=>{
 await asyncTest('Fila executa tarefas sequencialmente e conclui',async()=>{const order=[];const ids=[];ids.push(context.NexusTaskManager.enqueue('Primeira',async()=>{await Promise.resolve();order.push(1);}));ids.push(context.NexusTaskManager.enqueue('Segunda',()=>order.push(2)));await new Promise(r=>setTimeout(r,30));assert.deepEqual(order,[1,2]);assert.equal(ids.every(id=>context.NexusTaskManager.all().find(x=>x.id===id)?.status==='completed'),true);});
 await asyncTest('Fila cancela item que ainda está aguardando',async()=>{let release;const blocker=new Promise(r=>release=r);context.NexusTaskManager.enqueue('Bloqueio',()=>blocker);await Promise.resolve();const id=context.NexusTaskManager.enqueue('Cancelável',()=>{throw Error('não deveria executar');});assert.equal(context.NexusTaskManager.cancel(id),true);release();await new Promise(r=>setTimeout(r,30));assert.equal(context.NexusTaskManager.all().find(x=>x.id===id).status,'cancelled');});
 console.log(`\n${passed} testes de integração aprovados.`);
})();
