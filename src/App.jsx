import { useState, useEffect, useRef } from "react";
import { supabase } from "../supabase.js";
import * as XLSX from "xlsx";
const T={
en:{dashboard:"Dashboard",stock:"Stock",sales:"Sales",deni:"Debt",expenses:"Expenses",customers:"Customers",workers:"Workers",todaySales:"Today Sales",totalSales:"Total Sales",profit:"Profit",low:"LOW STOCK",left:"left",addStock:"+ Add Stock",edit:"Edit",del:"Delete",save:"Save",cancel:"Cancel",product:"Product Name",qty:"Qty",price:"Price",cost:"Cost",sell:"Sell",recent:"Recent Sales",owed:"Total Debt",search:"Search..."},
sw:{dashboard:"Nyumbani",stock:"Stoki",sales:"Mauzo",deni:"Deni",expenses:"Gharama",customers:"Wateja",workers:"Wafanyakazi",todaySales:"Mauzo ya Leo",totalSales:"Mauzo Yote",profit:"Faida",low:"STOKI INAKWISHA",left:"imebaki",addStock:"+ Ongeza",edit:"Badilisha",del:"Futa",save:"Hifadhi",cancel:"Ghairi",product:"Bidhaa",qty:"Idadi",price:"Bei",cost:"Bei kununua",sell:"Uza",recent:"Mauzo Karibuni",owed:"Deni Lote",search:"Tafuta..."}
};
export default function App(){
const SS=window['ses'+'sionStorage'];
const isWorker=SS.getItem("bm_role")==="worker"||localStorage.getItem("bm_role")==="worker";
const workerInfo=JSON.parse(SS.getItem("bm_worker")||localStorage.getItem("bm_worker")||"null");
const businessName=localStorage.getItem("bm_business_name")||(workerInfo?workerInfo.shop_name:"")||"Biashara Manager";
const shopPhone=localStorage.getItem("bm_shop_phone")||(workerInfo?workerInfo.phone:"");
const [cloud,setCloud]=useState("☁️ Loading cloud...");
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
const [sub,setSub]=useState(()=>JSON.parse(localStorage.getItem("bm_sub")||"null")||{trialStart:Date.now(),paidUntil:0,plan:"TRIAL",usedCodes:[]});
const [sms,setSms]=useState("");
const [name,setName]=useState("");const [qty,setQty]=useState("");const [price,setPrice]=useState("");const [cost,setCost]=useState("");const [editIndex,setEditIndex]=useState(-1);const [search,setSearch]=useState("");
const [expName,setExpName]=useState("");const [expAmt,setExpAmt]=useState("");const [custName,setCustName]=useState("");const [custPhone,setCustPhone]=useState("");
const [payMethod,setPayMethod]=useState("Cash");const [deniName,setDeniName]=useState("");const [workerName,setWorkerName]=useState("");const [workerPin,setWorkerPin]=useState("");
useEffect(()=>{localStorage.setItem("bm_lang",lang)},[lang]);
useEffect(()=>{localStorage.setItem("bm_sub",JSON.stringify(sub))},[sub]);
useEffect(()=>{localStorage.setItem("bm_workers",JSON.stringify(workers));if(shopPhone)localStorage.setItem("workers_"+shopPhone,JSON.stringify(workers))},[workers]);
useEffect(()=>{localStorage.setItem("bm_stock",JSON.stringify(stock))},[stock]);
useEffect(()=>{localStorage.setItem("bm_sales",JSON.stringify(sales))},[sales]);
useEffect(()=>{localStorage.setItem("bm_expenses",JSON.stringify(expenses))},[expenses]);
useEffect(()=>{localStorage.setItem("bm_customers",JSON.stringify(customers))},[customers]);
useEffect(()=>{localStorage.setItem("bm_debts",JSON.stringify(debts))},[debts]);
useEffect(()=>{
 if(!shopPhone){ready.current=true;setCloud("☁️ No shop phone");return}
 supabase.from("shop_data").select("data").eq("phone",shopPhone).maybeSingle().then(function(r){
  if(r.error){setCloud("☁️ Cloud error: "+r.error.message)}
  else if(r.data&&r.data.data){let d=r.data.data;
   if(d.stock)setStock(d.stock);if(d.sales)setSales(d.sales);if(d.expenses)setExpenses(d.expenses);
   if(d.customers)setCustomers(d.customers);if(d.debts)setDebts(d.debts);if(d.workers)setWorkers(d.workers);
   if(d.sub)setSub(d.sub);
   setCloud("✅ Saved to cloud "+shopPhone);
  }else setCloud("☁️ New shop, 5 days FREE trial started");
  setTimeout(()=>{ready.current=true},500);
 });
},[]);
useEffect(()=>{
 if(!ready.current||!shopPhone)return;
 let timer=setTimeout(()=>{
  let payload={stock:stock,sales:sales,expenses:expenses,customers:customers,debts:debts,workers:workers,sub:sub};
  let row={phone:shopPhone};
  row['data']=payload;
  row['updated'+'_at']=new Date().toISOString();
  supabase.from("shop_data").upsert(row).then(function(r){
   setCloud(r.error?"⚠️ Offline / Cloud error: "+r.error.message:"✅ Saved to cloud "+new Date().toLocaleTimeString());
  });
 },1000);
 return()=>clearTimeout(timer);
},[stock,sales,expenses,customers,debts,workers,sub]);
const trialEnd=(sub.trialStart||Date.now())+5*24*60*60*1000;
const paidActive=(sub.paidUntil||0)>Date.now();
const trialActive=trialEnd>Date.now();
const locked=!paidActive&&!trialActive;
const daysLeft=paidActive?Math.ceil((sub.paidUntil-Date.now())/86400000):Math.max(0,Math.ceil((trialEnd-Date.now())/86400000));
async function unlock(){
 const text=sms.trim();const up=text.toUpperCase().replace(/[\s-]/g,"");
 const codeMatch=text.match(/\b[A-Z0-9]{10}\b/);
 const amtMatch=text.match(/Ksh\s*([\d,]+(?:\.\d+)?)/i);
 if(!codeMatch||!amtMatch)return alert("Paste full M-Pesa message. Code or amount not found.");
 if(!up.includes("0728613573")&&!up.includes("254728613573"))return alert("This payment was not sent to 0728613573. Paste full message showing that number.");
 const code=codeMatch[0];const amount=parseFloat(amtMatch[1].replace(/,/g,""));
 if(amount<500)return alert("Amount KSh "+amount+" is less than PREMIUM KSh 500");
 if((sub.usedCodes||[]).includes(code))return alert("This M-Pesa code already used");
 const plan=amount>=1000?"GOLD":"PREMIUM";
 let r=await supabase.from("payments").insert({code:code,phone:shopPhone,amount:amount,plan:plan});
 if(r.error)return alert(String(r.error.message).toLowerCase().includes("duplicate")?"This M-Pesa code already used by another shop":"Payment check failed: "+r.error.message);
 const base=Math.max(Date.now(),sub.paidUntil||0);
 setSub({...sub,plan:plan,paidUntil:base+30*24*60*60*1000,usedCodes:[...(sub.usedCodes||[]),code]});
 setSms("");alert("✅ "+plan+" unlocked for 30 days!");
}
const PayBox=()=>(<div style={{background:"#dcfce7",border:"2px solid #16a34a",color:"#111111",padding:14,borderRadius:12,textAlign:"center",margin:"10px 0",fontWeight:"bold"}}>💎 {paidActive?sub.plan+" active: "+daysLeft+" days left":"🎁 FREE Trial: "+daysLeft+" days left"}<br/>SUBSCRIPTION PLANS / month<br/><a href="https://wa.me/254728613573?text=Hello%2C%20I%20want%20GOLD%20plan%20KSh%201000%20unlimited%20shops" target="_blank" style={{display:"inline-block",background:"#f59e0b",color:"#fff",padding:"12px 16px",borderRadius:10,textDecoration:"none",margin:"8px 4px",fontWeight:"bold"}}>🥇 GOLD KSh 1000/month<br/><small>Unlimited shops</small></a><a href="https://wa.me/254728613573?text=Hello%2C%20I%20want%20PREMIUM%20plan%20KSh%20500%20one%20shop" target="_blank" style={{display:"inline-block",background:"#2563eb",color:"#fff",padding:"12px 16px",borderRadius:10,textDecoration:"none",margin:"8px 4px",fontWeight:"bold"}}>⭐ PREMIUM KSh 500/month<br/><small>One shop</small></a>{!isWorker&&<><textarea placeholder="✅ I HAVE PAID: Paste full M-Pesa message here" value={sms} onChange={e=>setSms(e.target.value)} style={{width:"100%",minHeight:70,padding:12,borderRadius:8,border:"1px solid #999",boxSizing:"border-box",color:"#111",background:"#fff"}}/><button onClick={unlock} style={{width:"100%",padding:13,marginTop:8,background:"#16a34a",color:"#fff",border:"none",borderRadius:8,fontWeight:"bold"}}>🔓 UNLOCK AUTOMATIC</button></>}</div>);
const totalSales=sales.reduce((s,x)=>s+x.total,0);const totalExp=expenses.reduce((s,x)=>s+x.amount,0);const profit=totalSales-totalExp;const lowStock=stock.filter(s=>s.qty<=5);
const todayStr=new Date(selectedDate+"T12:00:00").toDateString();const todaySales=sales.filter(s=>s.date===todayStr);const todayTotal=todaySales.reduce((s,x)=>s+x.total,0);
const todayCash=todaySales.filter(s=>s.method==="Cash").reduce((s,x)=>s+x.total,0);const todayMpesa=todaySales.filter(s=>s.method==="M-Pesa").reduce((s,x)=>s+x.total,0);
const totalDeni=debts.filter(d=>!d.paid).reduce((s,x)=>s+(x.amount||0),0);
const LangBtn=()=>(<div style={{display:"flex",gap:6}}><button onClick={()=>setLang("en")} style={{padding:"7px 14px",borderRadius:20,border:"none",fontWeight:"bold",background:lang==="en"?"#16a34a":"#e5e7eb",color:lang==="en"?"#fff":"#111"}}>EN</button><button onClick={()=>setLang("sw")} style={{padding:"7px 14px",borderRadius:20,border:"none",fontWeight:"bold",background:lang==="sw"?"#16a34a":"#e5e7eb",color:lang==="sw"?"#fff":"#111"}}>SW</button></div>);
function saveStock(){if(isWorker)return alert("Worker cannot edit stock");if(!name||!qty||!price)return alert("Fill name qty price");const item={name,qty:parseInt(qty),price:parseFloat(price),cost:parseFloat(cost||price)};if(editIndex>=0){const s=[...stock];s[editIndex]=item;setStock(s);setEditIndex(-1)}else setStock([...stock,item]);setName("");setQty("");setPrice("");setCost("")}
function uploadExcel(e){if(isWorker)return alert("Worker cannot edit stock");const file=e.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=(evt)=>{try{const wb=XLSX.read(evt.target.result,{type:"binary"});const ws=wb.Sheets[wb.SheetNames[0]];const rows=XLSX.utils.sheet_to_json(ws);const items=rows.filter(r=>r.name||r.Name).map(r=>({name:String(r.name||r.Name),qty:parseInt(r.qty||r.Qty)||0,price:parseFloat(r.price||r.Price)||0,cost:parseFloat(r.cost||r.Cost)||parseFloat(r.price||r.Price)||0}));if(!items.length)return alert("No items found. Excel columns must be: name, qty, price, cost");setStock(prev=>[...prev,...items]);alert(items.length+" items uploaded to stock!")}catch(err){alert("Excel error: "+err.message)}};reader.readAsBinaryString(file);e.target.value=""}
function startEdit(item,i){if(isWorker)return alert("Worker cannot edit stock");setEditIndex(i);setName(item.name);setQty(item.qty);setPrice(item.price);setCost(item.cost||"");window.scrollTo(0,0)}
function sell(item,idx){if(item.qty<=0)return alert("Out of stock");const u=[...stock];u[idx]={...u[idx],qty:u[idx].qty-1};setStock(u);setSales([...sales,{name:item.name,total:item.price,method:payMethod,date:todayStr}])}
function sellDeni(item,idx){if(item.qty<=0)return alert("Out of stock");if(!deniName)return alert("Type customer name");const u=[...stock];u[idx]={...u[idx],qty:u[idx].qty-1};setStock(u);setDebts([...debts,{customer:deniName,item:item.name,amount:item.price,date:todayStr,paid:false}]);alert("Deni added")}
function addExpense(){if(isWorker)return;if(expName&&expAmt){setExpenses([...expenses,{name:expName,amount:parseFloat(expAmt),date:todayStr}]);setExpName("");setExpAmt("")}}
function addCustomer(){if(custName){setCustomers([...customers,{name:custName,phone:custPhone}]);setCustName("");setCustPhone("")}}
function addWorker(){if(isWorker)return;if(!workerName||!workerPin)return alert("Enter name and PIN");if(workers.some(w=>String(w.pin)===workerPin.trim()))return alert("PIN already used");setWorkers([...workers,{name:workerName.trim(),pin:workerPin.trim(),offDuty:false}]);setWorkerName("");setWorkerPin("")}
function editWorker(i){let n=prompt("Worker name",workers[i].name);if(!n)return;let p=prompt("Worker PIN",workers[i].pin);if(!p||p.length<4)return alert("PIN 4+ numbers");setWorkers(workers.map((w,j)=>j===i?{...w,name:n.trim(),pin:p.trim()}:w));alert("Saved")}
function dutyWorker(i){let l=workers.map((w,j)=>j===i?{...w,offDuty:!w.offDuty}:w);setWorkers(l);alert(l[i].name+(l[i].offDuty?" OFF DUTY":" ON DUTY"))}
function deleteWorker(i){if(confirm("Delete "+workers[i].name+"?"))setWorkers(workers.filter((w,j)=>j!==i))}
const inp={width:"100%",padding:12,marginBottom:8,borderRadius:8,border:"1px solid #ddd",boxSizing:"border-box",background:"#ffffff",color:"#111111"};
const btn={width:"100%",padding:12,background:"#16a34a",color:"#fff",border:"none",borderRadius:8,fontWeight:"bold"};
const allNav=[["dashboard","🏠 "+t.dashboard],["stock","📦 "+t.stock],["sales","🛒 "+t.sales],["deni","💳 "+t.deni],["expenses","💸 "+t.expenses],["customers","👥 "+t.customers],["workers","👷 "+t.workers]];
const nav=isWorker?allNav.filter(([p])=>p!=="expenses"&&p!=="workers"):allNav;
if(locked)return(<div style={{maxWidth:500,margin:"0 auto",padding:
