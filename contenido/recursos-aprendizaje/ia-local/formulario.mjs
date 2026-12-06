import {recommend} from "./recomendador.mjs";
import {cpuProfile,profileLines} from "./cpu-perfil.mjs";
import {detectDevice} from "./detectar-equipo.mjs";
import {parseDiagnostic} from "./importar-equipo.mjs";
import {commands} from "./comandos-equipo.mjs";
const dataURL = name => new URL(name, import.meta.url); 
export async function mount(root) {
const $=id=>root.querySelector("#"+id), num=id=>$(id).value===""?null:Number($(id).value), fmt=n=>n.toFixed(2), el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
let catalog, hardware;
function toggle(){const g=$("gpu").value;$("dedicated").hidden=g!=="dedicated";$("accel").hidden=!["dedicated","apple"].includes(g);$("vram").required=g==="dedicated";$("confirmed").checked=false;}
$("gpu").addEventListener("change",toggle);toggle();
let detectionVersion=0;
const showCommand=()=>{$("diagCommand").textContent=commands[$("diagOS").value];$("diagCopyStatus").textContent="";};
$("diagOS").addEventListener("change",showCommand);showCommand();
$("copyDiag").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("diagCommand").textContent);$("diagCopyStatus").textContent="Comando copiado.";}catch{$("diagCopyStatus").textContent="Selecciona y copia el comando manualmente.";}});
$("importDiag").addEventListener("click",()=>{
 const status=$("diagStatus"),review=$("diagReview");
 try{
  const x=parseDiagnostic($("diagRaw").value);
  detectionVersion++;$("detectPC").disabled=false;$("detectedPC").replaceChildren();$("detectedPC").hidden=true;
  $("os").value=x.os;$("cpu").value=x.cpu;$("ram").value=x.ram??"";$("freeRam").value=x.free??"";$("disk").value=x.disk??"";
  $("gpu").value="none";$("gpuName").value="";$("vram").value="";$("freeVram").value="";toggle();
  $("cpu").dispatchEvent(new Event("input"));$("gpuName").dispatchEvent(new Event("input"));
  $("output").replaceChildren();$("output").hidden=true;
  review.replaceChildren(el("strong","Datos importados: verifica antes de calcular"));
  review.append(el("p","Adaptadores informados: "+(x.gpuNames.join(" · ")||"No disponibles")+". Selecciona el tipo de GPU y confirma VRAM manualmente."));
  if(x.os==="mac")review.append(el("p","Si tu Mac utiliza Apple Silicon, selecciona memoria unificada."));
  review.hidden=false;$("diagRaw").value="";status.textContent="Importado. El texto original se eliminó de la página. Revisa los campos.";
 }catch(e){status.textContent=e.message;}
});

$("detectPC").addEventListener("click",async()=>{
 const version=++detectionVersion, result=$("detectedPC");
 $("detectPC").disabled=true; result.hidden=false;result.textContent="Consultando el navegador…";
 try {
  const h=await detectDevice(navigator,document);
  if(version!==detectionVersion||!root.isConnected)return;
  if(h.os)$("os").value=h.os;
  result.replaceChildren(el("strong","Información orientativa detectada"));
  const osNames={win:"Windows",mac:"macOS",linux:"Linux"};
  for(const line of [
   h.os?"Sistema: "+osNames[h.os]+" (completado; revisa el valor)":h.mobile?"Dispositivo móvil; esta herramienta está orientada a computadores.":"Sistema: no identificado",
   h.logical!==null?"Procesadores lógicos visibles: "+h.logical+" (no necesariamente núcleos físicos)":"Procesadores lógicos: no disponibles",
   h.architecture?"Arquitectura informada: "+h.architecture:"Arquitectura: no disponible",
   h.ramHint!==null?"RAM aproximada informada: "+h.ramHint+" GB (redondeada y limitada; no se rellena el campo RAM)":"RAM: no disponible",
   h.gpu?"Adaptador usado por el navegador: "+h.gpu+" (puede ser virtual, integrado o no ser la GPU de Ollama)":"Adaptador gráfico: no disponible",
   "Completa CPU exacta, RAM real, VRAM y disco libre manualmente. No se presume aceleración."
  ])result.append(el("p",line,"muted"));
 }catch{if(version===detectionVersion)result.textContent="No fue posible detectar datos. Puedes completar el formulario manualmente.";}
 finally{if(version===detectionVersion)$("detectPC").disabled=false;}
});
$("clearPC").addEventListener("click",()=>{
 detectionVersion++;$("detectPC").disabled=false;
 $("form").reset();toggle();showCommand();$("diagRaw").value="";$("diagStatus").textContent="";$("diagReview").replaceChildren();$("diagReview").hidden=true;$("detectedPC").replaceChildren();$("detectedPC").hidden=true;
 $("output").replaceChildren();$("output").hidden=true;
 $("cpu").dispatchEvent(new Event("input"));$("gpuName").dispatchEvent(new Event("input"));
});

