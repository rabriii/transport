import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import HomePage from './components/HomePage'
import LoginPage from './components/LoginPage'
import Dashboard from './components/Dashboard'

function App() {
  const [token, setToken] = useState(window.localStorage.getItem('transport_token') || '')
  const navigate = useNavigate()

  useEffect(() => {
    if (token) {
      window.localStorage.setItem('transport_token', token)
    } else {
      window.localStorage.removeItem('transport_token')
    }
  }, [token])

  const handleLogout = () => {
    setToken('')
    navigate('/')
  }

  return (
    <div className="app-shell">
      <Routes>
        <Route path="/" element={<HomePage token={token} />} />
        <Route
          path="/login"
          element={<LoginPage onLogin={setToken} token={token} />}
        />
        <Route
          path="/dashboard"
          element={
            token ? <Dashboard token={token} onLogout={handleLogout} /> : <Navigate to="/login" />
          }
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  )
}

export default App
