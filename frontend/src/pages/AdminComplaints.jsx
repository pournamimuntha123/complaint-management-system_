import { useEffect, useState } from 'react'
import api from '../api'

function statusBadge(status) {
  if (status === 'Open') return <span className="badge badge-open">Open</span>
  if (status === 'In Progress') return <span className="badge badge-progress">In Progress</span>
  return <span className="badge badge-resolved">Resolved</span>
}

function UpdateModal({ complaint, onClose, onUpdated }) {
  const [form, setForm] = useState({
    status: complaint.status,
    priority: complaint.priority,
    admin_note: complaint.admin_note || ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await api.patch(`/api/admin/complaints/${complaint.id}`, form)
      onUpdated(data)
      onClose()
    } catch {
      alert('Failed to update complaint')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>Update Complaint #{complaint.id}</h2>
        <p style={{ color: '#718096', fontSize: '0.9rem', marginBottom: '1.5rem' }}>{complaint.title}</p>

        <div style={{ background: '#f8fafc', borderRadius: 8, padding: '1rem', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
          <strong>Description:</strong>
          <p style={{ marginTop: 6, color: '#4a5568', lineHeight: 1.6 }}>{complaint.description}</p>
          <p style={{ marginTop: 8, color: '#9ca3af' }}>By: {complaint.user_name} ({complaint.user_email})</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option>Open</option>
                <option>In Progress</option>
                <option>Resolved</option>
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Admin Note / Response</label>
            <textarea
              placeholder="Leave a note for the user…"
              value={form.admin_note}
              onChange={e => setForm({ ...form, admin_note: e.target.value })}
            />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [filters, setFilters] = useState({ status: 'All', priority: 'All', search: '' })

  const fetchComplaints = () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (filters.status !== 'All') params.set('status', filters.status)
    if (filters.priority !== 'All') params.set('priority', filters.priority)
    if (filters.search) params.set('search', filters.search)
    api.get(`/api/admin/complaints?${params}`)
      .then(r => setComplaints(r.data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchComplaints() }, [filters.status, filters.priority])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchComplaints()
  }

  const handleUpdated = (updated) => {
    setComplaints(prev => prev.map(c => c.id === updated.id ? updated : c))
  }

  return (
    <div>
      <div className="page-header">
        <h1>All Complaints</h1>
        <span style={{ fontSize: '0.875rem', color: '#9ca3af' }}>{complaints.length} results</span>
      </div>

      <div className="filters">
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            type="text"
            placeholder="Search title or description…"
            value={filters.search}
            onChange={e => setFilters({ ...filters, search: e.target.value })}
            style={{ minWidth: 220 }}
          />
          <button type="submit" className="btn btn-outline btn-sm">Search</button>
        </form>
        <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
          <option>All</option>
          <option>Open</option>
          <option>In Progress</option>
          <option>Resolved</option>
        </select>
        <select value={filters.priority} onChange={e => setFilters({ ...filters, priority: e.target.value })}>
          <option>All</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <p style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>Loading…</p>
        ) : complaints.length === 0 ? (
          <div className="empty"><p>No complaints found</p></div>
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
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map(c => (
                  <tr key={c.id}>
                    <td style={{ color: '#9ca3af' }}>{c.id}</td>
                    <td style={{ fontWeight: 500, maxWidth: 180 }}>{c.title}</td>
                    <td style={{ color: '#4a5568' }}>{c.user_name}</td>
                    <td>{c.category}</td>
                    <td><span className={`badge badge-${c.priority.toLowerCase()}`}>{c.priority}</span></td>
                    <td>{statusBadge(c.status)}</td>
                    <td style={{ color: '#9ca3af' }}>{new Date(c.created_at).toLocaleDateString()}</td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={() => setSelected(c)}>Update</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <UpdateModal
          complaint={selected}
          onClose={() => setSelected(null)}
          onUpdated={handleUpdated}
        />
      )}
    </div>
  )
}
