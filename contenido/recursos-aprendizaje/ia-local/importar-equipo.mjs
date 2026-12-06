// Analiza únicamente el JSON del diagnóstico, sin ejecutar código ni persistir datos.
export function parseDiagnostic(raw) {
 if(typeof raw!=="string"||raw.length>16000)throw Error("El resultado debe ser JSON de hasta 16.000 caracteres.");
 let x;try{x=JSON.parse(raw.trim().replace(/^\uFEFF/,""));}catch{throw Error("Copia únicamente el bloque JSON completo, desde { hasta }.");}
 if(!x||Array.isArray(x)||typeof x!=="object"||x.schema!=="cuaderno-hardware-1")throw Error("Utiliza el comando de diagnóstico de este apunte.");
 const allowed=["schema","os","cpu","ramGiB","freeRamGiB","gpuNames","diskGB"];
 if(Object.keys(x).some(k=>!allowed.includes(k)))throw Error("El diagnóstico contiene campos no previstos. No pegues información personal ni informes completos del sistema.");
 if(!["win","linux","mac"].includes(x.os))throw Error("Sistema operativo no reconocido.");
 const str=v=>typeof v==="string"&&v.length<=500&&!/[\u0000-\u001f\u007f]/.test(v);
 if(!str(x.cpu)||!Array.isArray(x.gpuNames)||x.gpuNames.length>16||!x.gpuNames.every(str))throw Error("El formato de CPU o GPU no es válido.");
 const number=(v,min,max)=>v===null?null:typeof v==="number"&&Number.isFinite(v)&&v>=min&&v<=max?v:undefined;
 const ram=number(x.ramGiB,1,2048),free=number(x.freeRamGiB,0,2048),disk=number(x.diskGB,0,1000000);
 if([ram,free,disk].includes(undefined)||(ram!==null&&free!==null&&free>ram))throw Error("Los datos de memoria o disco no son válidos.");
 return {os:x.os,cpu:x.cpu.trim(),ram,free,disk,gpuNames:x.gpuNames.map(v=>v.trim()).filter(Boolean)};
}
