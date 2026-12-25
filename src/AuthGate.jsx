import { useEffect, useState } from 'react'
import { supabase } from '../supabase.js'

const ADMIN = 'hancoxmor57@gmail.com'
const box = {maxWidth:420,margin:'40px auto',padding:24,fontFamily:'sans-serif',background:'#fff',borderRadius:16,boxShadow:'0 4px 24px #0002'}
const inp = {width:'100%',padding:12,margin:'6px 0',border:'1px solid #ccc',borderRadius:10,boxSizing:'border-box'}
const btn = {width:'100%',padding:13,marginTop:10,background:'#0a7a42',color:'#fff',border:0,borderRadius:10,fontWeight:'bold',cursor:'pointer'}

export default function AuthGate({ children }) {
  const [user,setUser]=useState(null)
  const [profile,setProfile]=useState(null)
  const [loading,setLoading]=useState(true)
  const [mode,setMode]=useState('login')
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [shop,setShop]=useState('')
  const [phone,setPhone]=useState('')
  const [msg,setMsg]=useState('')
  const [users,setUsers]=useState([])
  const [showAdmin,setShowAdmin]=useState(false)

  async function loadProfile(u){
    if(!u){setProfile(null);setLoading(false);return}
    let {data}=await supabase.from('profiles').select('*').eq('id',u.id).single()
    if(!data){
      const ins={id:u.id,email:u.email,shop_name:u.user_metadata?.shop_name||'',phone:u.user_metadata?.phone||'',is_admin:u.email.toLowerCase()===ADMIN}
      const r=await supabase.from('profiles').insert(ins).select().single()
      data=r.data
    }
    setProfile(data);setLoading(false)
  }

  useEffect(()=>{
    supabase.auth.getSession().then(({data})=>{setUser(data.session?.user||null);loadProfile(data.session?.user||null)})
    const {data:lis}=supabase.auth.onAuthStateChange((_e,s)=>{setUser(s?.user||null);loadProfile(s?.user||null)})
    return ()=>lis.subscription.unsubscribe()
  },[])

  async function submit(e){
    e.preventDefault();setMsg('Please wait...')
    if(mode==='register'){
      const {error}=await supabase.auth.signUp({email,password,options:{data:{shop_name:shop,phone}}})
      setMsg(error?error.message:'Account created. Now login.')
      if(!error) setMode('login')
    }else{
      const {error}=await supabase.auth.signInWithPassword({email,password})
      setMsg(error?error.message:'')
    }
  }

  async function loadUsers(){
    const {data}=await supabase.from('profiles').select('*').order('created_at',{ascending:false})
    setUsers(data||[]);setShowAdmin(true)
  }

  async function activate(id){
    const paid=new Date(Date.now()+30*24*60*60*1000).toISOString()
    await supabase.from('profiles').update({paid_until:paid}).eq('id',id)
    loadUsers();alert('Activated 30 days')
  }

  if(loading) return <div style={box}>Loading Biashara Manager...</div>

  if(!user) return (
    <div style={box}>
      <h2>Biashara Manager</h2>
      <p>{mode==='login'?'Login to your shop':'Create shop account, 7 days free trial'}</p>
      <form onSubmit={submit}>
        {mode==='register' && <>
          <input style={inp} placeholder="Shop name" value={shop} onChange={e=>setShop(e.target.value)} required />
          <input style={inp} placeholder="Phone e.g. 0712345678" value={phone} onChange={e=>setPhone(e.target.value)} required />
        </>}
        <input style={inp} type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required />
        <input style={inp} type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required />
        <button style={btn}>{mode==='login'?'Login':'Register Free'}</button>
      </form>
      {msg && <p>{msg}</p>}
      <p style={{textAlign:'center'}}>
        {mode==='login'
          ? <>New here? <a href="#" onClick={e=>{e.preventDefault();setMode('register')}}>Register</a></>
          : <>Have account? <a href="#" onClick={e=>{e.preventDefault();setMode('login')}}>Login</a></>}
      </p>
    </div>
  )

  const isAdmin = profile?.is_admin || user.email.toLowerCase()===ADMIN
  const now = Date.now()
  const active = isAdmin || (profile?.trial_ends && new Date(profile.trial_ends).getTime()>now) || (profile?.paid_until && new Date(profile.paid_until).getTime()>now)

  if(!active) return (
    <div style={box}>
      <h2>Trial Ended</h2>
      <p>Pay <b>KES 1000</b> for 1 month via M-Pesa to:</p>
      <h3>0728613573</h3>
      <p>Then send payment message to same number on WhatsApp. Admin will activate your account: <b>{user.email}</b></p>
      <button style={btn} onClick={()=>loadProfile(user)}>I Have Paid, Check Again</button>
      <button style={{...btn,background:'#666'}} onClick={()=>supabase.auth.signOut()}>Logout</button>
    </div>
  )

  return (
    <div>
      <div style={{display:'flex',gap:8,justifyContent:'flex-end',padding:8,background:'#0a7a42'}}>
        {isAdmin && <button onClick={loadUsers}>Admin Users</button>}
        <span style={{color:'#fff',fontSize:13}}>{user.email}</span>
        <button onClick={()=>supabase.auth.signOut()}>Logout</button>
      </div>
      {showAdmin && isAdmin && (
        <div style={{padding:16,fontFamily:'sans-serif',background:'#f4f4f4'}}>
          <h3>All Users <button onClick={()=>setShowAdmin(false)}>Close</button></h3>
          {users.map(u=>(
            <div key={u.id} style={{background:'#fff',padding:10,marginBottom:8,borderRadius:10}}>
              <b>{u.shop_name||'-'}</b> | {u.email} | {u.phone||'-'}<br/>
              Trial: {u.trial_ends?new Date(u.trial_ends).toLocaleDateString():'-'} |
              Paid until: {u.paid_until?new Date(u.paid_until).toLocaleDateString():'Not paid'}
              <br/><button style={{marginTop:6}} onClick={()=>activate(u.id)}>Activate 30 Days</button>
            </div>
          ))}
        </div>
      )}
      {children}
    </div>
  )
}