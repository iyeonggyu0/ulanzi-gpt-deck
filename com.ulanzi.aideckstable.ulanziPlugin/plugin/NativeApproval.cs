using System;
using System.Linq;
using System.Text;
using System.Runtime.InteropServices;
using System.Windows.Automation;
using System.Threading;
using System.Collections.Generic;
class NativeApproval {
 [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f,IntPtr arg);
 [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
 delegate bool EnumProc(IntPtr h,IntPtr arg);
 static IntPtr UniqueWindow(){var hits=new List<IntPtr>();EnumWindows((h,x)=>{if(IsWindowVisible(h)&&Target(h))hits.Add(h);return true;},IntPtr.Zero);return hits.Count==1?hits[0]:IntPtr.Zero;}
 [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h,out uint pid);
 [DllImport("kernel32.dll")] static extern IntPtr OpenProcess(uint flags,bool inherit,uint pid);
 [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr h);
 [DllImport("kernel32.dll",CharSet=CharSet.Unicode)] static extern int GetPackageFamilyName(IntPtr h,ref int len,StringBuilder name);
 static bool Target(IntPtr window){uint pid;GetWindowThreadProcessId(window,out pid);var p=OpenProcess(0x1000,false,pid);if(p==IntPtr.Zero)return false;try{int len=256;var b=new StringBuilder(len);return GetPackageFamilyName(p,ref len,b)==0 && b.ToString()=="OpenAI.Codex_2p2nqsd0c76g0";}finally{CloseHandle(p);}}
 static bool Match(string name,bool allow){if(name==null)return false;name=name.Trim();return allow?name=="한 번만 허용"||name=="Allow once"||name=="Allow Once":name=="거부"||name=="Deny"||name=="Decline";}
 class Pair {public IntPtr Handle;public AutomationElement Allow,Deny;public string Identity;}
 static string Id(AutomationElement e){var v=e.GetRuntimeId();return v==null||v.Length==0?null:string.Join(",",v.Select(x=>x.ToString()).ToArray());}
 static Pair Find(){try{var h=UniqueWindow();if(h==IntPtr.Zero)return null;var root=AutomationElement.FromHandle(h);if(root==null)return null;
  var bs=root.FindAll(TreeScope.Descendants,new PropertyCondition(AutomationElement.ControlTypeProperty,ControlType.Button));var aa=new List<AutomationElement>();var dd=new List<AutomationElement>();
  foreach(AutomationElement b in bs){try{if(!b.Current.IsEnabled || b.Current.IsOffscreen)continue;object pattern;if(!b.TryGetCurrentPattern(InvokePattern.Pattern,out pattern))continue;string n=b.Current.Name;if(Match(n,true))aa.Add(b);if(Match(n,false))dd.Add(b);}catch(ElementNotAvailableException){return null;}}
  if(aa.Count!=1||dd.Count!=1)return null;var ap=TreeWalker.ControlViewWalker.GetParent(aa[0]);var dp=TreeWalker.ControlViewWalker.GetParent(dd[0]);if(ap==null||dp==null||!Automation.Compare(ap,dp))return null;
  var aid=Id(aa[0]);var did=Id(dd[0]);var pid=Id(ap);if(aid==null||did==null||pid==null)return null;
  return new Pair{Handle=h,Allow=aa[0],Deny=dd[0],Identity=h.ToInt64()+":"+aid+":"+did+":"+pid};
 }catch{return null;}}
 [STAThread]static int Main(string[] args){if(args.Length!=1 || (args[0]!="status" && args[0]!="allow" && args[0]!="deny")){Console.WriteLine("unavailable");return 1;}
  var first=Find();if(first==null){Console.WriteLine("unavailable");return 0;}if(args[0]=="status"){Console.WriteLine("ready");return 0;}
  Thread.Sleep(250);var second=Find();if(second==null||second.Handle!=UniqueWindow()||first.Identity!=second.Identity){Console.WriteLine("unavailable");return 0;}
  try{var button=args[0]=="allow"?second.Allow:second.Deny;if(!button.Current.IsEnabled||button.Current.IsOffscreen){Console.WriteLine("unavailable");return 0;}((InvokePattern)button.GetCurrentPattern(InvokePattern.Pattern)).Invoke();Console.WriteLine("invoked");return 0;}catch{Console.WriteLine("unavailable");return 0;}
 }
}
