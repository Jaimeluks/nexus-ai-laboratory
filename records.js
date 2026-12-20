/* NEXUS local records */
(() => {
  "use strict"; const KEY="records",storage=()=>window.NexusStorage;
  const read=()=>{
    let value=storage().read(KEY,null);
    // Migra registros criados pela versão 0.1.0 sem apagar a chave antiga.
    if(value===null){
      try{
        const legacy=JSON.parse(localStorage.getItem("nexus_records")||"[]");
        if(Array.isArray(legacy)){
          value=legacy.filter(x=>x&&typeof x.title==="string"&&typeof x.body==="string").map(x=>({
            id:globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`,
            title:x.title,body:x.body,
            createdAt:x.date&&!Number.isNaN(Date.parse(x.date))?new Date(x.date).toISOString():new Date().toISOString()
          }));
          storage().write(KEY,value);
        }
      }catch{value=[];}
    }
    return Array.isArray(value)?value.filter(x=>x&&typeof x.id==="string"&&typeof x.title==="string"&&typeof x.body==="string"):[];
  };
  function add(title,body){const t=String(title).trim(),b=String(body).trim();if(!t||!b)throw Error("Preencha título e conteúdo.");if(t.length>90)throw Error("O título deve ter até 90 caracteres.");if(b.length>5000)throw Error("O conteúdo deve ter até 5.000 caracteres.");const record={id:globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`,title:t,body:b,createdAt:new Date().toISOString()};const result=storage().write(KEY,[record,...read()].slice(0,200));if(!result.ok)throw Error("Não foi possível salvar. Verifique o espaço disponível no navegador.");return record;}
  function remove(id){return storage().write(KEY,read().filter(x=>x.id!==id)).ok;}
  function importMany(input){
    if(!Array.isArray(input))throw Error("O arquivo não contém uma lista de registros.");
    if(input.length>200)throw Error("O arquivo excede o limite de 200 registros.");
    const normalized=input.map((item,index)=>{
      if(!item||typeof item!=="object"||typeof item.title!=="string"||typeof item.body!=="string")throw Error(`Registro ${index+1} possui formato inválido.`);
      const title=item.title.trim(),body=item.body.trim();
      if(!title||!body||title.length>90||body.length>5000)throw Error(`Registro ${index+1} possui campos vazios ou acima do limite.`);
      const date=item.createdAt||item.date||new Date().toISOString();
      if(Number.isNaN(Date.parse(date)))throw Error(`Data inválida no registro ${index+1}.`);
      const id = typeof item.id === "string" && item.id.trim() ? item.id.trim() : (globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`);
      if (id.length > 128 || /[\u0000-\u001f]/.test(id)) throw Error(`Identificador inválido no registro ${index+1}.`);
      return {id,title,body,createdAt:new Date(date).toISOString()};
    });
    const existing=read(),seen=new Set(existing.map(x=>x.id)),fresh=normalized.filter(x=>{if(seen.has(x.id))return false;seen.add(x.id);return true;});
    const merged=[...fresh,...existing].slice(0,200),saved=storage().write(KEY,merged);
    if(!saved.ok)throw Error("Não foi possível importar. Verifique o espaço disponível no navegador.");
    return {imported:Math.min(fresh.length,Math.max(0,200-existing.length)),duplicates:normalized.length-fresh.length};
  }
  window.NexusRecords=Object.freeze({all:read,add,remove,importMany,clear:()=>storage().remove(KEY)});
})();
