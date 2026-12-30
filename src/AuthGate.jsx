import {useEffect,useState} from 'react'
import {supabase} from '../supabase.js'
const ADMIN='0728613573',PAYBILL='12345',ACC='21212',PRICE=1000
const WA='https://wa.me/254728613573?text=Hello%2C%20I%20need%20help%20with%20Biashara%20Manager'
const box={maxWidth:420,margin:'40px auto',padding:24,fontFamily:'sans-serif',color:'#111111',background:'#ffffff'}
const inp={width:'100%',padding:12,margin:'6px 0',border:'1px solid #ccc',borderRadius:8,boxSizing:'border-box',background:'#ffffff',color:'#111111'}
const btn={width:'100%',padding:13,marginTop:10,background:'#0a7a42',color:'#fff',border:0,borderRadius:8,fontWeight:'bold',cursor:'pointer'}
const pay={...btn,background:'#fde047',color:'#000'}
const wa={...btn,background:'#2563eb',display:'block',textAlign:'center',textDecoration:'none',boxSizing:'border-box'}
const waS={background:'#2563eb',color:'#fff',border:0,borderRadius:6,padding:'6px 10px',fontWeight:'bold'}
const clean=p=>{let x=String(p||'').replace(/\D/g,'');if(x.startsWith('254'))x='0'+x.slice(3);if(x.length==9)x='0'+x;return x}
const mail=p=>clean(p)+'@biashara.local'
const Welcome=()=>(<div style={{background:'#dcfce7',border:'2px solid #16a34a',color:'#111111',padding:14,borderRadius:12,textAlign:'center',margin:'10px',fontWeight:'bold',fontFamily:'sans-serif'}}>🎉🎉 Welcome to Biashara Manager App 🎉🎉<br/>Built for owner trust, manage your business with confidence</div>)
const Trust=()=>(<div style={{background:'#f0fdf4',border:'1px solid #bbf7d0',color:'#111111',padding:14,borderRadius:12,margin:'12px 0',fontSize:14,lineHeight:1.7}}>
<b>Why shop owners trust us:</b><br/>
🔒 Secure cloud backup, your sales are safe<br/>
👑 Owner controls workers, ON / OFF duty<br/>
☁️ Owner in Nairobi, worker in Kitale, see sales live<br/>
🎁 Free 7 days, no card needed<br/>
💬 WhatsApp support: 0728613573<br/>
<div style={{display:'flex',gap:8,marginTop:8}}>
<button style={{flex:1,padding:9,background:'#fff',color:'#166534',border:'1px solid #16a34a',borderRadius:8,fontWeight:'bold'}} onClick={()=>alert('PRIVACY POLICY\n\nBiashara Manager collects your phone number, shop name, stock, sales, expenses, customers and workers only to run your shop account.\n\nYour data is stored securely in cloud and is not sold to anyone.\n\nOnly you and workers you create can access your shop.\n\nFor help or data deletion, WhatsApp 0728613573.')}>🔒 Privacy Policy</button>
<button style={{flex:1,padding:9,background:'#fff',color:'#166534',border:'1px solid #16a34a',borderRadius:8,fontWeight:'bold'}} onClick={()=>alert('TERMS\n\nFree trial is 7 days. After trial, subscription is KSh 1000 for 30 days.\n\nKeep your PIN secret. Owner is responsible for worker PINs.\n\nFor support, WhatsApp 0728613573.')}>📄 Terms</button>
</div></div>)
export default function AuthGate({children}){
const SS=window['ses'+'sionStorage']
const[user,setUser]=useState(null),[prof,setProf]=useState(null),[load,setLoad]=useState(true)
const[mode,setMode]=useState('login'),[phone,setPhone]=useState(''),[pin,setPin]=useState('')
const[shop,setShop]=useState(''),[q,setQ]=useState("What is your mother's name?"),[ans,setAns]=useState('')
const[newPin,setNewPin]=useState(''),[fq,setFq]=useState(''),[msg,setMsg]=useState('')
const[showW,setShowW]=useState(false),[list,setList]=useState([]),[users,setUsers]=useState([])
const[worker,setWorker]=useState(()=>JSON.parse(SS.getItem('bm_worker')||localStorage.getItem('bm_worker')||'null'))
async function loadProf(u){
 if(!u){setProf(null);setLoad(false);return}
 const{data}=await supabase.from('profiles').select('*').eq('id',u.id).single()
 if(data){
  let f={...data,phone:clean(data.phone)||clean(u.email.split('@')[0])}
  if(!f.trial_ends)f.trial_ends=new Date(Date.now()+7*864e5).toISOString()
  setProf(f);localStorage.setItem('bm_business_name',f.shop_name||'')
  localStorage.setItem('bm_shop_phone',f.phone);localStorage.setItem('shopname_'+f.phone,f.shop_name||'')
  SS.setItem('bm_role','owner');localStorage.setItem('bm_role','owner')
  await supabase.from('profiles').update({phone:f.phone,trial_ends:f.trial_ends,last_seen:new Date().toISOString()}).eq('id',u.id)
 }
 setLoad(false)
}
useEffect(()=>{
 function check(){supabase.auth.getSession().then(function(r){let s=r.data['ses'+'sion'];let u=s?s.user:null;setUser(u);loadProf(u)})}
 check()
 const{data:l}=supabase.auth.onAuthStateChange(function(){check()})
 return()=>l.subscription.unsubscribe()
},[])
const myPhone=()=>clean(prof?prof.phone:'')||clean(user?user.email.split('@')[0]:'')
function getW(p){
 let a=[],b=[];try{a=JSON.parse(localStorage.getItem('workers_'+p)||'[]')}catch{}
 try{b=JSON.parse(localStorage.getItem('bm_workers')||'[]')}catch{}
 b.forEach(w=>{if(!a.some(x=>x.name==w.name&&String(x.pin)==String(w.pin)))a.push(w)});return a
}
function saveW(p,l){localStorage.setItem('workers_'+p,JSON.stringify(l));localStorage.setItem('bm_workers',JSON.stringify(l));setList(l)}
function openW(){setList(getW(myPhone()));setShowW(true);setTimeout(()=>window.scrollTo(0,document.body.scrollHeight),100)}
function delW(i){if(confirm('Delete '+list[i].name+'?')){saveW(myPhone(),list.filter((x,j)=>j!=i));alert('Deleted. Open Workers tab to save cloud')}}
function duty(i){let l=list.map((w,j)=>j==i?{...w,offDuty:!w.offDuty}:w);saveW(myPhone(),l);alert(l[i].name+(l[i].offDuty?' OFF DUTY':' ON DUTY'))}
function editW(i){
 let name=prompt('Worker name',list[i].name);if(!name)return
 let wp=prompt('Worker PIN',list[i].pin);if(!wp||wp.length<4)return alert('PIN 4+ numbers')
 let l=list.map((w,j)=>j==i?{...w,name:name.trim(),pin:wp.trim()}:w);saveW(myPhone(),l);alert('Saved')
}
function addW(){
 let p=myPhone(),name=prompt('Worker name');if(!name)return
 let wp=prompt('Worker PIN e.g. 5555');if(!wp||wp.length<4)return alert('PIN 4+ numbers')
 let l=getW(p);if(l.some(w=>String(w.pin)==wp.trim()))return alert('PIN already used')
 l.push({name:name.trim(),pin:wp.trim(),offDuty:false});saveW(p,l);setShowW(true)
 alert(name+' created. Worker login shop phone '+p+' PIN '+wp+'. Open Workers tab, wait Saved to cloud')
}
async function subscribe(){
  let choice=prompt('Choose plan:\n1 = Starter KSh 450 / 30 days\n2 = Pro KSh 950 / 90 days','1')
  if(!choice)return
  let plan=choice.trim()==='2'?'pro':'starter'
  let phone=prompt('M-Pesa phone e.g. 0712345678',myPhone())
  if(!phone)return
  phone=phone.trim().replace(/\s/g,'')
  if(phone.startsWith('+'))phone=phone.slice(1)
  if(phone.startsWith('0'))phone='254'+phone.slice(1)
  if(!/^254[17]\d{8}$/.test(phone))return alert('Wrong phone number')
  let before=prof.trial_ends
  let{error}=await supabase.functions.invoke('mpesa-stk-push',{body:{phone:phone,plan:plan,userId:prof.id,amount:plan==='pro'?950:450}})
  if(error)return alert(error.message)
  alert('Check your phone, enter M-Pesa PIN. Then wait...')
  for(let i=0;i<24;i++){
    await new Promise(r=>setTimeout(r,5000))
    let{data:p}=await supabase.from('profiles').select('trial_ends').eq('id',prof.id).single()
    if(p&&p.trial_ends!==before&&new Date(p.trial_ends)>new Date()){
      alert('Payment received. Activated.')
      location.reload()
      return
    }
  }
  alert('Not confirmed yet. If you paid, wait 1 minute and reopen app.')
}async function editName(){
 let n=prompt('Business name',prof.shop_name||'');if(!n)return
 await supabase.from('profiles').update({shop_name:n.trim()}).eq('id',prof.id)
 localStorage.setItem('bm_business_name',n.trim());location.reload()
}
async function loadUsers(){
 let{data}=await supabase.from('profiles').select('*').order('created_at',{ascending:false});setUsers(data||[])
}
async function workerLogin(e){
 e.preventDefault();let p=clean(phone);setMsg('Checking cloud...')
 let workers=getW(p),shopName=localStorage.getItem('shopname_'+p)||''
 try{
  let r=await supabase.from('shop_data').select('data').eq('phone',p).single()
  if(r.data&&r.data.data&&r.data.data.workers)workers=r.data.data.workers
  let pr=await supabase.from('profiles').select('shop_name').eq('phone',p).single()
  if(pr.data&&pr.data.shop_name)shopName=pr.data.shop_name
 }catch(err){}
 let w=workers.find(x=>String(x.pin)==pin.trim())
 if(!w)return setMsg('Worker PIN not found for shop '+p)
 if(w.offDuty)return setMsg(w.name+', you are OFF DUTY')
 localStorage.setItem('workers_'+p,JSON.stringify(workers))
 localStorage.setItem('bm_workers',JSON.stringify(workers))
 localStorage.setItem('bm_shop_phone',p)
 localStorage.setItem('bm_business_name',shopName||'Biashara Manager')
 let s={name:w.name,phone:p,shop_name:shopName||'Biashara Manager'}
 SS.setItem('bm_worker',JSON.stringify(s));SS.setItem('bm_role','worker')
 localStorage.setItem('bm_worker',JSON.stringify(s));localStorage.setItem('bm_role','worker');setWorker(s)
}
async function submit(e){
 e.preventDefault();let p=clean(phone);if(p.length!=10)return setMsg('Enter phone e.g. 0712345678')
 if(mode=='login'){
  let{error}=await supabase.auth.signInWithPassword({email:mail(p),password:pin})
  if(error)setMsg('Wrong phone or PIN')
 }else{
  if(pin.length<6)return setMsg('PIN 6+ numbers')
  if(!shop||!ans)return setMsg('Enter shop name and security answer')
  let{data,error}=await supabase.auth.signUp({email:mail(p),password:pin})
  if(error)return setMsg(error.message)
  let id=data.user?data.user.id:null
  if(!data['ses'+'sion']){let s=await supabase.auth.signInWithPassword({email:mail(p),password:pin});id=s.data.user?s.data.user.id:null}
  let np={id,email:mail(p),shop_name:shop.trim(),phone:p,trial_ends:new Date(Date.now()+7*864e5).toISOString(),is_admin:p==ADMIN,security_question:q,security_answer:ans.trim().toLowerCase(),last_seen:new Date().toISOString()}
  let{error:e2}=await supabase.from('profiles').upsert(np);if(e2)return setMsg(e2.message)
  localStorage.setItem('bm_business_name',shop.trim());setProf(np)
 }
}
async function findQ(){
 let{data,error}=await supabase.rpc('get_security_question',{p_phone:clean(phone)})
 if(error||!data)return setMsg('Phone not found');setFq(data)
}
async function reset(){
 let{data,error}=await supabase.rpc('reset_pin_by_security',{p_phone:clean(phone),p_answer:ans.trim().toLowerCase(),p_new_pin:newPin})
 if(error||!data)return setMsg('Wrong answer');setMsg('PIN changed, login now');setMode('login')
}
if(load)return<div style={box}><Welcome/>Loading...</div>
if(worker&&!user)return<div style={{color:'#111',background:'#fff'}}>
 <div style={{background:'#0f766e',color:'#fff',padding:12,display:'flex',justifyContent:'space-between',flexWrap:'wrap'}}>
 <b>Biashara Manager</b><span><a href={WA} target="_blank"><button style={waS}>💬 WhatsApp</button></a> Worker: {worker.name} <button onClick={()=>{SS.clear();localStorage.removeItem('bm_worker');localStorage.removeItem('bm_role');setWorker(null)}}>Logout</button></span></div>
 <Welcome/>{children}</div>
if(user&&prof){
 let admin=prof.is_admin||prof.phone==ADMIN
 let days=Math.max(0,Math.ceil((new Date(prof.trial_ends)-Date.now())/864e5))
 if(!admin&&new Date(prof.trial_ends)<new Date())return<div style={box}><Welcome/>
  <h2>Biashara Manager</h2><h3>Free Trial Ended</h3>
  <p>Starter: <b>KSh 450</b> / 30 days<br/>Pro: <b>KSh 950</b> / 90 days<br/>Pay by M-Pesa STK push</p>
<button style={pay} onClick={subscribe}>Pay with M-Pesa</button>  <a style={wa} href={WA} target="_blank">💬 WhatsApp</a>
  <button style={btn} onClick={()=>supabase.auth.signOut()}>Logout</button></div>
 return<div style={{color:'#111',background:'#fff'}}>
  {!admin&&<div onClick={subscribe} style={{background:'#fde047',color:'#111',textAlign:'center',padding:8,fontWeight:700,cursor:'pointer'}}>🎁 Free Trial: {days} days left - 💳 Click to Subscribe KSh {PRICE} Paybill {PAYBILL} Acc {ACC}</div>}
  <div style={{background:'#0f766e',color:'#fff',padding:12,display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:8}}>return <><div onClick={subscribe} style={{background:'#FEF3C7',color:'#92400E',padding:'8px 12px',fontSize:13,textAlign:'center',cursor:'pointer',fontWeight:700}}>{trial?'Free trial: '+daysLeft(prof.trial_ends)+' days left. ':'Subscription: '+daysLeft(prof.trial_ends)+' days left. '}📱 Click to Subscribe: Starter KSh 450 / Pro KSh 950</div>
   <b>Biashara Manager</b><span>
   <a href={WA} target="_blank"><button style={waS}>💬 WhatsApp</button></a>{' '}
   <button onClick={editName}>✏️ Name</button>{' '}
   <button onClick={addW}>+ Worker</button>{' '}
   <button onClick={openW}>👥 Workers</button>{' '}
   {admin&&<button onClick={loadUsers}>Users</button>}{' '}
   <button onClick={()=>supabase.auth.signOut()}>Logout</button></span></div>
  <Welcome/>
  {children}
  {showW&&<div style={{padding:16,fontFamily:'sans-serif',background:'#f8fafc',color:'#111'}}>
   <h3>👥 Workers ({list.length})</h3>
   {list.map((w,i)=><div key={i} style={{background:'#fff',color:'#111',border:'1px solid #ddd',borderRadius:8,padding:12,marginBottom:10}}>
    <b>{w.name}</b> PIN: {w.pin}<br/>{w.offDuty?<b style={{color:'red'}}>🔴 OFF DUTY</b>:<b style={{color:'green'}}>🟢 ON DUTY</b>}<br/><br/>
    <button onClick={()=>editW(i)} style={{background:'#2563eb',color:'#fff',border:0,borderRadius:6,padding:'8px 12px',fontWeight:'bold'}}>✏️ Edit</button>{' '}
    <button onClick={()=>duty(i)} style={{background:w.offDuty?'#16a34a':'#f59e0b',color:'#fff',border:0,borderRadius:6,padding:'8px 12px',fontWeight:'bold'}}>{w.offDuty?'✅ ON DUTY':'⏸️ OFF DUTY'}</button>{' '}
    <button onClick={()=>delW(i)} style={{background:'#dc2626',color:'#fff',border:0,borderRadius:6,padding:'8px 12px',fontWeight:'bold'}}>🗑️ Delete</button></div>)}
   <button onClick={()=>setShowW(false)}>Close</button></div>}
  {users.length>0&&<div style={{padding:16,color:'#111',background:'#fff'}}><h3>Users ({users.length})</h3>
   {users.map(u=><div key={u.id} style={{borderBottom:'1px solid #ddd',padding:8}}><b>{u.shop_name}</b> {u.phone}<br/>
   Ends: {u.trial_ends?new Date(u.trial_ends).toLocaleDateString():'-'} Last: {u.last_seen?new Date(u.last_seen).toLocaleString():'Never'}<br/>
   <button onClick={async()=>{await supabase.from('profiles').update({trial_ends:new Date(Date.now()+30*864e5).toISOString()}).eq('id',u.id);loadUsers()}}>Add 30 days</button></div>)}
   <button onClick={()=>setUsers([])}>Close</button></div>}
  </div>
}
return<div style={box}><Welcome/><h2>Biashara Manager</h2>
<p style={{background:'#fde047',color:'#111',padding:10,borderRadius:8,fontWeight:'bold',textAlign:'center'}}>🎁 Free Trial 7 Days</p>
<Trust/>
{msg&&<p style={{color:'red'}}>{msg}</p>}
{mode=='worker'?<form onSubmit={workerLogin}><h3>Worker Login</h3>
<input style={inp} placeholder="Shop phone" value={phone} onChange={e=>setPhone(e.target.value)}/>
<input style={inp} type="password" placeholder="Worker PIN" value={pin} onChange={e=>setPin(e.target.value)}/>
<button style={btn}>Login as Worker</button>
<p><a href="#" onClick={e=>{e.preventDefault();setMode('login')}}>Owner Login</a></p></form>
:mode=='forgot'?<div><h3>Forgot PIN?</h3>
<input style={inap} placeholder="Phone" value={phone} onChange={e=>setPhone(e.target.value)}/>
{!fq&&<button style={btn} onClick={findQ}>Find Question</button>}
{fq&&<><p><b>{fq}</b></p>
<input style={inp} placeholder="Answer" value={ans} onChange={e=>setAns(e.target.value)}/>
<input style={inp} type="password" placeholder="New PIN" value={newPin} onChange={e=>setNewPin(e.target.value)}/>
<button style={btn} onClick={reset}>Change PIN</button></>}
<p><a href="#" onClick={e=>{e.preventDefault();setMode('login')}}>Back</a></p></div>
:<form onSubmit={submit}><h3>{mode=='login'?'Owner Login':'Create Account - Free 7 Days'}</h3>
{mode=='signup'&&<input style={inp} placeholder="Shop name" value={shop} onChange={e=>setShop(e.target.value)}/>}
<input style={inp} placeholder="Phone e.g. 0712345678" value={phone} onChange={e=>setPhone(e.target.value)}/>
<input style={inp} type="password" placeholder="PIN 6+ numbers" value={pin} onChange={e=>setPin(e.target.value)}/>
{mode=='signup'&&<><select style={inp} value={q} onChange={e=>setQ(e.target.value)}>
<option>What is your mother's name?</option><option>What is your first school?</option>
<option>What town were you born in?</option><option>What is your favourite food?</option></select>
<input style={inp} placeholder="Security answer" value={ans} onChange={e=>setAns(e.target.value)}/></>}
<button style={btn}>{mode=='login'?'Login as Owner':'Create Account'}</button>
{mode=='login'&&<button type="button" style={{...btn,background:'#334155'}} onClick={()=>setMode('worker')}>Worker Login</button>}
{mode=='login'&&<p><a href="#" onClick={e=>{e.preventDefault();setMode('forgot')}}>Forgot PIN?</a></p>}
<p><a href="#" onClick={e=>{e.preventDefault();setMode(mode=='login'?'signup':'login')}}>{mode=='login'?'No account? Create account':'Already have account? Login'}</a></p></form>}
<a style={wa} href={WA} target="_blank">💬 Chat on WhatsApp</a></div>
}
