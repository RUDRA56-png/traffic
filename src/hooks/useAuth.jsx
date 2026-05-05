import React, { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../utils/api.js'

const AuthContext = createContext(null)

function parseJwt(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')
    )
    return JSON.parse(json)
  } catch { return null }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('jwt')
    if (token) {
      const payload = parseJwt(token)
      if (payload) {
        setUser({
          token,
          role: (payload.role || 'USER').replace('ROLE_', ''),
          username: payload.sub || 'User'
        })
      }
    }
    setLoading(false)
  }, [])

  const login = async (credentials) => {
    const res = await authAPI.login(credentials)
    const { token, role, username } = res.data
    if (!token) throw new Error('Invalid login')
    const cleanRole = (role || 'USER').replace('ROLE_', '')
    localStorage.setItem('jwt', token)
    localStorage.setItem('user_role', cleanRole)
    localStorage.setItem('username', username)
    setUser({ token, role: cleanRole, username })
    return cleanRole
  }

  const logout = () => {
    localStorage.removeItem('jwt')
    localStorage.removeItem('user_role')
    localStorage.removeItem('username')
    setUser(null)
  }

  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#050810' }}>
      <div style={{ textAlign: 'center' }}>
        <div className="spinner" style={{ width: 40, height: 40, margin: '0 auto' }} />
        <p style={{ marginTop: '1rem', color: '#00e5ff', fontFamily: 'Syne, sans-serif' }}>Initializing...</p>
      </div>
    </div>
  )

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
