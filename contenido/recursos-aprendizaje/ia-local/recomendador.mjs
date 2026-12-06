export function recommend(models,p){
 const n=v=>typeof v==="number"&&Number.isFinite(v);
 if(!n(p.ram)||p.ram<=0||!n(p.disk)||p.disk<0||!n(p.ctx)||p.ctx<2048||!["chat","automation","code","agents","vision","rag"].includes(p.task))throw Error("Completa RAM, disco, contexto y uso.");
 if(!["win","linux","mac"].includes(p.os)||!["none","integrated","dedicated","apple"].includes(p.gpu)||!["balanced","speed","capacity"].includes(p.priority))throw Error("Selecciona un sistema, tipo de gráficos y prioridad válidos.");
 if(p.freeRam!==null&&(!n(p.freeRam)||p.freeRam<0||p.freeRam>p.ram))throw Error("RAM disponible no puede superar la RAM total.");
 const shared=p.gpu==="apple"||p.gpu==="integrated";
 if(p.gpu==="apple"&&p.os!=="mac")throw Error("Apple Silicon requiere macOS.");
 if(p.gpu==="dedicated"&&(!n(p.vram)||p.vram<=0))throw Error("Indica la VRAM dedicada.");
 if(p.gpu==="dedicated"&&p.freeVram!==null&&(!n(p.freeVram)||p.freeVram<0||p.freeVram>p.vram))throw Error("VRAM libre no puede superar la VRAM total.");
 const reserve=Math.max(p.os==="win"?4:3,p.ram*.25)+(p.docker?2:0);
 const rawRamBudget=Math.max(0,Math.min(p.ram*.85,p.freeRam===null?p.ram-reserve:p.freeRam-1-(p.docker?2:0)));
 const rag=p.task==="rag"?{tag:"qwen3-embedding:0.6b",downloadGB:.639,ramReserve:2.5,diskReserve:.639*1.2+1,chunkTokens:512,source:"https://ollama.com/library/qwen3-embedding:0.6b"}:null;
 const ramBudget=Math.max(0,rawRamBudget-(rag?.ramReserve??0));
 const gpuBudget=p.gpu==="dedicated"&&p.confirmed?Math.max(0,Math.min(p.vram*.9,p.freeVram===null?p.vram-1:p.freeVram-.5)):0;
 const unifiedBudget=p.gpu==="apple"&&p.confirmed?Math.min(ramBudget,Math.max(0,p.ram*.65-(rag?.ramReserve??0))):0;
 const candidates=[],discarded=[];
 for(const m of models){
  if(!m.tasks.includes(p.task==="rag"?"chat":p.task)||m.maxContext<p.ctx){discarded.push({tag:m.tag,reason:"Tarea o contexto fuera del alcance"});continue;}
  const w=m.downloadGB*1e9/2**30,kv=4*m.layers*m.kvHeads*m.headDim*p.ctx/2**30;
  const overhead=Math.max(1.25,w*.2)+(p.task==="vision"?1.5:0);
  const estimate=(w+kv+overhead)*1.15;
  const diskNeed=m.downloadGB*1.2+1+(rag?.diskReserve??0);
  if(rag&&rawRamBudget<rag.ramReserve){discarded.push({tag:m.tag,reason:"Reserva de embeddings insuficiente"});continue;}
  if(p.disk<diskNeed){discarded.push({tag:m.tag,reason:"Disco insuficiente"});continue;}
  let mode=null,budget=0;
  if(gpuBudget>=estimate&&ramBudget>=1.5){mode="GPU dedicada (si aceleración confirmada)";budget=gpuBudget;}
  else if(unifiedBudget>=estimate){mode="Memoria unificada / Metal (si confirmada)";budget=unifiedBudget;}
  else if(ramBudget>=estimate){mode="CPU (sin aceleración garantizada)";budget=ramBudget;}
  if(!mode){discarded.push({tag:m.tag,reason:"Memoria estimada insuficiente; offload no evaluado"});continue;}
  candidates.push({...m,w,kv,overhead,estimate,diskNeed,budget,mode,remaining:budget-estimate});
 }
 const bySize=(x,y)=>x.b-y.b||y.estimate-x.estimate;
 const sorted=candidates.sort(bySize);
 // Prefer a moderate model and accelerated execution, never equate parameter count with quality.
 const preferred=sorted.filter(m=>m.mode.startsWith("GPU")||m.mode.startsWith("Memoria"));
 const pool=preferred.length?preferred:sorted;
 const target=p.priority==="speed"?2:p.priority==="capacity"?Infinity:p.task==="agents"?8:4;
 const within=pool.filter(m=>m.b<=target);
 const primary=within.at(-1)||pool[0]||null;
 return {ramBudget,gpuBudget,unifiedBudget,rag,primary,light:sorted.find(m=>primary&&m.b<primary.b&&m.estimate<primary.estimate)||null,larger:[...sorted].reverse().find(m=>m.b>(primary?.b??Infinity))||null,candidates:sorted,discarded,warnings:[...(rag?["RAG: reserva de 2,5 GiB para embeddings (supuesto sin medición), fragmentos de hasta 512 tokens y una petición. No incluye el índice vectorial ni garantiza carga simultánea; mide ambos procesos."]:[]),...(p.confirmed?[]:["Aceleración no confirmada: no se presume soporte GPU."]),...(shared?["La memoria compartida no se suma a RAM."]:[]),...(p.docker?["Reserva adicional de 2 GiB para Docker/n8n es una hipótesis conservadora, no medición."]:[]),"Estimación orientativa con caché FP16; no mide velocidad ni certifica compatibilidad del motor."]};
}
