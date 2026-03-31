import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/api/admin/stats'),
      api.get('/api/admin/complaints?status=Open')
    ]).then(([s, c]) => {
      setStats(s.data)
      setRecent(c.data.slice(0, 5))
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <p style={{ textAlign: 'center', padding: '4rem', color: '#9ca3af' }}>Loading…</p>

  return (
    <div>
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <Link to="/admin/complaints" className="btn btn-primary">Manage Complaints</Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total Complaints</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: '#ef4444' }}>{stats.open}</div>
          <div className="stat-label">Open</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: '#f59e0b' }}>{stats.inProgress}</div>
          <div className="stat-label">In Progress</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: '#10b981' }}>{stats.resolved}</div>
          <div className="stat-label">Resolved</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: '#6366f1' }}>{stats.totalUsers}</div>
          <div className="stat-label">Registered Users</div>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600 }}>Open Complaints (Needs Action)</h2>
          <Link to="/admin/complaints" style={{ fontSize: '0.875rem', color: '#4f46e5' }}>View all →</Link>
        </div>
        {recent.length === 0 ? (
          <div className="empty"><p>🎉 No open complaints!</p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Title</th>
                  <th>User</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recent.map(c => (
                  <tr key={c.id}>
                    <td style={{ color: '#9ca3af' }}>{c.id}</td>
                    <td style={{ fontWeight: 500 }}>{c.title}</td>
                    <td>{c.user_name}</td>
                    <td>{c.category}</td>
                    <td><span className={`badge badge-${c.priority.toLowerCase()}`}>{c.priority}</span></td>
                    <td style={{ color: '#9ca3af' }}>{new Date(c.created_at).toLocaleDateString()}</td>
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
