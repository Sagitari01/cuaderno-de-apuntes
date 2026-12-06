export function cpuProfile(records, input) {
 const normalize=s=>String(s??"").toLowerCase().replace(/[®™]/g,"").replace(/\((r|tm)\)/gi,"").replace(/^\d+(st|nd|rd|th)\s+gen\s+/i,"").replace(/\s+cpu\b/i,"").replace(/\s+@\s*\d+(?:\.\d+)?\s*ghz.*$/i,"").replace(/\s+with\s+(?:radeon|graphics).+$/i,"").replace(/\s+/g," ").trim();
 const key=normalize(input);
 if(!key)return null;
 const matches=records.filter(r=>normalize(r.name)===key);
 return matches.length===1?matches[0]:null;
}
export function profileLines(cpu) {
 if(!cpu?.specs)return [];
 const s=cpu.specs;
 return [
 s.cores!=null?s.cores+" núcleos"+(s.threads!=null?" / "+s.threads+" hilos":""):null,
 s.channels!=null?s.channels+" canal(es) de memoria admitidos":null,
 s.memory,
 s.bandwidthGBs!=null?s.bandwidthGBs+" GB/s de ancho de banda nominal":null,
 s.vector,
 s.microarchitecture
 ].filter(Boolean);
}