const taskNames={chat:"Conversación y textos cortos",automation:"Clasificación y extracción con validación",code:"Borradores y explicación de código",agents:"Prototipos con pocas herramientas y aprobación humana",vision:"Descripción y análisis de imágenes, no OCR garantizado",rag:"Responder usando fragmentos recuperados; no garantiza respuestas correctas"};
function card(m,title,p){const box=el("article",undefined,"result");box.append(el("p",title,"eyebrow"),el("h3",m.tag),el("p",m.mode),el("p",taskNames[p.task]));const metrics=el("div",undefined,"metrics");for(const [k,v] of [["Descarga",m.downloadGB+" GB"],["Memoria estimada",fmt(m.estimate)+" GiB"],["Margen restante",fmt(m.remaining)+" GiB"],["Contexto",p.ctx+" tokens"]]){const d=el("div",undefined,"metric");d.append(el("small",k),el("strong",v));metrics.append(d);}box.append(metrics);const meter=document.createElement("progress");meter.max=m.budget;meter.value=m.estimate;meter.setAttribute("aria-label","Memoria estimada frente al presupuesto");box.append(meter,el("small","Pesos aproximados "+fmt(m.w)+" GiB · KV FP16 "+fmt(m.kv)+" GiB · reserva y margen incluidos."),el("p","Cuantización referencial: "+m.quantization+" · Licencia informada: "+m.license+". Comprueba ambas en la ficha actual."));const command=el("div",undefined,"command"), code=el("code","ollama run "+m.tag), button=el("button","Copiar","btn btn-secondary");button.type="button";button.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(code.textContent);button.textContent="Copiado";}catch{button.textContent="Selecciona el comando manualmente";}});command.append(code,button);box.append(command,el("small","Después de iniciar el modelo, ajusta el contexto en la sesión con /set parameter num_ctx "+p.ctx+". Comprueba ollama ps y usa options.num_ctx en la API. El comando de inicio por sí solo no fija el contexto."));const a=el("a","Ver ficha oficial");a.href=m.source;box.append(a);if(p.task==="agents")box.append(el("small","Tool calling declarado no garantiza ejecución fiable. Valida argumentos y evita acciones autónomas de escritura."));if(p.task==="automation")box.append(el("small","Valida el esquema JSON y los valores fuera del modelo."));if(m.mode.startsWith("CPU"))box.append(el("small","Rendimiento no estimado; confirma compatibilidad de CPU y versión de Ollama."));return box;}
$("form").addEventListener("submit",e=>{e.preventDefault();const out=$("output");out.hidden=false;out.replaceChildren(el("h2","2. Resultado para tu equipo"));try{const p={os:$("os").value,ram:num("ram"),freeRam:num("freeRam"),disk:num("disk"),gpu:$("gpu").value,vram:num("vram"),freeVram:num("freeVram"),confirmed:$("confirmed").checked,ctx:Number($("ctx").value),task:$("task").value,priority:$("priority").value,docker:$("docker").checked};const r=recommend(catalog.models,p);out.append(el("p",[$("cpu").value||"CPU no indicada",p.ram+" GiB RAM",p.gpu==="dedicated"?($("gpuName").value||"GPU dedicada")+" · "+p.vram+" GiB VRAM":p.gpu==="apple"?"Apple Silicon":"CPU / gráficos compartidos"].join(" · "),"muted"));out.append(el("p","Presupuesto estimado: "+fmt(r.ramBudget)+" GiB de RAM; "+fmt(r.gpuBudget||r.unifiedBudget)+" GiB para aceleración confirmada."));if(!r.primary){out.append(el("h3","No hay candidato conservador en este catálogo"),el("p","Reduce contexto, libera memoria o disco, o elige una tarea más sencilla. No significa que ningún modelo pueda funcionar."));}else{out.append(card(r.primary,"Candidato inicial",p));if(r.rag){const b=el("article",undefined,"result");b.append(el("h3","Modelo adicional para embeddings"),el("p",r.rag.tag+" · "+r.rag.downloadGB+" GB de descarga"),el("p","Reserva orientativa: "+fmt(r.rag.ramReserve)+" GiB de RAM; fragmentos de hasta "+r.rag.chunkTokens+" tokens."),el("code","ollama pull "+r.rag.tag));const a=el("a"," · Ficha oficial");a.href=r.rag.source;b.append(a,el("p","Utiliza el mismo modelo para indexar y buscar. Para equipos limitados, descarga cada modelo de memoria antes de cargar el siguiente (keep_alive: 0)."));out.append(b);}const light=r.candidates.find(m=>m.b<r.primary.b&&m.estimate<r.primary.estimate);if(light)out.append(card(light,"Alternativa más ligera",p));if(r.larger)out.append(card(r.larger,"Alternativa de mayor tamaño (no calidad garantizada)",p));const d=el("details"), s=el("summary","Ver otros candidatos ("+r.candidates.length+")");d.append(s);for(const m of r.candidates)d.append(el("p",m.tag+" · "+fmt(m.estimate)+" GiB · "+m.mode));out.append(d);}for(const warning of r.warnings)out.append(el("p",warning,"muted"));out.append(el("small","Se omitieron "+r.discarded.length+" registros por tarea, contexto, disco o memoria. No se verificó el rendimiento del equipo."));}catch(err){out.append(el("p",err.message,"error"));}out.scrollIntoView({block:"start",behavior:"auto"});});
try{const response=await fetch(dataURL("catalogo-modelos.json"));if(!response.ok)throw Error("No se pudo cargar el catálogo");catalog=await response.json();$("load").textContent=catalog.models.length+" variantes de generación disponibles."; $("submit").disabled=false;}catch(e){$("load").textContent="No se pudo cargar el catálogo. Actualiza el cuaderno para reintentar.";}
try{const response=await fetch(dataURL("catalogo-hardware.json"));if(!response.ok)throw Error();hardware=await response.json();for(const [id,records] of [["cpuOptions",hardware.cpu],["gpuOptions",hardware.gpu]]){for(const r of records){const o=document.createElement("option");o.value=r.name;o.label=[r.family,r.form].filter(Boolean).join(" · ");$(id).append(o);}}const cpuHint=document.createElement("div");cpuHint.className="muted";cpuHint.setAttribute("aria-live","polite");$("hardwareHint").before(cpuHint);const updateCPU=()=>{cpuHint.replaceChildren();const input=$("cpu").value.trim();if(!input)return;const cpu=cpuProfile(hardware.cpu,input);if(!cpu?.specs){cpuHint.textContent="Sin ficha individual contrastada para este procesador. La estimación de memoria sigue disponible; no se predice velocidad.";return;}cpuHint.append(el("strong",cpu.name),el("p",profileLines(cpu).join(" · ")));const link=el("a","Ficha del fabricante");link.href=cpu.specs.source;cpuHint.append(link,el("small","Especificaciones nominales: dependen del equipo y no certifican compatibilidad ni velocidad en Ollama."));if(cpu.specs.vector==="AVX (sin AVX2)")cpuHint.append(el("small","CPU antigua: comprueba los requisitos de la versión de Ollama antes de instalar."));};$("cpu").addEventListener("input",updateCPU);updateCPU();const showHint=()=>{const gpu=hardware.gpu.find(x=>x.name===$("gpuName").value);$("hardwareHint").textContent=gpu?"Referencia de hardware: "+gpu.name+". VRAM orientativa: "+(gpu.reportedVram??"sin confirmar")+". Puede agrupar varias versiones; escribe la VRAM real y comprueba Ollama.":"";};$("gpuName").addEventListener("input",showHint);}catch{$("hardwareHint").textContent="No se cargaron las sugerencias de hardware; puedes escribir los datos manualmente.";}
}
