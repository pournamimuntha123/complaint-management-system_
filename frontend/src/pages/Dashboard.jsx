import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api'

function statusBadge(status) {
  if (status === 'Open') return <span className="badge badge-open">Open</span>
  if (status === 'In Progress') return <span className="badge badge-progress">In Progress</span>
  return <span className="badge badge-resolved">Resolved</span>
}

export default function Dashboard() {
  const { user } = useAuth()
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/complaints').then(r => setComplaints(r.data)).finally(() => setLoading(false))
  }, [])

  const open = complaints.filter(c => c.status === 'Open').length
  const inProgress = complaints.filter(c => c.status === 'In Progress').length
  const resolved = complaints.filter(c => c.status === 'Resolved').length

  return (
    <div>
      <div className="page-header">
        <h1>Hello, {user?.name} 👋</h1>
        <Link to="/submit" className="btn btn-primary">+ New Complaint</Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{complaints.length}</div>
          <div className="stat-label">Total Submitted</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: '#ef4444' }}>{open}</div>
          <div className="stat-label">Open</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: '#f59e0b' }}>{inProgress}</div>
          <div className="stat-label">In Progress</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: '#10b981' }}>{resolved}</div>
          <div className="stat-label">Resolved</div>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600 }}>Recent Complaints</h2>
          <Link to="/my-complaints" style={{ fontSize: '0.875rem', color: '#4f46e5' }}>View all →</Link>
        </div>
        {loading ? (
          <p style={{ color: '#9ca3af', textAlign: 'center', padding: '2rem' }}>Loading…</p>
        ) : complaints.length === 0 ? (
          <div className="empty">
            <p style={{ fontSize: '2rem' }}>📋</p>
            <p>No complaints yet. <Link to="/submit" style={{ color: '#4f46e5' }}>Submit your first one</Link></p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {complaints.slice(0, 5).map(c => (
                  <tr key={c.id}>
                    <td style={{ color: '#9ca3af' }}>{c.id}</td>
                    <td style={{ fontWeight: 500 }}>{c.title}</td>
                    <td>{c.category}</td>
                    <td>
                      <span className={`badge badge-${c.priority.toLowerCase()}`}>{c.priority}</span>
                    </td>
                    <td>{statusBadge(c.status)}</td>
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
