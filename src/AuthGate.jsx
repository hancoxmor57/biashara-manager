import { useEffect, useState } from 'react'
import { supabase } from '../supabase'

export default function AuthGate({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [sub, setSub] = useState(null)
  const [phone, setPhone] = useState('')
  const [plan, setPlan] = useState('one_shop')

  async function checkSub(s) {
    if (!s) { setSub(null); setLoading(false); return }
    const r = await fetch('/api/subscription', { headers: { Authorization: `Bearer ${s.access_token}` } })
    setSub(await r.json())
    setLoading(false)
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); checkSub(data.session) })
    const { data: listener } = supabase.auth.onAuthStateChange((_e, s) => { setSession(s); checkSub(s) })
    return () => listener.subscription.unsubscribe()
  }, [])

  async function signIn(e) {
    e.preventDefault(); setMsg('Signing in...')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setMsg(error ? error.message : '')
  }
  async function signUp() {
    setMsg('Creating account...')
    const { error } = await supabase.auth.signUp({ email, password })
    setMsg(error ? error.message : 'Account created. Now sign in.')
  }
  async function pay() {
    setMsg('Sending M-Pesa prompt...')
    const r = await fetch('/api/stk-push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ phone, plan })
    })
    const d = await r.json()
    setMsg(d.error || 'Check phone, enter M-Pesa PIN. Then wait 20 seconds and tap I Have Paid.')
  }

  if (loading) return <div style={{ padding: 40, fontFamily: 'sans-serif' }}>Loading...</div>

  if (!session) return (
    <div style={{ maxWidth: 420, margin: '40px auto', padding: 24, fontFamily: 'sans-serif' }}>
      <h1>Owner Login</h1><p>Sign in to access the shop system. New accounts get 7 days free.</p>
      <form onSubmit={signIn}>
        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required style={{ width: '100%', padding: 12, marginBottom: 12, boxSizing: 'border-box' }} />
        <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: '100%', padding: 12, marginBottom: 12, boxSizing: 'border-box' }} />
        <button style={{ width: '100%', padding: 12, marginBottom: 10 }}>Sign In</button>
        <button type="button" onClick={signUp} style={{ width: '100%', padding: 12 }}>Create Account</button>
      </form>{msg && <p>{msg}</p>}
    </div>
  )

  if (!sub?.active) return (
    <div style={{ maxWidth: 420, margin: '40px auto', padding: 24, fontFamily: 'sans-serif' }}>
      <h1>Trial Ended</h1>
      <p>Pay with M-Pesa to unlock dashboard for 30 days.</p>
      <select value={plan} onChange={e => setPlan(e.target.value)} style={{ width: '100%', padding: 12, marginBottom: 12 }}>
        <option value="one_shop">KSh 450 - One Shop / Month</option>
        <option value="unlimited">KSh 950 - Unlimited Shops / Month</option>
      </select>
      <input placeholder="M-Pesa phone 07..." value={phone} onChange={e => setPhone(e.target.value)} style={{ width: '100%', padding: 12, marginBottom: 12, boxSizing: 'border-box' }} />
      <button onClick={pay} style={{ width: '100%', padding: 12, marginBottom: 10 }}>Pay with M-Pesa</button>
      <button onClick={() => checkSub(session)} style={{ width: '100%', padding: 12, marginBottom: 10 }}>I Have Paid</button>
      <button onClick={() => supabase.auth.signOut()} style={{ width: '100%', padding: 12 }}>Sign Out</button>
      {msg && <p>{msg}</p>}
    </div>
  )

  return (<>
    <div style={{ padding: 10, fontFamily: 'sans-serif', textAlign: 'right' }}>
      {session.user.email} | {sub.plan} until {new Date(sub.expires_at).toLocaleDateString()}{' '}
      <button onClick={() => supabase.auth.signOut()}>Sign Out</button>
    </div>{children}
  </>)
}
