import { useEffect, useState } from 'react'
import { supabase } from '../supabase.js'

const ADMIN_PHONE = '0728613573'
const box = {maxWidth:420,margin:'40px auto',padding:24,fontFamily:'sans-serif'}
const inp = {width:'100%',padding:12,margin:'6px 0',border:'1px solid #ccc',borderRadius:8,boxSizing:'border-box'}
const btn = {width:'100%',padding:13,marginTop:10,background:'#0a7a42',color:'#fff',border:0,borderRadius:8,fontWeight:'bold',cursor:'pointer'}

function cleanPhone(p){
  let x = (p||'').replace(/\D/g,'')
  if(x.startsWith('254')) x = '0' + x.slice(3)import { useEffect, useState } from 'react'
import { supabase } from '../supabase.js'

const ADMIN_PHONE = '0728613573'
const box = {maxWidth:420,margin:'40px auto',padding:24,fontFamily:'sans-serif'}
const inp = {width:'100%',padding:12,margin:'6px 0',border:'1px solid #ccc',borderRadius:8,boxSizing:'border-box'}
const btn = {width:'100%',padding:13,marginTop:10,background:'#0a7a42',color:'#fff',border:0,borderRadius:8,fontWeight:'bold',cursor:'pointer'}

function cleanPhone(p){
  let x = (p||'').replace(/\D/g,'')
  if(x.startsWith('254')) x = '0' + x.slice(3)
  if(x.length===9 && (x[0]==='7' || x[0]==='1')) x = '0' + x
  return x
}
const fakeEmail = p => cleanPhone(p) + '@biashara.local'

export default function AuthGate({ children }) {
  const [user,setUser]=useState(null)
  const [profile,setProfile]=useState(null)
  const [loading,setLoading]=useState(true)
  const [mode,setMode]=useState('login')
  const [phone,setPhone]=useState('')
  const [pin,setPin]=useState('')
  const [shop,setShop]=useState('')
  const [question,setQuestion]=useState("What is your mother's name?")
  const [answer,setAnswer]=useState('')
  const [newPin,setNewPin]=useState('')
  const [foundQuestion,setFoundQuestion]=useState('')
  const [msg,setMsg]=useState('')
  const [users,setUsers]=useState([])
  const [showAdmin,setShowAdmin]=useState(false)

  async function loadProfile(u){
    if(!u){ setProfile(null); setLoading(false); return }
    const {data} = await supabase.from('profiles').select('*').eq('id',u.id).single()
    setProfile(data || null)
    if(data) await supabase.from('profiles').update({last_seen:new Date().toISOString()}).eq('id',u.id)
    setLoading(false)
  }

  useEffect(()=>{
    supabase.auth.getSession().then(({data})=>{
      setUser(data.session?.user || null)
      loadProfile(data.session?.user || null)
    })
    const {data:listener} = supabase.auth.onAuthStateChange((_e,session)=>{
      setUser(session?.user || null)
      loadProfile(session?.user || null)
    })
    return ()=>listener.subscription.unsubscribe()
  },[])

  async function loadUsers(){
    const {data} = await supabase.from('profiles').select('*').order('created_at',{ascending:false})
    setUsers(data || [])
    setShowAdmin(true)
  }

  async function submit(e){
    e.preventDefault(); setMsg('')
    const p = cleanPhone(phone)
    if(p.length!==10) return setMsg('Enter a correct phone number e.g. 0728613573')
    if(mode==='login'){
      const {error} = await supabase.auth.signInWithPassword({email:fakeEmail(p),password:pin})
      if(error) setMsg('Wrong phone number or PIN')
    } else {
      if(pin.length<6) return setMsg('PIN must be at least 6 numbers')
      if(!shop.trim()) return setMsg('Enter shop name')
      if(!answer.trim()) return setMsg('Enter security answer')
      const {data,error} = await supabase.auth.signUp({email:fakeEmail(p),password:pin})
      if(error) return setMsg(error.message)
      let uid = data.user?.id
      if(!data.session){
        const s = await supabase.auth.signInWithPassword({email:fakeEmail(p),password:pin})
        uid = s.data.user?.id
      }
      if(uid){
        const trial = new Date(Date.now()+14*24*60*60*1000).toISOString()
        const newProfile = {
          id:uid, email:fakeEmail(p), shop_name:shop.trim(), phone:p,
          trial_ends:trial, is_admin:p===ADMIN_PHONE,
          security_question:question, security_answer:answer.trim().toLowerCase(),
          last_seen:new Date().toISOString()
        }
        const {error:perr} = await supabase.from('profiles').upsert(newProfile)
        if(perr) return setMsg(perr.message)
        setProfile(newProfile)
      }
    }
  }

  async function findQuestion(){
    setMsg(''); const p=cleanPhone(phone)
    const {data,error} = await supabase.rpc('get_security_question',{p_phone:p})
    if(error || !data) return setMsg('Phone number not found')
    setFoundQuestion(data)
  }

  async function resetPin(){
    setMsg('')
    if(newPin.length<6) return setMsg('New PIN must be at least 6 numbers')
    const {data,error} = await supabase.rpc('reset_pin_by_security',{
      p_phone:cleanPhone(phone), p_answer:answer.trim().toLowerCase(), p_new_pin:newPin
    })
    if(error || !data) return setMsg('Wrong security answer')
    setMsg('PIN changed. Now login with new PIN')
    setMode('login'); setPin(''); setFoundQuestion('')
  }

  if(loading) return <div style={box}>Loading...</div>

  if(user && profile){
    const isAdmin = profile.is_admin || profile.phone===ADMIN_PHONE
    const expired = !isAdmin && profile.trial_ends && new Date(profile.trial_ends) < new Date()
    if(expired) return (
      <div style={box}>
        <h2>{profile.shop_name || 'Biashara Manager'}</h2>
        <h3>Subscription Expired</h3>
        <p>Pay <b>KSh 1,000</b> M-Pesa to <b>0728613573</b>, then WhatsApp payment screenshot to same number for 30 days.</p>
        <button style={btn} onClick={()=>supabase.auth.signOut()}>Logout</button>
      </div>
    )
    return (
      <div>
        {!isAdmin && (
          <div onClick={async()=>{
            const c=prompt('DEMO: Pay KSh 1,000 M-Pesa to 0728613573\nEnter M-Pesa code:')
            if(!c||c.trim().length<8) return alert('Enter valid M-Pesa code')
            const end=new Date(Date.now()+30*86400000).toISOString()
            const {error}=await supabase.from('profiles').update({trial_ends:end,approved:true}).eq('id',profile.id)
            if(error) return alert(error.message)
            alert('Activated 30 days!')
            location.reload()
          }} style={{background:'#fde047',color:'#000',textAlign:'center',padding:8,fontSize:13,fontWeight:700,cursor:'pointer',width:'100%',boxSizing:'border-box'}}>
            {profile.trial_ends ? Math.max(0,Math.ceil((new Date(profile.trial_ends)-Date.now())/86400000))+' days left' : 'Active'} - Click to Subscribe KSh 1,000
          </div>
        )}
        <div style={{background:'#0f766e',color:'#fff',padding:'10px 14px',display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap',width:'100%',boxSizing:'border-box'}}>
          <b style={{fontSize:18}}>{profile.shop_name || 'Biashara Manager'}</b>
          <span>
            {isAdmin && <span style={{fontSize:11,opacity:.8}}>Admin </span>}
            {isAdmin && <button onClick={loadUsers}>Users</button>}{' '}
            <button onClick={()=>supabase.auth.signOut()}>Logout</button>
          </span>
        </div>
        {showAdmin && isAdmin && (
          <div style={{padding:16,fontFamily:'sans-serif'}}>
            <h3>Users ({users.length})</h3>
            {users.map(u=>(
              <div key={u.id} style={{borderBottom:'1px solid #ddd',padding:8}}>
                <b>{u.shop_name}</b> - {u.phone}<br/>
                Trial ends: {u.trial_ends ? new Date(u.trial_ends).toLocaleDateString() : '-'}<br/>
                Last seen: {u.last_seen ? new Date(u.last_seen).toLocaleString() : 'Never'}<br/>
                <button onClick={async()=>{
                  const d=new Date(Date.now()+30*24*60*60*1000).toISOString()
                  await supabase.from('profiles').update({trial_ends:d}).eq('id',u.id)
                  loadUsers()
                }}>Add 30 days</button>
              </div>
            ))}
            <button onClick={()=>setShowAdmin(false)}>Close Admin</button>
          </div>
        )}
        {children}
      </div>
    )
  }

  return (
    <div style={box}>
      <h2>Biashara Manager</h2>
      {msg && <p style={{color:'red'}}>{msg}</p>}
      {mode==='forgot' ? (
        <div>
          <h3>Forgot PIN?</h3>
          <input style={inp} placeholder="Phone number" value={phone} onChange={e=>setPhone(e.target.value)} />
          {!foundQuestion && <button style={btn} onClick={findQuestion}>Find My Question</button>}
          {foundQuestion && (
            <>
              <p><b>{foundQuestion}</b></p>
              <input style={inp} placeholder="Your answer" value={answer} onChange={e=>setAnswer(e.target.value)} />
              <input style={inp} type="password" inputMode="numeric" placeholder="New PIN (6+ numbers)" value={newPin} onChange={e=>setNewPin(e.target.value)} />
              <button style={btn} onClick={resetPin}>Change PIN</button>
            </>
          )}
          <p><a href="#" onClick={e=>{e.preventDefault();setMode('login')}}>Back to Login</a></p>
        </div>
      ) : (
        <form onSubmit={submit}>
          <h3>{mode==='login' ? 'Login' : 'Create Account'}</h3>
          {mode==='signup' && <input style={inp} placeholder="Shop name" value={shop} onChange={e=>setShop(e.target.value)} />}
          <input style={inp} placeholder="Phone number e.g. 0728613573" value={phone} onChange={e=>setPhone(e.target.value)} />
          <input style={inp} type="password" inputMode="numeric" placeholder="PIN (6+ numbers)" value={pin} onChange={e=>setPin(e.target.value)} />
          {mode==='signup' && (
            <>
              <select style={inp} value={question} onChange={e=>setQuestion(e.target.value)}>
                <option>What is your mother's name?</option>
                <option>What is your first school?</option>
                <option>What town were you born in?</option>
                <option>What is your favourite food?</option>
              </select>
              <input style={inp} placeholder="Security answer (remember it)" value={answer} onChange={e=>setAnswer(e.target.value)} />
            </>
          )}
          <button style={btn}>{mode==='login' ? 'Login' : 'Create Account'}</button>
          {mode==='login' && <p><a href="#" onClick={e=>{e.preventDefault();setMode('forgot')}}>Forgot PIN?</a></p>}
          <p>
            {mode==='login'
              ? <a href="#" onClick={e=>{e.preventDefault();setMode('signup')}}>No account? Create account</a>
              : <a href="#" onClick={e=>{e.preventDefault();setMode('login')}}>Already have account? Login</a>}
          </p>
        </form>
      )}
    </div>
  )
}
  if(x.length===9 && (x[0]==='7' || x[0]==='1')) x = '0' + x
  return x
}
const fakeEmail = p => cleanPhone(p) + '@biashara.local'

export default function AuthGate({ children }) {
  const [user,setUser]=useState(null)
  const [profile,setProfile]=useState(null)
  const [loading,setLoading]=useState(true)
  const [mode,setMode]=useState('login')
  const [phone,setPhone]=useState('')
  const [pin,setPin]=useState('')
  const [shop,setShop]=useState('')
  const [question,setQuestion]=useState("What is your mother's name?")
  const [answer,setAnswer]=useState('')
  const [newPin,setNewPin]=useState('')
  const [foundQuestion,setFoundQuestion]=useState('')
  const [msg,setMsg]=useState('')
  const [users,setUsers]=useState([])
  const [showAdmin,setShowAdmin]=useState(false)

  async function loadProfile(u){
    if(!u){ setProfile(null); setLoading(false); return }
    const {data} = await supabase.from('profiles').select('*').eq('id',u.id).single()
    setProfile(data || null)
    if(data) await supabase.from('profiles').update({last_seen:new Date().toISOString()}).eq('id',u.id)
    setLoading(false)
  }

  useEffect(()=>{
    supabase.auth.getSession().then(({data})=>{
      setUser(data.session?.user || null)
      loadProfile(data.session?.user || null)
    })
    const {data:listener} = supabase.auth.onAuthStateChange((_e,session)=>{
      setUser(session?.user || null)
      loadProfile(session?.user || null)
    })
    return ()=>listener.subscription.unsubscribe()
  },[])

  async function loadUsers(){
    const {data} = await supabase.from('profiles').select('*').order('created_at',{ascending:false})
    setUsers(data || [])
    setShowAdmin(true)
  }

  async function submit(e){
    e.preventDefault(); setMsg('')
    const p = cleanPhone(phone)
    if(p.length!==10) return setMsg('Enter a correct phone number e.g. 0728613573')
    if(mode==='login'){
      const {error} = await supabase.auth.signInWithPassword({email:fakeEmail(p),password:pin})
      if(error) setMsg('Wrong phone number or PIN')
    } else {
      if(pin.length<6) return setMsg('PIN must be at least 6 numbers')
      if(!shop.trim()) return setMsg('Enter shop name')
      if(!answer.trim()) return setMsg('Enter security answer')
      const {data,error} = await supabase.auth.signUp({email:fakeEmail(p),password:pin})
      if(error) return setMsg(error.message)
      let uid = data.user?.id
      if(!data.session){
        const s = await supabase.auth.signInWithPassword({email:fakeEmail(p),password:pin})
        uid = s.data.user?.id
      }
      if(uid){
        const trial = new Date(Date.now()+14*24*60*60*1000).toISOString()
        const {error:perr} = await supabase.from('profiles').upsert({
          id:uid, email:fakeEmail(p), shop_name:shop.trim(), phone:p,
          trial_ends:trial, is_admin:p===ADMIN_PHONE,
          security_question:question, security_answer:answer.trim().toLowerCase(),
          last_seen:new Date().toISOString()
        })
        if(perr) setMsg(perr.message)
      }
    }
  }

  async function findQuestion(){
    setMsg(''); const p=cleanPhone(phone)
    const {data,error} = await supabase.rpc('get_security_question',{p_phone:p})
    if(error || !data) return setMsg('Phone number not found')
    setFoundQuestion(data)
  }

  async function resetPin(){
    setMsg('')
    if(newPin.length<6) return setMsg('New PIN must be at least 6 numbers')
    const {data,error} = await supabase.rpc('reset_pin_by_security',{
      p_phone:cleanPhone(phone), p_answer:answer.trim().toLowerCase(), p_new_pin:newPin
    })
    if(error || !data) return setMsg('Wrong security answer')
    setMsg('PIN changed. Now login with new PIN')
    setMode('login'); setPin(''); setFoundQuestion('')
  }

  if(loading) return <div style={box}>Loading...</div>

  if(user && profile){
    const isAdmin = profile.is_admin || profile.phone===ADMIN_PHONE
    const expired = !isAdmin && profile.trial_ends && new Date(profile.trial_ends) < new Date()
    if(expired) return (
      <div style={box}>
        <h2>Subscription Expired</h2>
        <p>Pay <b>KSh 1,000</b> M-Pesa to <b>0728613573</b>, then WhatsApp payment screenshot to same number for 30 days.</p>
        <button style={btn} onClick={()=>supabase.auth.signOut()}>Logout</button>
      </div>
    )
    return (
      <div>
        {!isAdmin && (
          <div onClick={async()=>{
            const c=prompt('DEMO: Pay KSh 1,000 M-Pesa to 0728613573\nEnter M-Pesa code:')
            if(!c||c.trim().length<8) return alert('Enter valid M-Pesa code')
            const end=new Date(Date.now()+30*86400000).toISOString()
            const {error}=await supabase.from('profiles').update({trial_ends:end,approved:true}).eq('id',profile.id)
            if(error) return alert(error.message)
            alert('Activated 30 days!')
            location.reload()
          }} style={{background:'#fde047',color:'#000',textAlign:'center',padding:8,fontSize:13,fontWeight:700,cursor:'pointer',width:'100%',boxSizing:'border-box'}}>
            {profile.trial_ends ? Math.max(0,Math.ceil((new Date(profile.trial_ends)-Date.now())/86400000))+' days left' : 'Active'} - Click to Subscribe KSh 1,000
          </div>
        )}
        <div style={{background:'#0f766e',color:'#fff',padding:'10px 14px',display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap',width:'100%',boxSizing:'border-box'}}>
          <b>{profile.shop_name||'Biashara Manager'} {profile.phone?'('+profile.phone+')':''}</b>
          <span>
            <span style={{fontSize:11,opacity:.8}}>{isAdmin?'Admin':profile.email}</span>{' '}
            {isAdmin && <button onClick={loadUsers}>Users</button>}{' '}
            <button onClick={()=>supabase.auth.signOut()}>Logout</button>
          </span>
        </div>
        {showAdmin && isAdmin && (
          <div style={{padding:16,fontFamily:'sans-serif'}}>
            <h3>Users ({users.length})</h3>
            {users.map(u=>(
              <div key={u.id} style={{borderBottom:'1px solid #ddd',padding:8}}>
                <b>{u.shop_name}</b> - {u.phone}<br/>
                Trial ends: {u.trial_ends ? new Date(u.trial_ends).toLocaleDateString() : '-'}<br/>
                Last seen: {u.last_seen ? new Date(u.last_seen).toLocaleString() : 'Never'}<br/>
                <button onClick={async()=>{
                  const d=new Date(Date.now()+30*24*60*60*1000).toISOString()
                  await supabase.from('profiles').update({trial_ends:d}).eq('id',u.id)
                  loadUsers()
                }}>Add 30 days</button>
              </div>
            ))}
            <button onClick={()=>setShowAdmin(false)}>Close Admin</button>
          </div>
        )}
        {children}
      </div>
    )
  }

  return (
    <div style={box}>
      <h2>Biashara Manager</h2>
      {msg && <p style={{color:'red'}}>{msg}</p>}
      {mode==='forgot' ? (
        <div>
          <h3>Forgot PIN?</h3>
          <input style={inp} placeholder="Phone number" value={phone} onChange={e=>setPhone(e.target.value)} />
          {!foundQuestion && <button style={btn} onClick={findQuestion}>Find My Question</button>}
          {foundQuestion && (
            <>
              <p><b>{foundQuestion}</b></p>
              <input style={inp} placeholder="Your answer" value={answer} onChange={e=>setAnswer(e.target.value)} />
              <input style={inp} type="password" inputMode="numeric" placeholder="New PIN (6+ numbers)" value={newPin} onChange={e=>setNewPin(e.target.value)} />
              <button style={btn} onClick={resetPin}>Change PIN</button>
            </>
          )}
          <p><a href="#" onClick={e=>{e.preventDefault();setMode('login')}}>Back to Login</a></p>
        </div>
      ) : (
        <form onSubmit={submit}>
          <h3>{mode==='login' ? 'Login' : 'Create Account'}</h3>
          {mode==='signup' && <input style={inp} placeholder="Shop name" value={shop} onChange={e=>setShop(e.target.value)} />}
          <input style={inp} placeholder="Phone number e.g. 0728613573" value={phone} onChange={e=>setPhone(e.target.value)} />
          <input style={inp} type="password" inputMode="numeric" placeholder="PIN (6+ numbers)" value={pin} onChange={e=>setPin(e.target.value)} />
          {mode==='signup' && (
            <>
              <select style={inp} value={question} onChange={e=>setQuestion(e.target.value)}>
                <option>What is your mother's name?</option>
                <option>What is your first school?</option>
                <option>What town were you born in?</option>
                <option>What is your favourite food?</option>
              </select>
              <input style={inp} placeholder="Security answer (remember it)" value={answer} onChange={e=>setAnswer(e.target.value)} />
            </>
          )}
          <button style={btn}>{mode==='login' ? 'Login' : 'Create Account'}</button>
          {mode==='login' && <p><a href="#" onClick={e=>{e.preventDefault();setMode('forgot')}}>Forgot PIN?</a></p>}
          <p>
            {mode==='login'
              ? <a href="#" onClick={e=>{e.preventDefault();setMode('signup')}}>No account? Create account</a>
              : <a href="#" onClick={e=>{e.preventDefault();setMode('login')}}>Already have account? Login</a>}
          </p>
        </form>
      )}
    </div>
  )
}
