/* NEXUS AI · Application Controller v1.3.0 */
(() => {
  "use strict"; const $=id=>document.getElementById(id),logger=window.NexusLogger;let operationCount=0;
  function showView(name){const target=$("view-"+name);if(!target)return;document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));document.querySelectorAll(".nav-item").forEach(b=>{const active=b.dataset.view===name;b.classList.toggle("active",active);if(active)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});target.classList.add("active");document.querySelectorAll(".view").forEach(v=>v.setAttribute("aria-hidden",String(v!==target)));const nav=document.querySelector(`[data-view="${name}"]`);$("crumb").textContent=nav?nav.textContent.trim():"Visão geral";$("sidebar").classList.remove("open");$("menuBtn").setAttribute("aria-expanded","false");window.scrollTo({top:0,behavior:document.body.classList.contains("reduce-motion")?"auto":"smooth"});$("mainContent").focus({preventScroll:true});}
  document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
  document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.go)));
  $("menuBtn").addEventListener("click",()=>{const open=$("sidebar").classList.toggle("open");$("menuBtn").setAttribute("aria-expanded",String(open));});
  const CONSOLE_DOM_LIMIT=100;
  function appendConsoleEntry(item){const p=document.createElement("p");p.className=item.level;p.textContent=`[${item.time}] ${item.message}`;$("consoleOutput").append(p);while($("consoleOutput").childElementCount>CONSOLE_DOM_LIMIT){$("consoleOutput").firstElementChild.remove();}}
  function renderConsole(item){if(item){appendConsoleEntry(item);return;}$("consoleOutput").replaceChildren();logger.all().slice().reverse().forEach(appendConsoleEntry);}
  logger.subscribe(renderConsole);
  window.NexusErrorMonitor.install();
  const errorOutput=$("errorOutput");
  function renderErrors(items=window.NexusErrorMonitor.all()){
    $("errorSummary").textContent=items.length?`${items.length} falha(s) registrada(s) nesta sessão.`:"Nenhuma falha registrada nesta sessão.";
    errorOutput.replaceChildren();
    if(!items.length){const empty=document.createElement("p");empty.className="history-empty";empty.textContent="Nenhuma falha registrada nesta sessão.";errorOutput.append(empty);return;}
    items.forEach(item=>{const row=document.createElement("div"),head=document.createElement("div"),source=document.createElement("b"),time=document.createElement("small"),message=document.createElement("p");row.className="error-row";head.className="error-row-head";source.textContent=item.source.toUpperCase();time.textContent=item.time;message.textContent=item.message;head.append(source,time);row.append(head,message);errorOutput.append(row);});
  }
  window.NexusErrorMonitor.subscribe(renderErrors);
  $("clearErrors").addEventListener("click",()=>{window.NexusErrorMonitor.clear();logger.info("Histórico de falhas limpo.");});
  renderErrors();
  function calculate(){try{const expression=$("expression").value,result=window.NexusCalculator.evaluate(expression),formatted=result.toLocaleString("pt-BR",{maximumFractionDigits:10});$("calcResult").textContent=formatted;const row=document.createElement("div"),left=document.createElement("span"),right=document.createElement("b");row.className="history-row";left.textContent=expression;right.textContent=formatted;row.append(left,right);if($("calcHistory").classList.contains("history-empty")){$("calcHistory").className="";$("calcHistory").replaceChildren();}$("calcHistory").prepend(row);while($("calcHistory").childElementCount>50){$("calcHistory").lastElementChild.remove();}operationCount++;$("operationCount").textContent=String(operationCount).padStart(3,"0");logger.success(`Cálculo executado: ${expression} = ${result}`);}catch(error){$("calcResult").textContent=error.message;logger.warn("Falha no cálculo: "+error.message);}}
  $("calculateBtn").addEventListener("click",calculate);$("expression").addEventListener("keydown",e=>{if(e.key==="Enter")calculate();});
  $("clearHistory").addEventListener("click",()=>{$("calcHistory").className="history-empty";$("calcHistory").textContent="Nenhuma operação nesta sessão.";$("calcResult").textContent="Aguardando entrada...";logger.info("Histórico de cálculos limpo.");});
  const loadRange=$("loadRange"),durationRange=$("durationRange");
  function updatePreview(){const load=Number(loadRange.value);$("simProgress").setAttribute("aria-valuenow",String(load));$("loadValue").textContent=load+"%";$("simLoad").innerHTML=`${load}<span>%</span>`;$("meterFill").style.width=load+"%";$("simIndex").textContent=load*10+" pts";$("durationValue").textContent=durationRange.value+" s";}
  loadRange.addEventListener("input",updatePreview);durationRange.addEventListener("input",updatePreview);
  $("runSimulation").addEventListener("click",()=>{const ok=window.NexusSimulator.start({load:loadRange.value,duration:durationRange.value},{onStart:data=>{$("simState").textContent="EXECUTANDO";$("runSimulation").disabled=true;$("stopSimulation").disabled=false;$("simIndex").textContent=data.estimatedIndex+" pts";logger.info(`Simulação demonstrativa iniciada com carga de ${data.load}%.`);},onTick:s=>{$("simTime").textContent=s+" s";},onStop:({completed})=>{$("simState").textContent=completed?"CONCLUÍDA":"INTERROMPIDA";$("runSimulation").disabled=false;$("stopSimulation").disabled=true;logger[completed?"success":"warn"](completed?"Simulação concluída.":"Simulação interrompida.");}});if(!ok)logger.warn("Já existe uma simulação em execução.");});
  $("stopSimulation").addEventListener("click",()=>window.NexusSimulator.stop(false));updatePreview();
  function renderRecords(){const records=window.NexusRecords.all(),list=$("recordsList");$("recordCount").textContent=String(records.length).padStart(3,"0");list.replaceChildren();if(!records.length){list.className="history-empty";list.textContent="Nenhum registro salvo.";return;}list.className="";records.forEach(record=>{const article=document.createElement("article"),title=document.createElement("strong"),date=document.createElement("small"),body=document.createElement("p"),remove=document.createElement("button");article.className="record-row";title.textContent=record.title;date.textContent=new Date(record.createdAt).toLocaleString("pt-BR");body.textContent=record.body;remove.textContent="Excluir registro";remove.addEventListener("click",()=>{if(window.NexusRecords.remove(record.id)){renderRecords();logger.info("Registro excluído.");}else logger.error("Não foi possível excluir o registro.");});article.append(title,date,body,remove);list.append(article);});}
  $("saveRecord").addEventListener("click",()=>{try{window.NexusRecords.add($("recordTitle").value,$("recordBody").value);$("recordTitle").value="";$("recordBody").value="";renderRecords();logger.success("Novo registro salvo no armazenamento local.");}catch(error){logger.warn(error.message);}});
  $("clearRecords").addEventListener("click",()=>{if(!window.confirm("Apagar todos os registros deste navegador?"))return;window.NexusRecords.clear();renderRecords();logger.warn("Todos os registros locais foram apagados.");});
  // Exportação e importação validadas de registros locais
  $("exportRecords").addEventListener("click",()=>{
    const payload=window.NexusBackup.create(window.NexusRecords.all());
    const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),link=document.createElement("a");
    link.href=url;link.download=`nexus-registros-${new Date().toISOString().slice(0,10)}.json`;document.body.append(link);link.click();link.remove();URL.revokeObjectURL(url);
    $("dataTransferStatus").textContent=`Exportação preparada: ${payload.records.length} registro(s).`;logger.success("Registros exportados para JSON.");
  });
  $("importRecords").addEventListener("click",()=>$("importFile").click());
  $("importFile").addEventListener("change",async event=>{
    const file=event.target.files?.[0];if(!file)return;
    try{
      if(file.size>window.NexusBackup.maxFileBytes)throw Error("O arquivo ultrapassa o limite de 1 MB.");
      const parsed=JSON.parse(await file.text());
      const checked=window.NexusBackup.validate(parsed);
      if(!window.confirm(`Backup validado: ${checked.count} registro(s)${checked.legacy?" (formato antigo)":""}. Deseja adicionar os dados sem apagar os atuais?`))return;
      const result=window.NexusRecords.importMany(checked.records);renderRecords();
      $("dataTransferStatus").textContent=`Importados: ${result.imported}. Duplicados ignorados: ${result.duplicates}.`;
      logger.success(`Importação concluída: ${result.imported} registro(s) adicionado(s).`);
    }catch(error){$("dataTransferStatus").textContent="Importação cancelada: "+error.message;logger.warn("Falha na importação: "+error.message);}
    finally{event.target.value="";}
  });
  // Diagnóstico e testes automáticos
  const diagnosticsButton=$("runDiagnostics"), diagnosticResults=$("diagnosticResults");
  function runDiagnostics(){
    const health=window.NexusDiagnostics.inspect(), report=window.NexusTests.run();
    $("healthStatus").textContent=health.ok&&report.failed===0?"SAUDÁVEL":"ATENÇÃO";
    $("healthSummary").textContent=`${report.passed}/${report.total} testes aprovados · ${health.modules.filter(x=>x.ok).length}/${health.modules.length} módulos carregados.`;
    diagnosticResults.replaceChildren();
    report.results.forEach(item=>{const row=document.createElement("div"),name=document.createElement("span"),status=document.createElement("b");row.className="diagnostic-row";name.textContent=item.name;status.textContent=item.passed?"APROVADO":"FALHOU";status.className=item.passed?"diagnostic-pass":"diagnostic-fail";row.append(name,status);if(item.message){const detail=document.createElement("small");detail.textContent=item.message;row.append(detail);}diagnosticResults.append(row);});
    logger[report.failed?"warn":"success"](`Diagnóstico concluído: ${report.passed}/${report.total} testes aprovados.`);
    if(!health.ok)logger.error("Módulos ausentes: "+health.missing.join(", "));
  }
  diagnosticsButton.addEventListener("click",runDiagnostics);
  $("exportDiagnosticReport").addEventListener("click",()=>{
    try {
      const report=window.NexusDiagnosticReport.create();
      const blob=new Blob([JSON.stringify(report,null,2)],{type:"application/json"});
      const url=URL.createObjectURL(blob),link=document.createElement("a");
      link.href=url;link.download=`nexus-diagnostico-${new Date().toISOString().slice(0,10)}.json`;
      document.body.append(link);link.click();link.remove();URL.revokeObjectURL(url);
      $("diagnosticExportStatus").textContent=`Relatório exportado: ${report.tests.passed}/${report.tests.total} testes aprovados. Conteúdo privado das notas não incluído.`;
      logger.success("Relatório técnico local exportado.");
    } catch(error) {
      $("diagnosticExportStatus").textContent="Não foi possível gerar o relatório: "+error.message;
      logger.warn("Falha ao exportar relatório técnico: "+error.message);
    }
  });

  // Fila de tarefas locais — execução sequencial e limitada.
  const taskOutput = $("taskOutput");
  function renderTasks(items = window.NexusTaskManager.all()) {
    $("taskSummary").textContent = items.length
      ? `${items.filter(x=>x.status==="queued").length} aguardando · ${items.filter(x=>x.status==="running").length} executando · ${items.filter(x=>x.status==="completed").length} concluídas · ${items.filter(x=>x.status==="failed").length} falharam.`
      : "Nenhuma tarefa executada nesta sessão.";
    taskOutput.replaceChildren();
    if (!items.length) {
      const empty=document.createElement("p"); empty.className="history-empty"; empty.textContent="A fila está vazia."; taskOutput.append(empty); return;
    }
    items.forEach(item=>{
      const row=document.createElement("div"),meta=document.createElement("div"),name=document.createElement("b"),state=document.createElement("span");
      row.className="task-row"; meta.className="task-row-meta"; name.textContent=item.label; state.className="task-state "+item.status; state.textContent=({queued:"AGUARDANDO",running:"EXECUTANDO",completed:"CONCLUÍDA",failed:"FALHOU",cancelled:"CANCELADA"})[item.status]||item.status.toUpperCase();
      meta.append(name,state); row.append(meta);
      if(item.error){const detail=document.createElement("small");detail.textContent=item.error;row.append(detail);}
      if(item.status==="queued"){const cancel=document.createElement("button");cancel.className="text-btn";cancel.textContent="Cancelar";cancel.addEventListener("click",()=>window.NexusTaskManager.cancel(item.id));row.append(cancel);}
      taskOutput.append(row);
    });
  }
  window.NexusTaskManager.subscribe(renderTasks);
  $("runTaskChecks").addEventListener("click",()=>{
    try {
      window.NexusTaskManager.enqueue("Verificar integridade dos módulos",()=>{
        const report=window.NexusDiagnostics.inspect();
        if(!report.ok) throw Error("Módulos ausentes: "+report.missing.join(", "));
        return report;
      });
      window.NexusTaskManager.enqueue("Verificar armazenamento local",()=>{
        if(!window.NexusStorage.available()) throw Error("Armazenamento local indisponível.");
        return true;
      });
      logger.info("Duas verificações foram adicionadas à fila local.");
    } catch(error) { logger.warn("Não foi possível adicionar tarefas: "+error.message); }
  });
  $("clearFinishedTasks").addEventListener("click",()=>window.NexusTaskManager.clearFinished());
  renderTasks();

  $("simProgress").setAttribute("aria-valuenow",String(Number($("loadRange").value)));

  // Preferências locais da interface
  const SETTINGS_KEY="interface_settings";
  const defaults={compact:false,reduceMotion:false};
  function readSettings(){const saved=window.NexusStorage.read(SETTINGS_KEY,{});return {...defaults,...(saved&&typeof saved==="object"?saved:{})};}
  function applySettings(settings){document.body.classList.toggle("compact-mode",Boolean(settings.compact));document.body.classList.toggle("reduce-motion",Boolean(settings.reduceMotion));$("compactMode").checked=Boolean(settings.compact);$("reduceMotion").checked=Boolean(settings.reduceMotion);}
  function saveSettings(){const settings={compact:$("compactMode").checked,reduceMotion:$("reduceMotion").checked};const result=window.NexusStorage.write(SETTINGS_KEY,settings);$("settingsStatus").textContent=result.ok?"Preferências salvas neste navegador.":"Não foi possível salvar as preferências.";applySettings(settings);}
  applySettings(readSettings());
  $("compactMode").addEventListener("change",saveSettings);$("reduceMotion").addEventListener("change",saveSettings);
  $("resetSettings").addEventListener("click",()=>{window.NexusStorage.remove(SETTINGS_KEY);applySettings(defaults);$("settingsStatus").textContent="Preferências restauradas.";logger.info("Configurações locais restauradas.");});

  renderRecords();window.addEventListener("pagehide",()=>window.NexusSimulator.stop(false),{once:true});logger.success("NEXUS CORE v1.3.0 inicializado.");logger.info("Módulos carregados: armazenamento validado, proteção de backups, gerenciador de tarefas, logger, monitor de erros, serviços locais, diagnóstico, testes, cálculo, simulação e registros.");logger.info(window.NexusStorage.available()?"Armazenamento local disponível neste navegador.":"Armazenamento local indisponível; registros podem não persistir.");logger.info("Modo local ativo. Contrato de API documentado; nenhum servidor externo ou IA está conectado.");runDiagnostics();
})();
