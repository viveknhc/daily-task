import React, { useEffect, useState } from 'react'
import api, { setAuthToken } from '../api/client.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { Link } from 'react-router-dom'

export default function Dashboard() {
  const { accessToken, logout } = useAuth()
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState(null)
  const [username, setUsername] = useState('')
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [canInstall, setCanInstall] = useState(false)

  useEffect(() => {
    setAuthToken(accessToken)
    load()
    loadUser()
  }, [accessToken])

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setCanInstall(true)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  async function load() {
    setLoading(true)
    setApiError(null)
    try {
      const res = await api.get('daily/')
      setEntries(res.data)
    } catch (e) {
      setApiError('Failed to load')
    }
    setLoading(false)
  }

  async function toggle(id, done) {
    try {
      await api.patch(`daily/${id}/`, { done })
      setEntries(prev => prev.map(e => e.id === id ? { ...e, done } : e))
    } catch (e) {
      setApiError('Update failed')
    }
  }

  async function loadUser() {
    try {
      const res = await api.get('auth/me/')
      setUsername(res.data.username)
    } catch {}
  }

  if (loading) return <p style={{ padding: 24 }}>Loading...</p>

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Today{username ? ` • ${username}` : ''}</h2>
        <div>
          <Link to="/history" style={{ marginRight: 16 }}>History</Link>
          <button onClick={logout}>Logout</button>
        </div>
      </div>
      {canInstall && (
        <div style={{ margin: '12px 0' }}>
          <button className="btn" onClick={async () => {
            if (!deferredPrompt) return
            deferredPrompt.prompt()
            const { outcome } = await deferredPrompt.userChoice
            if (outcome) setCanInstall(false)
            setDeferredPrompt(null)
          }}>Add to Home Screen</button>
        </div>
      )}
      {apiError && <div className="error" role="alert">{apiError}</div>}
      <ul>
        {entries.map(e => (
          <li key={e.id} style={{ display: 'flex', alignItems: 'center', padding: '8px 0' }}>
            <input
              type="checkbox"
              checked={e.done}
              onChange={ev => toggle(e.id, ev.target.checked)}
            />
            <span style={{ marginLeft: 8 }}>{e.activity_name}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

