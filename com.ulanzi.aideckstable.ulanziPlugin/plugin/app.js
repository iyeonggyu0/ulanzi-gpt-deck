import {setupExtra} from './extra.js';
import UlanziApi from '../ulanzi-api/index.js';
import {readLimits,codexPath,render} from './limits.js';
import {execFile} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const ud=new UlanziApi();
const exe=path.join(path.dirname(fileURLToPath(import.meta.url)),'NativeApproval.exe');
const slots=new Map(), names={limit5h:'5h',week:'week',allow:'allow',deny:'deny'};
let latest={},usageBusy=false, nativeBusy=false,pressing=false;
function invoke(args){return new Promise(resolve=>execFile(exe,args,{windowsHide:true,timeout:4000,maxBuffer:1024},(err,out)=>resolve(err?'unavailable':out.trim())))}
function redrawLimits(){for(const [c,k] of slots)if(k==='5h'||k==='week')ud.setBaseDataIcon(c,render(k==='5h'?'5H':'WEEK',latest[k]));}
async function refreshLimits(){if(usageBusy||![...slots.values()].some(k=>k==='5h'||k==='week'))return;usageBusy=true;try{latest=await readLimits(codexPath())}catch{latest={}}finally{usageBusy=false;redrawLimits()}}
async function refreshNative(){if(nativeBusy||pressing||![...slots.values()].some(k=>k==='allow'||k==='deny'))return;nativeBusy=true;try{const active=await invoke(['status'])==='ready';for(const [c,k] of slots)if(k==='allow'||k==='deny')ud.setStateIcon(c,active?1:0)}finally{nativeBusy=false}}
ud.onAdd(m=>{if(!m.context)return;const k=names[ud.decodeContext(m.context).uuid.split('.').pop()];if(!k)return;slots.set(m.context,k);if(k==='5h'||k==='week'){redrawLimits();refreshLimits()}else refreshNative()});
ud.onClear(m=>{for(const v of Array.isArray(m.param)?m.param:[])if(v.context)slots.delete(v.context)});
ud.onRun(async m=>{if(!m.context)return;const k=slots.get(m.context)||names[ud.decodeContext(m.context).uuid.split('.').pop()];if(k==='5h'||k==='week'){await refreshLimits();return}if(!k||pressing)return;pressing=true;try{const result=await invoke([k]);if(result!=='invoked'){ud.showAlert(m.context);ud.toast('Codex 승인 요청을 확인하세요.')}for(const [c,v] of slots)if(v==='allow'||v==='deny')ud.setStateIcon(c,0)}finally{pressing=false;setTimeout(refreshNative,500)}});
setupExtra(ud);
setInterval(refreshLimits,120000);setInterval(refreshNative,2000);ud.connect('com.ulanzi.ulanzistudio.aideckstable');
