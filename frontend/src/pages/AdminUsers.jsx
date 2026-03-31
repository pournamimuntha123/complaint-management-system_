import { useEffect, useState } from 'react'
import api from '../api'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/admin/users').then(r => setUsers(r.data)).finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <div className="page-header">
        <h1>Registered Users</h1>
        <span style={{ fontSize: '0.875rem', color: '#9ca3af' }}>{users.length} users</span>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <p style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>Loading…</p>
        ) : users.length === 0 ? (
          <div className="empty"><p>No users yet</p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td style={{ color: '#9ca3af' }}>{u.id}</td>
                    <td style={{ fontWeight: 500 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: '50%',
                          background: '#eef2ff', color: '#4f46e5',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '0.75rem', fontWeight: 700, flexShrink: 0
                        }}>
                          {u.name.slice(0, 2).toUpperCase()}
                        </div>
                        {u.name}
                      </div>
                    </td>
                    <td style={{ color: '#4a5568' }}>{u.email}</td>
                    <td>
                      <span className="badge" style={{ background: '#eef2ff', color: '#4f46e5' }}>{u.role}</span>
                    </td>
                    <td style={{ color: '#9ca3af' }}>{new Date(u.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
