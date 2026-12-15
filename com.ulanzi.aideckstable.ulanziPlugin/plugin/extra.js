import {execFile} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
const dir=path.dirname(fileURLToPath(import.meta.url));
export function setupExtra(ud) {
const statusIcons=['work-unknown.png','work-active.png','work-wait.png','work-done.png','work-error.png'].map(name=>'data:image/png;base64,'+fs.readFileSync(path.join(dir,'..','resources',name)).toString('base64'));
const actions=new Map(); let busy=false,polling=false,wasWorking=false,doneUntil=0,stopped=false,lastDiag='';
function diag(work,approval,state){const w=['working','unknown','error'].includes(work)?work:'other';const a=['ready','unavailable','error'].includes(approval)?approval:'other';const line=`work=${w} approval=${a} state=${state}`;if(line===lastDiag)return;lastDiag=line;try{fs.appendFileSync(path.join(os.tmpdir(),'d200-status-v08.log'),`${new Date().toISOString()} ${line}\n`)}catch{}}
function call(name,args=[],timeout=5000){return new Promise(resolve=>execFile(path.join(dir,name),args,{windowsHide:true,timeout,maxBuffer:1024},(err,out)=>resolve(err?'error':out.trim())))}
async function poll(){if(polling||busy||![...actions.values()].some(k=>k==='status'||k==='stop'))return;polling=true;try{
 const [work,approval]=await Promise.all([call('WorkControl.exe',['status']),call('NativeApproval.exe',['status'])]);
 if(work==='working'){wasWorking=true;doneUntil=0;stopped=false;}
 else if(wasWorking && work==='unknown'){if(!stopped)doneUntil=Date.now()+10000;wasWorking=false;}
 const state=work==='error'||approval==='error'?4:approval==='ready'?2:work==='working'?1:Date.now()<doneUntil?3:0;
 diag(work,approval,state);
 for(const [context,kind] of actions){if(kind==='stop')ud.setStateIcon(context,work==='working'?1:0);if(kind==='status')ud.setBaseDataIcon(context,statusIcons[state]);}
 }finally{polling=false}}
ud.onAdd(m=>{if(!m.context)return;const k=ud.decodeContext(m.context).uuid.split('.').pop();if(!['stop','status'].includes(k))return;actions.set(m.context,k);poll()});
ud.onClear(m=>{for(const v of Array.isArray(m.param)?m.param:[])if(v.context)actions.delete(v.context)});
ud.onRun(async m=>{if(!m.context||busy)return;const action=actions.get(m.context)||ud.decodeContext(m.context).uuid.split('.').pop();if(action==='status'){poll();return}
 if(action!=='stop')return; busy=true;
 try{let exe='WorkControl.exe',args=['stop'],expected='invoked';
 const out=await call(exe,args,6000);if(out===expected&&action==='stop'){stopped=true;doneUntil=0;}if(out!==expected){ud.showAlert(m.context);ud.toast('요청을 실행하지 못했습니다.');}}
 finally{busy=false;setTimeout(poll,500)}});
setInterval(poll,2000);
}
