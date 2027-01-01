export default async function handler(req, res) {
  const token = (req.headers.authorization || '').replace('Bearer ', '')
  if (!token) return res.status(401).json({ error: 'No login' })

  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  const headers = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }

  const userRes = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: key, Authorization: `Bearer ${token}` }
  })
  const user = await userRes.json()
  if (!user.id) return res.status(401).json({ error: 'Invalid login' })

  let r = await fetch(`${url}/rest/v1/subscriptions?user_id=eq.${user.id}&order=created_at.desc&limit=1`, { headers })
  let rows = await r.json()
  let sub = rows[0]

  if (!sub) {
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    r = await fetch(`${url}/rest/v1/subscriptions`, {
      method: 'POST',
      headers: { ...headers, Prefer: 'return=representation' },
      body: JSON.stringify({ user_id: user.id, plan: 'trial', amount: 0, status: 'trial', starts_at: new Date().toISOString(), expires_at: expires })
    })
    rows = await r.json()
    sub = rows[0]
  }

  const active = sub && ['trial','active'].includes(sub.status) && new Date(sub.expires_at) > new Date()
  return res.status(200).json({ active, status: sub?.status, plan: sub?.plan, expires_at: sub?.expires_at })
}
