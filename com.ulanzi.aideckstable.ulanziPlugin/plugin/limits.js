import { spawn } from 'node:child_process';
import readline from 'node:readline';
import path from 'node:path';
export function normalize(result) {
 const map=result?.rateLimitsByLimitId;
 const s=map?.codex ?? ((!map || !Object.keys(map).length) && (!result?.rateLimits?.limitId || result.rateLimits.limitId==='codex') ? result?.rateLimits : null);
 const out={};
 for(const w of [s?.primary,s?.secondary]) {
  if(!w || !Number.isFinite(w.usedPercent) || w.usedPercent<0 || w.usedPercent>100) continue;
  const key=w.windowDurationMins===300?'5h':w.windowDurationMins===10080?'week':null;
  if(key) out[key]={remaining:Math.round(100-w.usedPercent),reset:Number.isFinite(w.resetsAt)&&w.resetsAt>0?w.resetsAt:null};
 }
 return out;
}
export function readLimits(executable, timeoutMs=12000) {
 return new Promise((resolve,reject)=>{
  const child=spawn(executable,['app-server'],{windowsHide:true,stdio:['pipe','pipe','ignore']}); let done=false;
  const finish=(err,result)=>{ if(done)return;done=true;clearTimeout(timer);child.kill();err?reject(err):resolve(result); };
  const timer=setTimeout(()=>finish(new Error('timeout')),timeoutMs);
  const send=x=>child.stdin.write(JSON.stringify(x)+'\n');
  child.on('error',e=>finish(e)); child.on('exit',()=>finish(new Error('server exited')));
  const lines=readline.createInterface({input:child.stdout});
  lines.on('line',line=>{let m;try{m=JSON.parse(line)}catch{return}
   if(m.id===1){if(m.error)return finish(new Error('initialize failed'));send({method:'initialized',params:{}});send({id:2,method:'account/rateLimits/read',params:{}})}
   else if(m.id===2){if(m.error)return finish(new Error('usage unavailable'));finish(null,normalize(m.result))}
  });
  send({id:1,method:'initialize',params:{clientInfo:{name:'ulanzi_ai_controls',version:'0.2.0'}}});
 });
}
export function codexPath(){return path.join(process.env.LOCALAPPDATA||'', 'Programs','OpenAI','Codex','bin','codex.exe')}
export function render(label,data){
 const n=data?.remaining; const pct=Number.isFinite(n)?`${n}%`:'--';
 const ring=Number.isFinite(n)?`<circle cx="98" cy="99" r="53" fill="none" stroke="#56d88a" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(333.0088*n/100).toFixed(2)} 333.01" transform="rotate(-90 98 99)"/>`:'';
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="196" height="196"><rect width="196" height="196" rx="15" fill="#0a0a0a"/><text x="98" y="25" text-anchor="middle" fill="white" font-family="Arial" font-size="18">${label}</text><circle cx="98" cy="99" r="53" fill="none" stroke="#383838" stroke-width="9"/>${ring}<text x="98" y="111" text-anchor="middle" fill="white" font-family="Arial" font-weight="bold" font-size="34">${pct}</text></svg>`;
 return 'data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64');
}
