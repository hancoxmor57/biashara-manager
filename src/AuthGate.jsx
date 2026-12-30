import { useEffect, useState } from 'react'
import { supabase } from '../supabase'

export default function AuthGate({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      setLoading(false)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  async function signIn(e) {
    e.preventDefault()
    setMsg('Signing in...')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setMsg(error ? error.message : '')
  }

  async function signUp() {
    setMsg('Creating account...')
    const { error } = await supabase.auth.signUp({ email, password })
    setMsg(error ? error.message : 'Account created. Now sign in.')
  }

  if (loading) return <div style={{ padding: 40, fontFamily: 'sans-serif' }}>Loading...</div>

  if (!session) {
    return (
      <div style={{ maxWidth: 420, margin: '40px auto', padding: 24, fontFamily: 'sans-serif' }}>
        <h1>Owner Login</h1>
        <p>Sign in to access the shop system.</p>
        <form onSubmit={signIn}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: '100%', padding: 12, marginBottom: 12, boxSizing: 'border-box' }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: '100%', padding: 12, marginBottom: 12, boxSizing: 'border-box' }}
          />
          <button type="submit" style={{ width: '100%', padding: 12, marginBottom: 10 }}>
            Sign In
          </button>
          <button type="button" onClick={signUp} style={{ width: '100%', padding: 12 }}>
            Create Account
          </button>
        </form>
        {msg && <p>{msg}</p>}
      </div>
    )
  }

  return (
    <>
      <div style={{ padding: 10, fontFamily: 'sans-serif', textAlign: 'right' }}>
        {session.user.email}{' '}
        <button onClick={() => supabase.auth.signOut()}>Sign Out</button>
      </div>
      {children}
    </>
  )
}