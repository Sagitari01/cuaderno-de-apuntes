// Lectura local solicitada explícitamente; no red ni persistencia.
export function basicHints(nav) {
 const platform=String(nav.userAgentData?.platform || nav.platform || "");
 const mobile=nav.userAgentData?.mobile===true || /Android|iPhone|iPad|iPod/i.test(platform+" "+String(nav.userAgent||""));
 const os=mobile?null:/^win/i.test(platform)?"win":/^mac/i.test(platform)?"mac":/^linux/i.test(platform)?"linux":null;
 const positive=x=>Number.isFinite(x)&&x>0?x:null;
 return {os,mobile,logical:positive(nav.hardwareConcurrency),ramHint:positive(nav.deviceMemory)};
}
export async function detectDevice(nav,doc) {
 const out=basicHints(nav);
 out.architecture=null;out.gpu=null;
 try {
  if(nav.userAgentData?.getHighEntropyValues) {
   const v=await nav.userAgentData.getHighEntropyValues(["architecture","bitness"]);
   if(v.architecture) out.architecture=String(v.architecture)+(v.bitness?" / "+String(v.bitness)+" bits":"");
  }
 } catch {}
 try {
  const canvas=doc.createElement("canvas");
  const gl=canvas.getContext("webgl");
  if(gl) {
   const ext=gl.getExtension("WEBGL_debug_renderer_info");
   if(ext) out.gpu=String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)||"").slice(0,240)||null;
   gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
 } catch {}
 return out;
}
