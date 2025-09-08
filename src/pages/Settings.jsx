import React, { useEffect, useState, useMemo } from 'react'
import IssueMap from '../components/IssueMap'

const STORAGE_KEY = 'mcdSettings_v1'

const defaultSettings = {
  orgName: 'Municipal Corporation (MCD)',
  mcdCode: 'MCD-001',
  contactEmail: 'contact@mcd.gov.in',
  contactPhone: '+91-011-12345678',
  address: 'Civic Center, City',
  mapCenter: '28.7041,77.1025',
  mapZoom: 12,
  notifications: { email: true, sms: false },
  retentionDays: 365,
  theme: 'light',
  apiKey: '',
  users: [
    { id: 1, name: 'Admin User', role: 'Administrator', email: 'admin@mcd.gov.in' },
  ],
}

function generateApiKey() {
  return Array.from({ length: 4 })
    .map(() => Math.random().toString(36).slice(2, 10).toUpperCase())
    .join('-')
}

export default function Settings() {
  const [state, setState] = useState(defaultSettings)
  const [message, setMessage] = useState('')
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'Operator' })

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        setState((s) => ({ ...s, ...parsed }))
      } else {
        // ensure apiKey exists
        setState((s) => ({ ...s, apiKey: generateApiKey() }))
      }
    } catch (e) {
      // ignore and keep defaults
    }
  }, [])

  const parsedMapCenter = useMemo(() => {
    if (!state.mapCenter) return null
    const parts = String(state.mapCenter).split(',').map((s) => s.trim())
    if (parts.length !== 2) return null
    const lat = Number(parts[0])
    const lng = Number(parts[1])
    if (Number.isNaN(lat) || Number.isNaN(lng)) return null
    return [lat, lng]
  }, [state.mapCenter])

  const isEmailValid = useMemo(() => {
    if (!state.contactEmail) return false
    // simple email regex
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.contactEmail)
  }, [state.contactEmail])

  const isMapCenterValid = !!parsedMapCenter

  function copyApiKey() {
    try {
      navigator.clipboard.writeText(state.apiKey || '')
      setMessage('API key copied to clipboard')
      setTimeout(() => setMessage(''), 2000)
    } catch (e) {
      setMessage('Copy failed')
      setTimeout(() => setMessage(''), 2000)
    }
  }

  function handleChange(path, value) {
    setState((s) => {
      const copy = { ...s }
      if (path.includes('.')) {
        const [a, b] = path.split('.')
        copy[a] = { ...copy[a], [b]: value }
      } else {
        copy[path] = value
      }
      return copy
    })
  }

  function handleSave() {
    // basic validation
    if (!state.orgName || !state.contactEmail) {
      setMessage('Organization name and contact email are required.')
      return
    }
    if (!isEmailValid) {
      setMessage('Please enter a valid contact email')
      return
    }
    if (!isMapCenterValid) {
      setMessage('Map center must be in the format lat,lng')
      return
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    setMessage('Settings saved')
    setTimeout(() => setMessage(''), 3000)
  }

  function handleReset() {
    const ok = window.confirm('Reset settings to defaults? This cannot be undone.')
    if (!ok) return
    setState({ ...defaultSettings, apiKey: generateApiKey() })
    localStorage.removeItem(STORAGE_KEY)
    setMessage('Settings reset to defaults')
    setTimeout(() => setMessage(''), 3000)
  }

  function handleRegenerateKey() {
    const next = generateApiKey()
    setState((s) => ({ ...s, apiKey: next }))
    setMessage('API key regenerated')
    setTimeout(() => setMessage(''), 2500)
  }

  function addUser(e) {
    e.preventDefault()
    if (!newUser.name || !newUser.email) return
    setState((s) => ({ ...s, users: [...s.users, { id: Date.now(), ...newUser }] }))
    setNewUser({ name: '', email: '', role: 'Operator' })
  }

  function removeUser(id) {
    setState((s) => ({ ...s, users: s.users.filter((u) => u.id !== id) }))
  }

  return (
    <main className="p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <header>
          <h1 className="text-2xl font-semibold">Settings</h1>
          <p className="text-sm text-gray-500">Configure organization, notification, map and user settings for your MCD instance.</p>
        </header>

        <section className="bg-white rounded-lg p-4 shadow">
          <h2 className="font-medium text-lg mb-3">Organization</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-gray-600">Organization Name</label>
              <input className="w-full border rounded px-3 py-2" value={state.orgName} onChange={(e) => handleChange('orgName', e.target.value)} />
            </div>
            <div>
              <label className="block text-sm text-gray-600">MCD Code</label>
              <input className="w-full border rounded px-3 py-2" value={state.mcdCode} onChange={(e) => handleChange('mcdCode', e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm text-gray-600">Address</label>
              <input className="w-full border rounded px-3 py-2" value={state.address} onChange={(e) => handleChange('address', e.target.value)} />
            </div>
          </div>
        </section>

        <section className="bg-white rounded-lg p-4 shadow grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="font-medium mb-2">Contact</h3>
            <label className="block text-sm text-gray-600">Contact Email</label>
            <input className="w-full border rounded px-3 py-2 mb-2" value={state.contactEmail} onChange={(e) => handleChange('contactEmail', e.target.value)} />
            <label className="block text-sm text-gray-600">Contact Phone</label>
            <input className="w-full border rounded px-3 py-2" value={state.contactPhone} onChange={(e) => handleChange('contactPhone', e.target.value)} />
          </div>

          <div>
            <h3 className="font-medium mb-2">Map Defaults</h3>
            <label className="block text-sm text-gray-600">Default Center (lat,lng)</label>
            <input className="w-full border rounded px-3 py-2 mb-2" value={state.mapCenter} onChange={(e) => handleChange('mapCenter', e.target.value)} />
            <label className="block text-sm text-gray-600">Default Zoom</label>
            <input type="number" min={1} max={18} className="w-32 border rounded px-3 py-2" value={state.mapZoom} onChange={(e) => handleChange('mapZoom', Number(e.target.value))} />
          </div>
        </section>

        <section className="bg-white rounded-lg p-4 shadow">
          <h3 className="font-medium mb-3">Notifications</h3>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={state.notifications.email} onChange={(e) => handleChange('notifications.email', e.target.checked)} />
              <span className="text-sm">Email notifications</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={state.notifications.sms} onChange={(e) => handleChange('notifications.sms', e.target.checked)} />
              <span className="text-sm">SMS notifications</span>
            </label>
          </div>
        </section>

        <section className="bg-white rounded-lg p-4 shadow grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="font-medium mb-2">Data & API</h3>
            <label className="block text-sm text-gray-600">Data retention (days)</label>
            <input type="number" min={30} className="w-32 border rounded px-3 py-2 mb-3" value={state.retentionDays} onChange={(e) => handleChange('retentionDays', Number(e.target.value))} />

            <label className="block text-sm text-gray-600">API Key</label>
            <div className="flex items-center gap-3">
              <input className="w-full border rounded px-3 py-2" value={state.apiKey} readOnly />
              <button className="px-3 py-2 border rounded bg-white text-sm" onClick={handleRegenerateKey}>Regenerate</button>
            </div>
          </div>

          <div>
            <h3 className="font-medium mb-2">Appearance</h3>
            <label className="block text-sm text-gray-600 mb-2">Theme</label>
            <select className="w-48 border rounded px-3 py-2" value={state.theme} onChange={(e) => handleChange('theme', e.target.value)}>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System</option>
            </select>
          </div>
        </section>

        <section className="bg-white rounded-lg p-4 shadow">
          <h3 className="font-medium mb-3">Users</h3>
          <div className="space-y-2">
            {state.users.map((u) => (
              <div key={u.id} className="flex items-center justify-between border rounded px-3 py-2">
                <div>
                  <div className="font-medium">{u.name} <span className="text-xs text-gray-500">({u.role})</span></div>
                  <div className="text-xs text-gray-500">{u.email}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="text-sm text-red-600" onClick={() => removeUser(u.id)}>Remove</button>
                </div>
              </div>
            ))}
          </div>

          <form className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-2" onSubmit={addUser}>
            <input className="border rounded px-3 py-2" placeholder="Name" value={newUser.name} onChange={(e) => setNewUser((n) => ({ ...n, name: e.target.value }))} />
            <input className="border rounded px-3 py-2" placeholder="Email" value={newUser.email} onChange={(e) => setNewUser((n) => ({ ...n, email: e.target.value }))} />
            <div className="flex items-center gap-2">
              <select className="border rounded px-3 py-2" value={newUser.role} onChange={(e) => setNewUser((n) => ({ ...n, role: e.target.value }))}>
                <option>Operator</option>
                <option>Manager</option>
                <option>Administrator</option>
              </select>
              <button className="px-3 py-2 bg-blue-600 text-white rounded" type="submit">Add</button>
            </div>
          </form>
        </section>

        <div className="flex items-center justify-between">
          <div className="text-sm text-green-600">{message}</div>
          <div className="flex items-center gap-3">
            <button className="px-4 py-2 border rounded" onClick={handleReset}>Reset Defaults</button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={handleSave}>Save Settings</button>
          </div>
        </div>
      </div>
    </main>
  )
}