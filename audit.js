/* Static accessibility, responsive and resource audit for NEXUS AI v1.2.0 */
const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'../styles.css'),'utf8');
const app=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
let passed=0;function test(name,fn){try{fn();passed++;console.log('PASS',name);}catch(e){console.error('FAIL',name,e.message);process.exitCode=1;}}
test('IDs HTML são únicos',()=>{const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(ids.length,new Set(ids).size,'IDs repetidos detectados');});
test('Campos visíveis possuem label associado',()=>{const fields=[...html.matchAll(/<(input|textarea|select)\b([^>]*)>/g)].filter(x=>!(/\btype="hidden"/.test(x[2])||/\bhidden\b/.test(x[2])));for(const [,tag,attrs] of fields){const id=attrs.match(/\bid="([^"]+)"/);assert.ok(id,`${tag} sem id`);assert.ok(new RegExp(`<label[^>]*for="${id[1]}"`).test(html),`${id[1]} sem label`);}});
test('Navegação principal tem nome acessível',()=>assert.match(html,/<nav[^>]+aria-label="Navegação principal"/));
test('Conteúdo principal tem região nomeada e link de salto',()=>{assert.match(html,/<main[^>]+aria-label="Conteúdo principal"/);assert.match(html,/href="#mainContent"/);});
test('Telas inativas são ocultadas de tecnologias assistivas',()=>{assert.equal((html.match(/<section class="view"[^>]*aria-hidden="true"/g)||[]).length,5);assert.match(app,/setAttribute\("aria-hidden",String\(v!==target\)\)/);});
test('Resultado e telemetria anunciam atualizações',()=>{assert.match(html,/id="calcResult" role="status" aria-live="polite"/);assert.match(html,/role="progressbar"[^>]+aria-valuenow/);});
test('Foco de teclado é visível',()=>assert.match(css,/:focus-visible\s*\{/));
test('Layout contempla breakpoints para tablet e celular',()=>{assert.match(css,/@media\s*\(max-width:\s*850px\)/);assert.match(css,/@media\s*\(max-width:\s*650px\)/);});
test('Alvos de toque e tamanho de fonte adequados a iOS',()=>{assert.match(css,/button,[^{}]*\{[^}]*min-height:44px/);assert.match(css,/\.text-input\s*\{[^}]*font-size:16px/);});
test('Redução de movimento é respeitada',()=>assert.match(css,/@media\s*\(prefers-reduced-motion:\s*reduce\)/));
test('Overflow horizontal é prevenido em telas pequenas',()=>assert.match(css,/overflow-x:hidden/));
test('Console mantém atualização incremental e limite de DOM',()=>{assert.match(app,/CONSOLE_DOM_LIMIT=100/);assert.match(app,/appendConsoleEntry\(item\)/);});
test('Histórico visual da calculadora tem limite de 50 itens',()=>assert.match(app,/childElementCount>50/));
test('Simulação é encerrada ao sair da página',()=>assert.match(app,/addEventListener\(\"pagehide\",\(\)=>window\.NexusSimulator\.stop\(false\)/));
test('Exportação de relatório tem status acessível',()=>{assert.match(html,/id="exportDiagnosticReport"/);assert.match(html,/id="diagnosticExportStatus" aria-live="polite"/);});
console.log(`\n${passed} verificações estáticas aprovadas.`);
