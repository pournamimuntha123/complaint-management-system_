import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'

function statusBadge(status) {
  if (status === 'Open') return <span className="badge badge-open">Open</span>
  if (status === 'In Progress') return <span className="badge badge-progress">In Progress</span>
  return <span className="badge badge-resolved">Resolved</span>
}

function ComplaintModal({ complaint, onClose }) {
  if (!complaint) return null
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.1rem', flex: 1, marginRight: '1rem' }}>{complaint.title}</h2>
          <button onClick={onClose} className="btn btn-outline btn-sm">✕</button>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          {statusBadge(complaint.status)}
          <span className={`badge badge-${complaint.priority.toLowerCase()}`}>{complaint.priority}</span>
          <span className="badge" style={{ background: '#e0f2fe', color: '#075985' }}>{complaint.category}</span>
        </div>

        <div className="detail-section">
          <h3>Description</h3>
          <p>{complaint.description}</p>
        </div>

        {complaint.admin_note && (
          <div className="detail-section" style={{ background: '#f0fdf4', padding: '1rem', borderRadius: 8, borderLeft: '3px solid #10b981' }}>
            <h3>Admin Response</h3>
            <p>{complaint.admin_note}</p>
          </div>
        )}

        <div style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '1rem' }}>
          Submitted: {new Date(complaint.created_at).toLocaleString()} &nbsp;|&nbsp;
          Updated: {new Date(complaint.updated_at).toLocaleString()}
        </div>

        <div className="modal-footer">
          <button onClick={onClose} className="btn btn-outline">Close</button>
        </div>
      </div>
    </div>
  )
}

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    api.get('/api/complaints').then(r => setComplaints(r.data)).finally(() => setLoading(false))
  }, [])

  const filtered = filter === 'All' ? complaints : complaints.filter(c => c.status === filter)

  return (
    <div>
      <div className="page-header">
        <h1>My Complaints</h1>
        <Link to="/submit" className="btn btn-primary">+ New Complaint</Link>
      </div>

      <div className="filters">
        {['All', 'Open', 'In Progress', 'Resolved'].map(s => (
          <button
            key={s}
            className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFilter(s)}
          >{s}</button>
        ))}
        <span style={{ fontSize: '0.8rem', color: '#9ca3af', marginLeft: 'auto' }}>{filtered.length} complaint{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <p style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>Loading…</p>
        ) : filtered.length === 0 ? (
          <div className="empty">
            <p style={{ fontSize: '2rem' }}>📋</p>
            <p>No complaints found</p>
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
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id}>
                    <td style={{ color: '#9ca3af' }}>{c.id}</td>
                    <td style={{ fontWeight: 500, maxWidth: 200 }}>{c.title}</td>
                    <td>{c.category}</td>
                    <td><span className={`badge badge-${c.priority.toLowerCase()}`}>{c.priority}</span></td>
                    <td>{statusBadge(c.status)}</td>
                    <td style={{ color: '#9ca3af' }}>{new Date(c.created_at).toLocaleDateString()}</td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={() => setSelected(c)}>View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ComplaintModal complaint={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
