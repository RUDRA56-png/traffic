import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.jsx'

export default function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.username || !form.password) { setError('Please fill in all fields'); return }
    setLoading(true); setError('')
    try {
      const role = await login(form)
      window.location.href = role === 'ADMIN' ? '/admin' : '/dashboard'
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-grid" />
        <div className="auth-glow auth-glow-1" />
        <div className="auth-glow auth-glow-2" />
      </div>

      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">
            <i className="fa fa-traffic-light" />
          </div>
          <h1>TrafficAI</h1>
          <p>Intelligent Traffic Prediction System</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Username</label>
            <div className="input-wrap">
              <i className="fa fa-user input-icon" />
              <input
                type="text"
                className="form-input"
                placeholder="Enter your username"
                autoComplete="username"
                value={form.username}
                onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-wrap">
              <i className="fa fa-lock input-icon" />
              <input
                type="password"
                className="form-input"
                placeholder="Enter your password"
                autoComplete="current-password"
                value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              />
            </div>
          </div>

          {error && (
            <div className="alert alert-error">
              <i className="fa fa-circle-exclamation" /> {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading
              ? <><span className="spinner" /> Authenticating...</>
              : <><i className="fa fa-right-to-bracket" /> Sign In</>
            }
          </button>
        </form>

        <div className="auth-demo">
          <p className="demo-title">Demo Credentials</p>
          <div className="demo-btns">
            <button type="button" className="demo-btn demo-admin"
              onClick={() => setForm({ username: 'admin', password: 'admin123' })}>
              <i className="fa fa-shield-halved" /> Admin
            </button>
            <button type="button" className="demo-btn demo-user"
              onClick={() => setForm({ username: 'user', password: 'user123' })}>
              <i className="fa fa-user" /> User
            </button>
          </div>
        </div>

        <div className="auth-footer">
          Don't have an account? <Link to="/register">Create one</Link>
        </div>
      </div>
    </div>
  )
}
