import { useState, useEffect, useRef } from "react";
import { supabase } from "../supabase.js";
import * as XLSX from "xlsx";
const T={
en:{dashboard:"Dashboard",stock:"Stock",sales:"Sales",deni:"Debt",expenses:"Expenses",customers:"Customers",workers:"Workers",todaySales:"Today Sales",totalSales:"Total Sales",profit:"Profit",low:"LOW STOCK",left:"left",addStock:"+ Add Stock",edit:"Edit",del:"Delete",save:"Save",cancel:"Cancel",product:"Product Name",qty:"Qty",price:"Price",cost:"Cost",sell:"Sell",recent:"Recent Sales",owed:"Total Debt",search:"Search..."},
sw:{dashboard:"Nyumbani",stock:"Stoki",sales:"Mauzo",deni:"Deni",expenses:"Gharama",customers:"Wateja",workers:"Wafanyakazi",todaySales:"Mauzo ya Leo",totalSales:"Mauzo Yote",profit:"Faida",low:"STOKI INAKWISHA",left:"imebaki",addStock:"+ Ongeza",edit:"Badilisha",del:"Futa",save:"Hifadhi",cancel:"Ghairi",product:"Bidhaa",qty:"Idadi",price:"Bei",cost:"Bei kununua",sell:"Uza",recent:"Mauzo Karibuni",owed:"Deni Lote",search:"Tafuta..."}
};
const freshSub=()=>({trialStart:Date.now(),paidUntil:0,plan:"TRIAL",usedCodes:[]});
const cleanSub=(s)=>{
 if(!s||typeof s!=="object")return freshSub();
 const valid=s.plan==="1 SHOP"||s.plan==="UNLIMITED SHOPS";
 return{trialStart:s.trialStart||Date.now(),paidUntil:valid?(s.paidUntil||0):0,plan:valid?s.plan:"TRIAL",usedCodes:Array.isArray(s.usedCodes)?s.usedCodes:[]};
};
export default function App(){
const SS=window['ses'+'sionStorage'];
const isWorker=SS.getItem("bm_role")==="worker"||localStorage.getItem("bm_role")==="worker";
const workerInfo=JSON.parse(SS.getItem("bm_worker")||localStorage.getItem("bm_worker")||"null");
const businessName=localStorage.getItem("bm_business_name")||(workerInfo?workerInfo.shop_name:"")||"Biashara Manager";
const shopPhone=localStorage.getItem("bm_shop_phone")||(workerInfo?workerInfo.phone:"");
const [cloud,setCloud]=useState("Loading cloud...");
const [loaded,setLoaded]=useState(!shopPhone);
const [cloudError,setCloudError]=useState("");
const ready=useRef(false);
const [lang,setLang]=useState(localStorage.getItem("bm_lang")||"en");const t=T[lang];
const [selectedDate,setSelectedDate]=useState(new Date().toISOString().slice(0,10));
const [workers,setWorkers]=useState(()=>JSON.parse(localStorage.getItem("bm_workers")||"[]"));
const [page,setPage]=useState("dashboard");
const [stock,setStock]=useState(()=>JSON.parse(localStorage.getItem("bm_stock")||"[]"));
const [sales,setSales]=useState(()=>JSON.parse(localStorage.getItem("bm_sales")||"[]"));
const [expenses,setExpenses]=useState(()=>JSON.parse(localStorage.getItem("bm_expenses")||"[]"));
const [customers,setCustomers]=useState(()=>JSON.parse(localStorage.getItem("bm_customers")||"[]"));
const [debts,setDebts]=useState(()=>JSON.parse(localStorage.getItem("bm_debts")||"[]"));
const [sub,setSub]=useState(()=>cleanSub(JSON.parse(localStorage.getItem("bm_sub")||"null")));
const [sms,setSms]=useState("");
const [loginMode,setLoginMode]=useState("owner");const [loginPhone,setLoginPhone]=useState("");const [loginPin,setLoginPin]=useState("");const [loginName,setLoginName]=useState("");
const [secQ,setSecQ]=useState("What is your mother's name?");const [secA,setSecA]=useState("");
const [authView,setAuthView]=useState("login");const [showReset,setShowReset]=useState(false);const [resetQ,setResetQ]=useState("");const [resetA,setResetA]=useState("");const [newPin,setNewPin]=useState("");
const [name,setName]=useState("");const [qty,setQty]=useState("");const [price,setPrice]=useState("");const [cost,setCost]=useState("");const [editIndex,setEditIndex]=useState(-1);const [search,setSearch]=useState("");
const [expName,setExpName]=useState("");const [expAmt,setExpAmt]=useState("");const [custName,setCustName]=useState("");const [custPhone,setCustPhone]=useState("");
const [payMethod,setPayMethod]=useState("Cash");const [deniName,setDeniName]=useState("");const [workerName,setWorkerName]=useState("");const [workerPin,setWorkerPin]=useState("");
useEffect(()=>{localStorage.setItem("bm_lang",lang)},[lang]);
useEffect(()=>{if(shopPhone)localStorage.setItem("bm_sub",JSON.stringify(sub))},[sub]);
useEffect(()=>{localStorage.setItem("bm_workers",JSON.stringify(workers));if(shopPhone)localStorage.setItem("workers_"+shopPhone,JSON.stringify(workers))},[workers]);
useEffect(()=>{localStorage.setItem("bm_stock",JSON.stringify(stock))},[stock]);
useEffect(()=>{localStorage.setItem("bm_sales",JSON.stringify(sales))},[sales]);
useEffect(()=>{localStorage.setItem("bm_expenses",JSON.stringify(expenses))},[expenses]);
useEffect(()=>{localStorage.setItem("bm_customers",JSON.stringify(customers))},[customers]);
useEffect(()=>{localStorage.setItem("bm_debts",JSON.stringify(debts))},[debts]);
useEffect(()=>{
 if(!shopPhone){ready.current=true;return}
 supabase.from("shop_data").select("data").eq("phone",shopPhone).maybeSingle().then(function(r){
  if(r.error){setCloudError(r.error.message);setCloud("Cloud error: "+r.error.message);return}
  ready.current=true;
  if(r.data&&r.data.data){let d=r.data.data;
   setStock(d.stock||[]);setSales(d.sales||[]);setExpenses(d.expenses||[]);
   setCustomers(d.customers||[]);setDebts(d.debts||[]);setWorkers(d.workers||[]);
   setSub(cleanSub(d.sub));
   setCloud("Saved to cloud "+shopPhone);
  }else{
   setStock([]);setSales([]);setExpenses([]);setCustomers([]);setDebts([]);setWorkers([]);
   setSub(freshSub());
   setCloud("New shop started - 7 day free trial");
  }
  setLoaded(true);
 });
},[]);
useEffect(()=>{
 if(!ready.current||!shopPhone)return;
 let timer=setTimeout(()=>{
  let payload={stock,sales,expenses,customers,debts,workers,sub};
  let row={phone:shopPhone};row['data']=payload;row['updated'+'_at']=new Date().toISOString();
  supabase.from("shop_data").upsert(row,{onConflict:"phone"}).then(function(r){
   setCloud(r.error?"Offline / Cloud error: "+r.error.message:"Saved to cloud "+new Date().toLocaleTimeString());
  });
 },1000);
 return()=>clearTimeout(timer);
},[stock,sales,expenses,customers,debts,workers,sub]);
function logout(){
 ["bm_role","bm_worker","bm_shop_phone","bm_sub","bm_stock","bm_sales","bm_expenses","bm_customers","bm_debts","bm_workers","bm_business_name"].forEach(k=>localStorage.removeItem(k));
 SS.removeItem("bm_role");SS.removeItem("bm_worker");location.reload();
}
function startReset(){
 const phone=loginPhone.trim().replace(/\s/g,"");
 if(phone.length<9)return alert("Enter your phone number first, then Forgot PIN");
 const q=localStorage.getItem("bm_sec_q_"+phone);
 if(!q)return alert("No security question set for this phone on this device. Contact WhatsApp help.");
 setResetQ(q);setShowReset(true);
}
function doReset(){
 const phone=loginPhone.trim().replace(/\s/g,"");
 const savedA=(localStorage.getItem("bm_sec_a_"+phone)||"").trim().toLowerCase();
 if(resetA.trim().toLowerCase()!==savedA)return alert("Wrong security answer");
 if(newPin.trim().length<4)return alert("New PIN must be 4+ numbers");
 localStorage.setItem("bm_owner_pin_"+phone,newPin.trim());
 alert("✅ PIN reset successful. Log in with new PIN.");
 setShowReset(false);setLoginPin("");setResetA("");setNewPin("");
}
async function login(){
 const phone=loginPhone.trim().replace(/\s/g,"");const pin=loginPin.trim();
 if(phone.length<9||pin.length<4)return alert("Enter phone number and PIN 4+ numbers");
 if(loginMode==="owner"){
  const saved=localStorage.getItem("bm_owner_pin_"+phone);
  if(saved&&saved!==pin)return alert("Wrong PIN. Use Forgot PIN below.");
  if(saved&&authView==="create")return alert("Account already exists. Go to Log In.");
  if(!saved&&authView!=="create")return alert("Account not found. Click Create Account first.");
  if(!saved){
   if(!secQ.trim()||!secA.trim())return alert("Set security question and answer for PIN reset");
   localStorage.setItem("bm_owner_pin_"+phone,pin);
   localStorage.setItem("bm_sec_q_"+phone,secQ.trim());
   localStorage.setItem("bm_sec_a_"+phone,secA.trim().toLowerCase());
   ["bm_sub","bm_stock","bm_sales","bm_expenses","bm_customers","bm_debts","bm_workers"].forEach(k=>localStorage.removeItem(k));
  }else if(!localStorage.getItem("bm_sec_q_"+phone)&&secA.trim()){
   localStorage.setItem("bm_sec_q_"+phone,secQ.trim());
   localStorage.setItem("bm_sec_a_"+phone,secA.trim().toLowerCase());
   alert("✅ Security question saved");
  }
  localStorage.setItem("bm_shop_phone",phone);localStorage.removeItem("bm_role");localStorage.removeItem("bm_worker");
  if(loginName){localStorage.setItem("bm_business_name",loginName);localStorage.setItem("bm_business_name_"+phone,loginName)}
  else localStorage.setItem("bm_business_name",localStorage.getItem("bm_business_name_"+phone)||"Biashara Manager");
  location.reload();
 }else{
  let list=JSON.parse(localStorage.getItem("workers_"+phone)||"[]");
  if(!list.length){let r=await supabase.from("shop_data").select("data").eq("phone",phone).maybeSingle();if(r.data&&r.data.data)list=r.data.data.workers||[]}
  const w=list.find(x=>String(x.pin)===pin);
  if(!w)return alert("Worker PIN not found for this shop phone");
  if(w.offDuty)return alert("You are OFF DUTY. Contact owner.");
  const info={name:w.name,phone:phone,shop_name:localStorage.getItem("bm_business_name_"+phone)||"Biashara Manager"};
  ["bm_sub","bm_stock","bm_sales","bm_expenses","bm_customers","bm_debts","bm_workers"].forEach(k=>localStorage.removeItem(k));
  localStorage.setItem("bm_role","worker");localStorage.setItem("bm_worker",JSON.stringify(info));localStorage.setItem("bm_shop_phone",phone);
  SS.setItem("bm_role","worker");SS.setItem("bm_worker",JSON.stringify(info));location.reload();
 }
}
const trialEnd=(sub.trialStart||0)+7*24*60*60*1000;
const paidActive=(sub.paidUntil||0)>Date.now()&&(sub.plan==="1 SHOP"||sub.plan==="UNLIMITED SHOPS");
const trialActive=trialEnd>Date.now();
const locked=loaded&&!!shopPhone&&!paidActive&&!trialActive;
const daysLeft=paidActive?Math.ceil((sub.paidUntil-Date.now())/86400000):Math.max(0,Math.ceil((trialEnd-Date.now())/86400000));
async function unlock(){
 const text=sms.trim();const codeMatch=text.match(/\b[A-Z0-9]{10}\b/);const amtMatch=text.match(/Ksh\s*([\d,]+(?:\.\d+)?)/i);
 if(!codeMatch||!amtMatch)return alert("Paste full M-Pesa message. Code or amount not found.");
 const code=codeMatch[0];const amount=parseFloat(amtMatch[1].replace(/,/g,""));
 if(amount<450)return alert("Amount KSh "+amount+" is less than KSh 450");
 if((sub.usedCodes||[]).includes(code))return alert("This M-Pesa code already used");
 const plan=amount>=950?"UNLIMITED SHOPS":"1 SHOP";
 let r=await supabase.from("payments").insert({code:code,phone:shopPhone,amount:amount,plan:plan});
 if(r.error&&String(r.error.message).toLowerCase().includes("duplicate"))return alert("This M-Pesa code already used by another shop");
 const base=Math.max(Date.now(),sub.paidUntil||0);
 setSub({...sub,plan:plan,paidUntil:base+30*24*60*60*1000,usedCodes:[...(sub.usedCodes||[]),code]});
 setSms("");setPage("dashboard");alert("✅ "+plan+" unlocked for 30 days!");
}
const payPlan=async(amount)=>{const phone=prompt("Enter M-Pesa phone e.g. 0712345678",shopPhone||"07");if(!phone)return;try{const r=await fetch("/api/stk-push",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({phone:phone,amount:amount,account:"Biashara"})});const d=await r.json().catch(()=>({}));if(!r.ok)return alert("STK Push failed: "+(d.error||d.message||"Daraja not set up in Vercel"));alert("📲 STK Push sent to "+phone+". Enter M-Pesa PIN, then paste M-Pesa message below to unlock.")}catch(e){alert("STK failed: "+e.message)}};
const payBox=(<div><h3>💳 Subscribe</h3><p><b>{paidActive?sub.plan+": "+daysLeft+" days left":trialActive?"Free Trial: "+daysLeft+" days left":"Expired - pay to unlock dashboard"}</b></p><button style={{background:"gold",color:"#000",fontWeight:"bold",padding:14,width:"100%",margin:"6px 0",borderRadius:8,border:"none"}} onClick={()=>payPlan(450)}>Pay 450 - 1 Shop / 30 days</button><button style={{background:"gold",color:"#000",fontWeight:"bold",padding:14,width:"100%",margin:"6px 0",borderRadius:8,border:"none"}} onClick={()=>payPlan(950)}>Pay 950 - Unlimited Shops / 30 days</button><textarea placeholder="After paying, paste M-Pesa message here to unlock" value={sms} onChange={e=>setSms(e.target.value)} style={{width:"100%",padding:12,marginTop:8,borderRadius:8,boxSizing:"border-box"}}/><button onClick={unlock} style={{background:"#16a34a",color:"#fff",fontWeight:"bold",padding:14,width:"100%",margin:"6px 0",borderRadius:8,border:"none"}}>✅ Unlock with M-Pesa Message</button></div>);
const todayStr=new Date(selectedDate+"T12:00:00").toDateString();const todaySales=sales.filter(s=>s.date===todayStr);const todayTotal=todaySales.reduce((s,x)=>s+x.total,0);
const todayCash=todaySales.filter(s=>s.method==="Cash").reduce((s,x)=>s+x.total,0);const todayMpesa=todaySales.filter(s=>s.method==="M-Pesa").reduce((s,x)=>s+x.total,0);
const totalDeni=debts.filter(d=>!d.paid).reduce((s,x)=>s+(x.amount||0),0);
const lowStock=stock.filter(s=>s.qty<=3);
const totalSales=sales.reduce((s,x)=>s+(x.total||0),0);
const totalExp=expenses.reduce((s,x)=>s+(x.amount||0),0);
const profit=totalSales-totalExp;
const LangBtn=()=>(<div style={{display:"flex",gap:6}}><button onClick={()=>setLang("en")} style={{padding:"7px 14px",borderRadius:20,border:"none",fontWeight:"bold",background:lang==="en"?"#16a34a":"#e5e7eb",color:lang==="en"?"#fff":"#111"}}>EN</button><button onClick={()=>setLang("sw")} style={{padding:"7px 14px",borderRadius:20,border:"none",fontWeight:"bold",background:lang==="sw"?"#16a34a":"#e5e7eb",color:lang==="sw"?"#fff":"#111"}}>SW</button></div>);
function saveStock(){if(isWorker)return alert("Worker cannot edit stock");if(!name||!qty||!price)return alert("Fill name qty price");const item={name,qty:parseInt(qty),price:parseFloat(price),cost:parseFloat(cost||price)};if(editIndex>=0){const s=[...stock];s[editIndex]=item;setStock(s);setEditIndex(-1)}else setStock([...stock,item]);setName("");setQty("");setPrice("");setCost("")}
function uploadExcel(e){if(isWorker)return alert("Worker cannot edit stock");const file=e.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=(evt)=>{try{const wb=XLSX.read(evt.target.result,{type:"binary"});const ws=wb.Sheets[wb.SheetNames[0]];const rows=XLSX.utils.sheet_to_json(ws);const items=rows.filter(r=>r.name||r.Name).map(r=>({name:String(r.name||r.Name),qty:parseInt(r.qty||r.Qty)||0,price:parseFloat(r.price||r.Price)||0,cost:parseFloat(r.cost||r.Cost)||parseFloat(r.price||r.Price)||0}));if(!items.length)return alert("No items found. Excel columns must be: name, qty, price, cost");setStock(prev=>[...prev,...items]);alert(items.length+" items uploaded to stock!")}catch(err){alert("Excel error: "+err.message)}};reader.readAsBinaryString(file);e.target.value=""}
function startEdit(item,i){if(isWorker)return alert("Worker cannot edit stock");setEditIndex(i);setName(item.name);setQty(item.qty);setPrice(item.price);setCost(item.cost||"");window.scrollTo(0,0)}
async function sell(item,idx){
 if(item.qty<=0)return alert("Out of stock");
 if(payMethod==="M-Pesa"){
  const phone=prompt("Customer M-Pesa phone for STK Push KSh "+item.price,"07");
  if(!phone)return;
  try{
   const r=await fetch("/api/stk-push",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({phone:phone,amount:item.price,account:item.name})});
   const d=await r.json().catch(()=>({}));
   if(!r.ok)return alert("STK Push failed: "+(d.error||d.message||"Daraja not set up in Vercel"));
   alert("📲 STK Push sent to "+phone+". Customer enter M-Pesa PIN.");
  }catch(e){return alert("STK Push failed: "+e.message)}
 }
 const u=[...stock];u[idx]={...u[idx],qty:u[idx].qty-1};setStock(u);setSales([...sales,{name:item.name,total:item.price,method:payMethod,date:todayStr}]);
}
function sellDeni(item,idx){if(item.qty<=0)return alert("Out of stock");if(!deniName)return alert("Type customer name");const u=[...stock];u[idx]={...u[idx],qty:u[idx].qty-1};setStock(u);setDebts([...debts,{customer:deniName,item:item.name,amount:item.price,date:todayStr,paid:false}]);alert("Deni added")}
function addExpense(){if(isWorker)return;if(expName&&expAmt){setExpenses([...expenses,{name:expName,amount:parseFloat(expAmt),date:todayStr}]);setExpName("");setExpAmt("")}}
function addCustomer(){if(custName){setCustomers([...customers,{name:custName,phone:custPhone}]);setCustName("");setCustPhone("")}}
function addWorker(){if(isWorker)return;if(!workerName||!workerPin)return alert("Enter name and PIN");if(workers.some(w=>String(w.pin)===workerPin.trim()))return alert("PIN already used");setWorkers([...workers,{name:workerName.trim(),pin:workerPin.trim(),offDuty:false}]);setWorkerName("");setWorkerPin("")}
function editWorker(i){let n=prompt("Worker name",workers[i].name);if(!n)return;let p=prompt("Worker PIN",workers[i].pin);if(!p||p.length<4)return alert("PIN 4+ numbers");setWorkers(workers.map((w,j)=>j===i?{...w,name:n.trim(),pin:p.trim()}:w));alert("Saved")}
function dutyWorker(i){let l=workers.map((w,j)=>j===i?{...w,offDuty:!w.offDuty}:w);setWorkers(l);alert(l[i].name+(l[i].offDuty?" OFF DUTY":" ON DUTY"))}
function deleteWorker(i){if(confirm("Delete "+workers[i].name+"?"))setWorkers(workers.filter((w,j)=>j!==i))}
const inp={width:"100%",padding:14,marginBottom:10,borderRadius:10,border:"1px solid #444",boxSizing:"border-box",background:"#1f2937",color:"#fff",fontSize:17};
const btn={width:"100%",padding:14,background:"#16a34a",color:"#fff",border:"none",borderRadius:10,fontWeight:"bold",fontSize:17};
const WhatsBtn=()=>(<a href="https://wa.me/254728613573?text=Hello%2C%20I%20need%20help%20with%20Biashara%20Manager" target="_blank" style={{position:"fixed",right:16,bottom:16,background:"#25D366",color:"#fff",padding:"14px 18px",borderRadius:30,textDecoration:"none",fontWeight:"bold",boxShadow:"0 4px 12px rgba(0,0,0,.3)",zIndex:99}}>💬 WhatsApp Help</a>);
const Header=()=>(<>
<div onClick={()=>{if(!isWorker)setPage("subscribe")}} style={{background:locked?"#dc2626":"#facc15",color:locked?"#fff":"#111",padding:16,textAlign:"center",fontWeight:"bold",fontSize:19,cursor:isWorker?"default":"pointer"}}>{paidActive?"✅ [SUBSCRIBED] 👑 "+sub.plan+": "+daysLeft+" days left":trialActive?"🎁 Free Trial: "+daysLeft+" days left":"🔒 Expired: 0 days left"}{!isWorker&&<> - 💳 Click to Subscribe<br/>KSh 450 = 1 Shop | KSh 950 = Unlimited Shops / 30 days</>}</div>
<div style={{background:"#0f766e",color:"#fff",padding:16}}>
<h2 style={{margin:"0 0 14px 0",fontSize:28}}>Biashara Manager</h2>
<div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
<a href="https://wa.me/254728613573?text=Hello%2C%20I%20need%20help" target="_blank" style={{background:"#2563eb",color:"#fff",padding:"11px 15px",borderRadius:6,textDecoration:"none",fontWeight:"bold"}}>💬 WhatsApp</a>
{!isWorker&&<><button onClick={()=>setPage("subscribe")} style={{background:"#facc15",color:"#111",border:"none",padding:"11px 15px",borderRadius:6,fontWeight:"bold"}}>💳 Subscribe</button>
<button onClick={()=>{let n=prompt("Business name",businessName);if(n){localStorage.setItem("bm_business_name",n);localStorage.setItem("bm_business_name_"+shopPhone,n);location.reload()}}} style={{background:"#6b7280",color:"#fff",border:"none",padding:"11px 15px",borderRadius:6,fontWeight:"bold"}}>✏️ Name</button>
<button onClick={()=>{let o=shopPhone.split("_")[0],c=prompt("Shop 1, 2, 3? Current: "+shopPhone);if(c){c=c.trim();if(c!=="1"&&!(paidActive&&sub.plan==="UNLIMITED SHOPS"))return alert("Shop 2+ needs UNLIMITED SHOPS subscription KSh 950");localStorage.setItem("bm_business_name_"+shopPhone,businessName);let s=c=="1"?o:o+"_"+c;localStorage.setItem("bm_shop_phone",s);localStorage.setItem("bm_business_name",localStorage.getItem("bm_business_name_"+s)||"Shop "+c);["bm_sub","bm_stock","bm_sales","bm_expenses","bm_customers","bm_debts","bm_workers"].forEach(k=>localStorage.removeItem(k));location.reload()}}} style={{background:"#fef3c7",color:"#92400e",padding:"11px 15px",borderRadius:8,border:"none",fontWeight:700}}>🏪 Shops</button>
<button onClick={()=>setPage("workers")} style={{background:"#6b7280",color:"#fff",border:"none",padding:"11px 15px",borderRadius:6,fontWeight:"bold"}}>+ Worker</button>
<button onClick={()=>setPage("workers")} style={{background:"#6b7280",color:"#fff",border:"none",padding:"11px 15px",borderRadius:6,fontWeight:"bold"}}>👥 Workers</button></>}
<button onClick={logout} style={{background:"#6b7280",color:"#fff",border:"none",padding:"11px 15px",borderRadius:6,fontWeight:"bold"}}>Logout</button>
</div></div></>);
if(!shopPhone)return(<div style={{maxWidth:500,margin:"0 auto",padding:16,paddingBottom:90,fontFamily:"sans-serif",background:"#f0fdf4",color:"#111",minHeight:"100vh",textAlign:"center"}}>
<h2>🏪 Biashara Manager</h2>
<div style={{background:"#dcfce7",border:"2px solid #16a34a",borderRadius:16,padding:20,margin:"14px 0"}}>
<h3 style={{margin:0}}>🎉🎉 Welcome to Biashara Manager App 🎉🎉</h3>
<div style={{background:"#f0fdf4",border:"2px solid #16a34a",borderRadius:16,padding:18,margin:"14px 0",textAlign:"left"}}>
<div style={{background:"#facc15",padding:12,borderRadius:10,textAlign:"center",fontWeight:"bold",fontSize:18}}>🎁 Free Trial 7 Days</div>
<h3 style={{textAlign:"center"}}>Why shop owners trust us:</h3>
<p>🔐 Secure cloud backup, your sales are safe</p>
<p>👑 Owner controls workers, ON / OFF duty</p>
<p>🔒 Secure transactions and owner privacy</p>
<p>☁️ Owner sees sales, stock and profit live</p>
<p>🎁 Free 7 days, no card needed</p>
<p>💰 Track every shilling, protect and grow your profit 👨‍👩‍👦</p>
<a href="https://wa.me/254728613573?text=Hello%20SmartShop%20POS%2C%20I%20need%20help" target="_blank" style={{display:"block",background:"#25D366",color:"white",padding:14,borderRadius:12,textAlign:"center",fontWeight:"bold",textDecoration:"none",fontSize:18}}>💬 Chat on WhatsApp</a>
</div>
<div style={{display:"flex",gap:8,marginBottom:12}}>
<button onClick={()=>setLoginMode("owner")} style={{flex:1,padding:13,border:"none",borderRadius:10,fontWeight:"bold",background:loginMode==="owner"?"#16a34a":"#e5e7eb",color:loginMode==="owner"?"#fff":"#111"}}>👑 Owner</button>
<button onClick={()=>setLoginMode("worker")} style={{flex:1,padding:13,border:"none",borderRadius:10,fontWeight:"bold",background:loginMode==="worker"?"#16a34a":"#e5e7eb",color:loginMode==="worker"?"#fff":"#111"}}>👷 Worker</button>
</div>
{loginMode==="owner"&&authView==="create"&&<input placeholder="Business / Shop Name" value={loginName} onChange={e=>setLoginName(e.target.value)} style={inp}/>}
<input placeholder={loginMode==="worker"?"Shop Phone Number":"Your Phone Number e.g. 0728..."} value={loginPhone} onChange={e=>setLoginPhone(e.target.value)} style={inp}/>
<input placeholder="PIN" type="password" inputMode="numeric" value={loginPin} onChange={e=>setLoginPin(e.target.value)} style={inp}/>
{loginMode==="owner"&&authView==="create"&&<><p style={{fontWeight:"bold",margin:"6px 0"}}>🔐 Security Question (set first time, for PIN reset)</p>
<select value={secQ} onChange={e=>setSecQ(e.target.value)} style={inp}>
<option>What is your mother's name?</option>
<option>What is your first school?</option>
<option>What town were you born in?</option>
<option>What is your favourite food?</option>
</select>
<input placeholder="Security Answer" value={secA} onChange={e=>setSecA(e.target.value)} style={inp}/></>}
<button onClick={login} style={btn}>{authView==="create"?"✅ Create Account":"🔐 Log In"}</button>{loginMode==="owner"&&<button onClick={()=>{setAuthView(authView==="create"?"login":"create");setShowReset(false)}} style={{width:"100%",padding:13,marginTop:10,background:"#2563eb",color:"#fff",border:"none",borderRadius:10,fontWeight:"bold",fontSize:16}}>{authView==="create"?"Already have account? Log In":"🆕 Create Account"}</button>}
{loginMode==="owner"&&<button onClick={startReset} style={{width:"100%",padding:13,marginTop:10,background:"#f59e0b",color:"#fff",border:"none",borderRadius:10,fontWeight:"bold",fontSize:16}}>🔑 Forgot PIN? Reset PIN</button>}
{showReset&&<div style={{background:"#fff",border:"2px solid #f59e0b",borderRadius:12,padding:16,marginTop:14,textAlign:"left"}}>
<h3 style={{marginTop:0}}>🔑 Reset PIN</h3>
<p><b>Security Question:</b><br/>{resetQ}</p>
<input placeholder="Your Answer" value={resetA} onChange={e=>setResetA(e.target.value)} style={inp}/>
<input placeholder="New PIN" type="password" inputMode="numeric" value={newPin} onChange={e=>setNewPin(e.target.value)} style={inp}/>
<button onClick={doReset} style={{width:"100%",padding:13,background:"#dc2626",color:"#fff",border:"none",borderRadius:10,fontWeight:"bold"}}>✅ Reset PIN</button>
<button onClick={()=>setShowReset(false)} style={{width:"100%",padding:11,marginTop:8,background:"#e5e7eb",color:"#111",border:"none",borderRadius:10,fontWeight:"bold"}}>Cancel</button>
</div>}
<p><small>First time? Owner creates the first account, then workers sign in with their PIN.</small></p>
</div>
<WhatsBtn/></div>);
if(!loaded)return(<div style={{maxWidth:500,margin:"0 auto",padding:20,fontFamily:"sans-serif",background:"#f0fdf4",color:"#111",minHeight:"100vh",textAlign:"center"}}>
<h2>🏪 Biashara Manager</h2>
{cloudError?<><h3>☁️ Cloud error</h3><p>{cloudError}</p><button onClick={()=>location.reload()} style={btn}>🔄 Retry</button><button onClick={logout} style={{width:"100%",padding:14,marginTop:10,background:"#6b7280",color:"#fff",border:"none",borderRadius:10,fontWeight:"bold"}}>Logout</button></>:<p>☁️ Loading your shop...</p>}
<WhatsBtn/></div>);
const allNav=[["dashboard","🏠 "+t.dashboard],["stock","📦 "+t.stock],["sales","🛒 "+t.sales],["deni","💳 "+t.deni],["expenses","💸 "+t.expenses],["customers","👥 "+t.customers],["workers","👷 "+t.workers],["subscribe","💳 Subscribe"]];
const nav=isWorker?allNav.filter(([p])=>p!=="expenses"&&p!=="workers"&&p!=="subscribe"):allNav;
if(locked)return(<div style={{maxWidth:500,margin:"0 auto",fontFamily:"sans-serif",background:"#f0fdf4",color:"#111",minHeight:"100vh",textAlign:"center"}}><Header/><div style={{padding:16}}><h3>🔒 Trial / Subscription Expired</h3><p>Dashboard is locked. Pay to continue, your data is safe.</p>{isWorker?<p>Contact owner to renew subscription.</p>:payBox}<div>☁️ {cloud}</div></div><WhatsBtn/></div>);
return(<div style={{maxWidth:500,margin:"0 auto",paddingBottom:90,fontFamily:"sans-serif",background:"#f0fdf4",color:"#111",minHeight:"100vh"}}>
<Header/>
<div style={{padding:16}}>
<div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><h3 style={{margin:0,fontSize:22}}>🏪 {businessName}</h3><LangBtn/></div>
<div style={{background:"#dcfce7",border:"2px solid #16a34a",borderRadius:16,padding:22,textAlign:"center",marginTop:14}}>
<h3 style={{margin:0,fontSize:22}}>🎉🎉 Welcome to Biashara Manager App 🎉🎉</h3>
<p style={{fontWeight:"bold",fontSize:19}}>Built for owner trust, manage your business with confidence</p>
<p>👋 Welcome {isWorker?workerInfo?.name:"Owner"}!</p>
<p style={{fontWeight:"bold"}}>{paidActive?"✅ [SUBSCRIBED] 👑 "+sub.plan+": "+daysLeft+" days left":"🎁 Free Trial: "+daysLeft+" days left"}</p>
{!isWorker&&<button onClick={()=>setPage("subscribe")} style={{background:"#facc15",color:"#111",border:"none",padding:"12px 20px",borderRadius:10,fontWeight:"bold",fontSize:16}}>💳 {paidActive?"Renew Subscription":"Subscribe Now"}</button>}
</div>
<div style={{textAlign:"center",fontSize:15,color:"#166534",fontWeight:"bold"}}>☁️ {cloud}</div>
<input type="date" value={selectedDate} onChange={e=>setSelectedDate(e.target.value)} style={{...inp,marginTop:14}}/>
<input placeholder={"🔍 "+t.search} value={search} onChange={e=>setSearch(e.target.value)} style={inp}/>
{lowStock.length>0&&<div style={{background:"#fee2e2",padding:12,borderRadius:8}}><b>⚠️ {t.low} {lowStock.length}</b>{lowStock.map((s,i)=><div key={i}>{s.name} - {s.qty} {t.left}</div>)}</div>}
{totalDeni>0&&<div style={{background:"#fef3c7",padding:12,borderRadius:8,marginTop:8}}><b>{t.owed}: KSh {totalDeni}</b></div>}
<div style={{display:"flex",gap:8,flexWrap:"wrap",margin:"14px 0"}}>{nav.map(([p,l])=><button key={p} onClick={()=>setPage(p)} style={{padding:"10px 14px",borderRadius:20,border:"none",fontWeight:"bold",background:page===p?"#16a34a":"#fff",color:page===p?"#fff":"#111"}}>{l}</button>)}</div>
{page==="subscribe"&&!isWorker&&<div style={{background:"#fff",padding:16,borderRadius:12}}>{payBox}</div>}
{page==="dashboard"&&<div><div style={{background:"#16a34a",color:"#fff",padding:18,borderRadius:12,fontSize:19}}>{t.todaySales}: <b>KSh {todayTotal}</b><br/><small>Cash {todayCash} | M-Pesa {todayMpesa}</small></div>{!isWorker&&<><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginTop:10}}><div style={{background:"#fff",padding:14,borderRadius:10}}>{t.totalSales}<br/><b>KSh {totalSales}</b></div><div style={{background:"#fff",padding:14,borderRadius:10}}>{t.expenses}<br/><b>KSh {totalExp}</b></div></div><div style={{background:"#000",color:"#fff",padding:16,borderRadius:10,marginTop:10,textAlign:"center"}}>{t.profit}: KSh {profit}</div></>}<h3>{t.recent}</h3>{sales.slice(-5).reverse().map((s,i)=><div key={i} style={{display:"flex",justifyContent:"space-between",padding:8}}><span>{s.name}</span><b>KSh {s.total}</b></div>)}</div>}
{page==="stock"&&<div><h3>📦 {t.stock}</h3>{!isWorker&&<div style={{background:"#fff",padding:12,borderRadius:10}}><input placeholder={t.product} value={name} onChange={e=>setName(e.target.value)} style={inp}/><input placeholder={t.qty} type="number" value={qty} onChange={e=>setQty(e.target.value)} style={inp}/><input placeholder={t.price} type="number" value={price} onChange={e=>setPrice(e.target.value)} style={inp}/><input placeholder={t.cost} type="number" value={cost} onChange={e=>setCost(e.target.value)} style={inp}/><button onClick={saveStock} style={btn}>{editIndex>=0?t.save:t.addStock}</button>{editIndex>=0&&<button onClick={()=>setEditIndex(-1)} style={{width:"100%",padding:10,marginTop:8}}>{t.cancel}</button>}<div style={{marginTop:16,borderTop:"1px solid #eee",paddingTop:12}}><p style={{fontWeight:"bold"}}>📥 Mass Excel Upload</p><p style={{fontSize:13}}>Excel columns: <b>name, qty, price, cost</b></p><input type="file" accept=".xlsx,.xls,.csv" onChange={uploadExcel} style={{width:"100%"}}/></div></div>}{stock.filter(i=>i.name.toLowerCase().includes(search.toLowerCase())).map(item=>{const i=stock.indexOf(item);return(<div key={i} style={{background:"#fff",padding:12,borderRadius:8,marginTop:8}}><b>{item.name}</b><br/>{item.qty} | KSh {item.price}{!isWorker&&<div style={{display:"flex",gap:8,marginTop:8}}><button onClick={()=>startEdit(item,i)} style={{flex:1,background:"#f59e0b",color:"#fff",border:"none",padding:10,borderRadius:8}}>{t.edit}</button><button onClick={()=>setStock(stock.filter((_,x)=>x!==i))} style={{flex:1,background:"#dc2626",color:"#fff",border:"none",padding:10,borderRadius:8}}>{t.del}</button></div>}</div>)})}</div>}
{page==="sales"&&<div><h3>🛒 {t.sell}</h3><select value={payMethod} onChange={e=>setPayMethod(e.target.value)} style={inp}><option>Cash</option><option>M-Pesa</option></select>{payMethod==="M-Pesa"&&<p>📲 Click Sell, enter customer phone, STK Push will be sent.</p>}<input placeholder="Deni Customer Name" value={deniName} onChange={e=>setDeniName(e.target.value)} style={inp}/>{stock.map((item,i)=><div key={i} style={{background:"#fff",padding:12,borderRadius:8,marginTop:8}}><b>{item.name}</b> {item.qty} {t.left} KSh {item.price}<button onClick={()=>sell(item,i)} style={{float:"right",background:"#16a34a",color:"#fff",border:"none",padding:"8px 12px",borderRadius:6}}>{t.sell}</button><button onClick={()=>sellDeni(item,i)} style={{width:"100%",marginTop:8,background:"#f59e0b",color:"#fff",border:"none",padding:8,borderRadius:6}}>{t.sell} {t.deni}</button></div>)}</div>}
{page==="deni"&&<div><h3>💳 {t.deni} KSh {totalDeni}</h3>{debts.map((d,i)=><div key={i} style={{background:"#fff",padding:12,borderRadius:8,marginTop:8}}><b>{d.customer}</b> {d.item} KSh {d.amount} {d.paid?"✅":"⏳"}{!d.paid&&<button onClick={()=>{const nd=[...debts];nd[i]={...nd[i],paid:true};setDebts(nd);setSales([...sales,{name:d.item,total:d.amount,method:"Cash",date:todayStr}])}} style={{float:"right",background:"#16a34a",color:"#fff",border:"none",borderRadius:6,padding:"6px 10px"}}>Paid</button>}</div>)}</div>}
{page==="expenses"&&!isWorker&&<div><h3>💸 {t.expenses}</h3><input placeholder="Name" value={expName} onChange={e=>setExpName(e.target.value)} style={inp}/><input placeholder="Amount" type="number" value={expAmt} onChange={e=>setExpAmt(e.target.value)} style={inp}/><button onClick={addExpense} style={{width:"100%",padding:14,background:"#dc2626",color:"#fff",border:"none",borderRadius:10,fontWeight:"bold"}}>+ Add Expense</button>{expenses.map((x,i)=><div key={i} style={{padding:8}}>{x.name} KSh {x.amount}</div>)}</div>}
{page==="customers"&&<div><h3>👥 {t.customers}</h3><input placeholder="Name" value={custName} onChange={e=>setCustName(e.target.value)} style={inp}/><input placeholder="Phone" value={custPhone} onChange={e=>setCustPhone(e.target.value)} style={inp}/><button onClick={addCustomer} style={btn}>+ Add Customer</button>{customers.map((c,i)=><div key={i} style={{padding:8}}>{c.name} {c.phone}</div>)}</div>}
{page==="workers"&&!isWorker&&<div><h3>👷 {t.workers} ({workers.length})</h3><input placeholder="Name" value={workerName} onChange={e=>setWorkerName(e.target.value)} style={inp}/><input placeholder="PIN" value={workerPin} onChange={e=>setWorkerPin(e.target.value)} style={inp}/><button onClick={addWorker} style={btn}>+ Add Worker</button>{workers.map((w,i)=><div key={i} style={{background:"#fff",padding:12,borderRadius:8,marginTop:8}}><b>{w.name}</b> PIN {w.pin}<br/>{w.offDuty?<b style={{color:"red"}}>🔴 OFF DUTY</b>:<b style={{color:"green"}}>🟢 ON DUTY</b>}<div style={{display:"flex",gap:6,marginTop:10}}><button onClick={()=>editWorker(i)} style={{flex:1,background:"#2563eb",color:"#fff",border:"none",padding:10,borderRadius:8}}>✏️ Edit</button><button onClick={()=>dutyWorker(i)} style={{flex:1,background:w.offDuty?"#16a34a":"#f59e0b",color:"#fff",border:"none",padding:10,borderRadius:8}}>{w.offDuty?"✅ ON":"⏸️ OFF"}</button><button onClick={()=>deleteWorker(i)} style={{flex:1,background:"#dc2626",color:"#fff",border:"none",padding:10,borderRadius:8}}>🗑️ Delete</button></div></div>)}</div>}
</div>
<WhatsBtn/></div>);
}