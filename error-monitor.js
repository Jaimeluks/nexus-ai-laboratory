/* NEXUS Error Monitor v0.5.0 */
(() => {
  "use strict";
  const LIMIT=50, entries=[], listeners=new Set();let installed=false;
  function notify(){const snapshot=entries.slice();listeners.forEach(fn=>{try{fn(snapshot);}catch(error){console.error(error);}});}
  function capture(error,source="runtime"){
    const message=error instanceof Error?error.message:String(error??"Falha sem mensagem");
    const item={id:`${Date.now()}-${entries.length}`,time:new Date().toLocaleTimeString("pt-BR"),source,message:message.slice(0,500)};
    entries.unshift(item);if(entries.length>LIMIT)entries.length=LIMIT;
    window.NexusLogger?.error(`[${source}] ${item.message}`);notify();return item;
  }
  function install(){
    if(installed)return false;installed=true;
    window.addEventListener("error",event=>capture(event.error||event.message||"Erro JavaScript","javascript"));
    window.addEventListener("unhandledrejection",event=>capture(event.reason,"promise"));
    return true;
  }
  window.NexusErrorMonitor=Object.freeze({install,capture,all:()=>entries.slice(),clear(){entries.length=0;notify();},subscribe(fn){if(typeof fn!=="function")return()=>{};listeners.add(fn);return()=>listeners.delete(fn);},isInstalled:()=>installed,limits:Object.freeze({history:LIMIT,messageLength:500})});
})();
