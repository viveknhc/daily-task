import React, { useEffect, useState } from 'react'
import api, { setAuthToken } from '../api/client.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { Link } from 'react-router-dom'

export default function History() {
  const { accessToken } = useAuth()
  const today = new Date()
  const [dates] = useState(Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    return d.toISOString().slice(0, 10)
  }))
  const [data, setData] = useState({})

  useEffect(() => {
    setAuthToken(accessToken)
    ;(async () => {
      const results = {}
      for (const d of dates) {
        const res = await api.get(`daily/date/${d}/`)
        results[d] = res.data
      }
      setData(results)
    })()
  }, [accessToken])

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>History</h2>
        <Link to="/">Back to Today</Link>
      </div>
      {dates.map(d => {
        const entries = data[d]
        return (
          <div key={d} style={{ margin: '12px 0', padding: 12, border: '1px solid #ddd' }}>
            <strong>{d}</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
              {entries?.map(e => (
                <span key={e.id} className={`tag ${e.done ? 'tag--success' : 'tag--danger'}`}>
                  {e.activity_name}
                </span>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

