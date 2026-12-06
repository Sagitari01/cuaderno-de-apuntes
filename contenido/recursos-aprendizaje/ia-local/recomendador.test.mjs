import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { recommend } from "./recomendador.mjs";
const models = JSON.parse(readFileSync(new URL("./catalogo-modelos.json", import.meta.url))).models;
const p={os:"win",ram:16,freeRam:null,gpu:"none",vram:0,freeVram:null,confirmed:false,disk:50,ctx:4096,task:"chat",priority:"balanced",docker:false};
const cases=[
["4 GiB Windows",{ram:4},r=>!r.primary],
["8 GiB sin GPU",{ram:8},r=>!!r.primary&&r.primary.estimate<=r.ramBudget],
["GPU 8 confirmada",{gpu:"dedicated",vram:8,confirmed:true},r=>!!r.primary&&r.primary.estimate<=r.primary.budget],
["GPU sin confirmar",{gpu:"dedicated",vram:24},r=>r.gpuBudget===0&&r.candidates.every(x=>x.mode.startsWith("CPU"))],
["Disco cero",{disk:0},r=>!r.primary],
["Mac unificado",{os:"mac",gpu:"apple",confirmed:true},r=>r.unifiedBudget<=16*.65],
["Agentes",{task:"agents",ram:8},r=>r.candidates.every(x=>x.tasks.includes("agents"))],
["Visión",{task:"vision",ram:32},r=>r.candidates.length>0&&r.candidates.every(x=>x.tasks.includes("vision"))],
["Contexto 64K",{ram:64,ctx:65536},r=>r.candidates.every(x=>x.maxContext>=65536)],
["Docker",{docker:true},r=>r.ramBudget<recommend(models,p).ramBudget],
["RAM disponible 1",{freeRam:1},r=>!r.primary],
["VRAM libre cero",{gpu:"dedicated",vram:12,freeVram:0,confirmed:true},r=>r.gpuBudget===0],
["RAM 128",{ram:128,disk:150,priority:"capacity"},r=>r.primary?.b===72],
["Integrada",{gpu:"integrated"},r=>r.gpuBudget===0&&r.unifiedBudget===0],
["Más contexto",{},r=>{const big=recommend(models,{...p,ctx:8192});return big.candidates.every(x=>{const old=r.candidates.find(y=>y.tag===x.tag);return old&&Math.abs(x.kv-2*old.kv)<1e-9})}],
["GPU 4 vs 6",{gpu:"dedicated",vram:4,confirmed:true},r=>r.gpuBudget<recommend(models,{...p,gpu:"dedicated",vram:6,confirmed:true}).gpuBudget],
["Alternativa ligera coherente",{},r=>!r.light||(r.light.b<r.primary.b&&r.light.estimate<r.primary.estimate)],
["Modelo único sin alternativa",{ram:6,disk:1.6},r=>!r.light||r.light.b<r.primary.b],
["Todos caben en memoria y disco",{},r=>r.candidates.every(x=>x.estimate<=x.budget&&x.diskNeed<=p.disk)]
];
for(const [name,patch,check] of cases){assert.ok(check(recommend(models,{...p,...patch})),name);console.log("OK",name);}
for(const [name,patch] of [["RAM contradictoria",{freeRam:17}],["VRAM contradictoria",{gpu:"dedicated",vram:4,freeVram:8}],["Apple con Windows",{gpu:"apple"}]]){assert.throws(()=>recommend(models,{...p,...patch}),undefined,name);console.log("OK",name);}
console.log(cases.length+3+" comprobaciones superadas");

const moreCases=[
["RAG reserva RAM",{ram:16,task:"rag"},r=>r.rag?.ramReserve===2.5&&r.ramBudget===recommend(models,p).ramBudget-2.5],
["RAG RAM limitada",{ram:6,task:"rag"},r=>!r.primary],
["RAG disco limitado",{disk:2,task:"rag"},r=>!r.primary],
["RAG no recomienda embedding como generador",{ram:32,task:"rag"},r=>r.primary&&r.candidates.every(x=>x.tasks.includes("chat")&&!x.tag.includes("embedding"))],
["RAG Apple reserva memoria unificada",{ram:16,os:"mac",gpu:"apple",confirmed:true,task:"rag"},r=>r.unifiedBudget<=16*.65-2.5],
["RAG GPU dedicada conserva RAM",{ram:6,gpu:"dedicated",vram:24,confirmed:true,task:"rag"},r=>!r.primary],
["Phi Q8 restringido a 4K",{ram:64,ctx:8192},r=>!r.candidates.some(m=>m.tag==="phi4-mini:3.8b-q8_0")],
["Coder pequeño disponible",{ram:8,task:"code",ctx:2048},r=>r.candidates.some(x=>x.tag==="qwen2.5-coder:0.5b")],
["Variantes cuantizadas con presupuesto consistente",{ram:16,priority:"speed"},r=>r.candidates.every(x=>x.estimate<=x.budget)],
["RAG almacenamiento conjunto",{task:"rag",disk:20},r=>r.candidates.every(x=>x.diskNeed>=x.downloadGB*1.2+1+r.rag.diskReserve-1e-9)]
];
for(const [name,patch,check] of moreCases){assert.ok(check(recommend(models,{...p,...patch})),name);console.log("OK",name);}
console.log("Total acumulado: "+(cases.length+3+moreCases.length)+" comprobaciones");
