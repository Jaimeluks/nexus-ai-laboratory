/* NEXUS Event Logger */
(() => {
  "use strict";
  const LIMIT=100; let entries=[]; const listeners=new Set();
  function emit(message,level="info") {
    const item={id:globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`,time:new Date().toLocaleTimeString("pt-BR"),message:String(message).slice(0,500),level};
    entries.unshift(item); entries=entries.slice(0,LIMIT);
    listeners.forEach(fn=>{try{fn(item,entries.slice());}catch(error){console.error(error);}}); return item;
  }
  window.NexusLogger=Object.freeze({info:m=>emit(m,"info"),success:m=>emit(m,"success"),warn:m=>emit(m,"warn"),error:m=>emit(m,"error"),all:()=>entries.slice(),limits:Object.freeze({history:LIMIT,messageLength:500}),subscribe(fn){if(typeof fn!=="function")return()=>{};listeners.add(fn);return()=>listeners.delete(fn);}});
})();
