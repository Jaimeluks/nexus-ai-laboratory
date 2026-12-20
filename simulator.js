/* NEXUS demo simulator: valores estimados, sem leitura de hardware. */
(() => {
  "use strict"; let timer=null,remaining=0,callbacks={};
  function start(options,handlers={}){if(timer)return false;if(!options||typeof options!=="object")throw Error("Configuração de simulação inválida.");if(!handlers||typeof handlers!=="object")handlers={};const load=Math.min(100,Math.max(1,Number(options.load)||1));const duration=Math.min(60,Math.max(1,Number(options.duration)||10));remaining=duration;callbacks=handlers;callbacks.onTick?.(remaining);callbacks.onStart?.({load,duration,estimatedIndex:load*10});timer=setInterval(()=>{remaining=Math.max(0,remaining-1);callbacks.onTick?.(remaining);if(remaining===0)stop(true);},1000);return true;}
  function stop(completed=false){if(!timer)return false;clearInterval(timer);timer=null;callbacks.onStop?.({completed});callbacks={};return true;}
  window.NexusSimulator=Object.freeze({start,stop,isRunning:()=>Boolean(timer),remaining:()=>remaining,limits:Object.freeze({maxDurationSeconds:60})});
})();
