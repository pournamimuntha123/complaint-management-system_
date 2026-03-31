import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'} className="navbar-brand">
        🗂 CMS
      </Link>
      <div className="navbar-links">
        {user?.role === 'admin' ? (
          <>
            <Link to="/admin">Dashboard</Link>
            <Link to="/admin/complaints">Complaints</Link>
            <Link to="/admin/users">Users</Link>
          </>
        ) : (
          <>
            <Link to="/dashboard">Home</Link>
            <Link to="/submit">Submit</Link>
            <Link to="/my-complaints">My Complaints</Link>
          </>
        )}
        <span className="badge-role">{user?.role}</span>
        <span style={{ fontSize: '0.85rem', color: '#718096' }}>{user?.name}</span>
        <button onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  )
}
