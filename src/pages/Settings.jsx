import React, { useEffect, useState } from 'react'
import { Settings as IconSettings, Bell, Shield, Database, Globe2, Eye } from 'lucide-react'

const STORAGE_KEY = 'mcdSettings_v2'

const defaultSettings = {
  general: {
    cityName: 'Sample City',
    adminEmail: 'admin@hellogov.city',
    timezone: 'Asia/Kolkata',
    defaultLanguage: 'English',
  },
  notifications: {
    email: true,
    sms: false,
    urgent: true,
    dailyReports: true,
    weeklyReports: false,
  },
  security: {
    twoFactor: false,
    sessionTimeoutMinutes: 30,
    passwordExpiryDays: 90,
  },
  issue: {
    autoAssignment: true,
    defaultUrgency: 'Medium',
    allowAnonymous: true,
    maxUploadMB: 10,
  },
  display: {
    theme: 'light',
    itemsPerPage: 25,
    defaultView: 'Dashboard',
  },
  system: {
    version: 'v2.1.0',
    lastUpdated: 'Jan 15, 2024',
    database: 'PostgreSQL 14.0',
    server: 'AWS EC2',
  },
}

export default function Settings() {
  const [settings, setSettings] = useState(defaultSettings)
  const [message, setMessage] = useState('')

  // Load persisted settings
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        setSettings((s) => ({ ...s, ...parsed }))
      }
    } catch {}
  }, [])

  function update(path, value) {
    setSettings((prev) => {
      const copy = { ...prev }
      const segs = path.split('.')
      let ref = copy
      while (segs.length > 1) {
        const key = segs.shift()
        ref[key] = { ...ref[key] }
        ref = ref[key]
      }
      ref[segs[0]] = value
      return copy
    })
  }

  function saveAll() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    setMessage('Settings saved')
    setTimeout(() => setMessage(''), 2500)
  }

  function backupDatabase() {
    setMessage('Backup started... (demo)')
    setTimeout(() => setMessage('Backup completed'), 1500)
    setTimeout(() => setMessage(''), 3500)
  }

  function testEmail() {
    setMessage('Sending test email...')
    setTimeout(() => setMessage('Test email sent'), 1200)
    setTimeout(() => setMessage(''), 3200)
  }

  function manageUsers() {
    setMessage('User role management is not implemented in demo')
    setTimeout(() => setMessage(''), 3000)
  }

  return (
    <main className="p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold">System Settings</h1>
            <p className="text-sm text-gray-500">Configure HelloGov platform settings</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-sm text-green-600 min-h-[1.25rem]">{message}</div>
            <button onClick={saveAll} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center gap-2 text-sm">
              <IconSettings className="w-4 h-4" /> Save Changes
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* General Settings (read-only) */}
          <section className="bg-white rounded-xl p-5 shadow">
            <h2 className="font-medium flex items-center gap-2 mb-4"><IconSettings className="w-4 h-4" /> General Settings</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">City Name</label>
                <input disabled value={settings.general.cityName} className="w-full rounded-lg bg-gray-100 border border-gray-200 px-3 py-2 text-sm cursor-not-allowed" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Admin Email</label>
                <input disabled value={settings.general.adminEmail} className="w-full rounded-lg bg-gray-100 border border-gray-200 px-3 py-2 text-sm cursor-not-allowed" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Timezone</label>
                  <input disabled value={settings.general.timezone} className="w-full rounded-lg bg-gray-100 border border-gray-200 px-3 py-2 text-sm cursor-not-allowed" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Default Language</label>
                  <input disabled value={settings.general.defaultLanguage} className="w-full rounded-lg bg-gray-100 border border-gray-200 px-3 py-2 text-sm cursor-not-allowed" />
                </div>
              </div>
            </div>
          </section>

          {/* Notification Settings */}
            <section className="bg-white rounded-xl p-5 shadow">
            <h2 className="font-medium flex items-center gap-2 mb-4"><Bell className="w-4 h-4" /> Notification Settings</h2>
            <div className="space-y-4">
              <ToggleRow label="Email Notifications" description="Receive notifications via email" value={settings.notifications.email} onChange={(v)=>update('notifications.email', v)} />
              <ToggleRow label="SMS Notifications" description="Receive notifications via SMS" value={settings.notifications.sms} onChange={(v)=>update('notifications.sms', v)} />
              <ToggleRow label="Urgent Issue Alerts" description="Immediate alerts for high priority issues" value={settings.notifications.urgent} onChange={(v)=>update('notifications.urgent', v)} />
              <ToggleRow label="Daily Reports" description="Daily summary reports" value={settings.notifications.dailyReports} onChange={(v)=>update('notifications.dailyReports', v)} />
              <ToggleRow label="Weekly Reports" description="Weekly analytics reports" value={settings.notifications.weeklyReports} onChange={(v)=>update('notifications.weeklyReports', v)} />
            </div>
          </section>

          {/* Security Settings */}
          <section className="bg-white rounded-xl p-5 shadow">
            <h2 className="font-medium flex items-center gap-2 mb-4"><Shield className="w-4 h-4" /> Security Settings</h2>
            <div className="space-y-6">
              <ToggleRow label="Two-factor Authentication" description="Add extra security to admin accounts" value={settings.security.twoFactor} onChange={(v)=>update('security.twoFactor', v)} />
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Session Timeout (minutes)</label>
                <select value={settings.security.sessionTimeoutMinutes} onChange={(e)=>update('security.sessionTimeoutMinutes', Number(e.target.value))} className="w-full sm:w-56 rounded-lg border border-gray-200 px-3 py-2 text-sm">
                  {[15,30,45,60].map(v=> <option key={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Password Expiry (days)</label>
                <select value={settings.security.passwordExpiryDays} onChange={(e)=>update('security.passwordExpiryDays', Number(e.target.value))} className="w-full sm:w-56 rounded-lg border border-gray-200 px-3 py-2 text-sm">
                  {[30,60,90,120].map(v=> <option key={v}>{v}</option>)}
                </select>
              </div>
            </div>
          </section>

          {/* Issue Management */}
          <section className="bg-white rounded-xl p-5 shadow">
            <h2 className="font-medium flex items-center gap-2 mb-4"><Database className="w-4 h-4" /> Issue Management</h2>
            <div className="space-y-6">
              <ToggleRow label="Auto-Assignment" description="Automatically assign issues to departments" value={settings.issue.autoAssignment} onChange={(v)=>update('issue.autoAssignment', v)} />
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Default Urgency Level</label>
                <select value={settings.issue.defaultUrgency} onChange={(e)=>update('issue.defaultUrgency', e.target.value)} className="w-full sm:w-56 rounded-lg border border-gray-200 px-3 py-2 text-sm">
                  {['Low','Medium','High'].map(v=> <option key={v}>{v}</option>)}
                </select>
              </div>
              <ToggleRow label="Allow Anonymous Reports" description="Citizens can report issues anonymously" value={settings.issue.allowAnonymous} onChange={(v)=>update('issue.allowAnonymous', v)} />
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Max File Upload Size (MB)</label>
                <select value={settings.issue.maxUploadMB} onChange={(e)=>update('issue.maxUploadMB', Number(e.target.value))} className="w-full sm:w-56 rounded-lg border border-gray-200 px-3 py-2 text-sm">
                  {[5,10,25,50,100].map(v=> <option key={v}>{v}</option>)}
                </select>
              </div>
            </div>
          </section>

          {/* Display Settings */}
          <section className="bg-white rounded-xl p-5 shadow">
            <h2 className="font-medium flex items-center gap-2 mb-4"><Eye className="w-4 h-4" /> Display Settings</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Theme</label>
                <select value={settings.display.theme} onChange={(e)=>update('display.theme', e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm">
                  {['light','dark','system'].map(v=> <option key={v} value={v}>{v.charAt(0).toUpperCase()+v.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Items Per Page</label>
                <select value={settings.display.itemsPerPage} onChange={(e)=>update('display.itemsPerPage', Number(e.target.value))} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm">
                  {[10,25,50,100].map(v=> <option key={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Default View</label>
                <select value={settings.display.defaultView} onChange={(e)=>update('display.defaultView', e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm">
                  {['Dashboard','Reports','Map','Departments'].map(v=> <option key={v}>{v}</option>)}
                </select>
              </div>
            </div>
          </section>

          {/* System Information */}
          <section className="bg-white rounded-xl p-5 shadow">
            <h2 className="font-medium flex items-center gap-2 mb-4"><Globe2 className="w-4 h-4" /> System Information</h2>
            <div className="grid grid-cols-2 gap-y-4 text-sm">
              <Info label="Version" value={settings.system.version} />
              <Info label="Last Updated" value={settings.system.lastUpdated} />
              <Info label="Database" value={settings.system.database} />
              <Info label="Server" value={settings.system.server} />
            </div>
            <hr className="my-4" />
            <div className="space-y-2">
              <button onClick={backupDatabase} className="w-full text-left px-4 py-2 rounded-lg border bg-white hover:bg-gray-50 text-sm flex items-center gap-2"><Database className="w-4 h-4" /> Backup Database</button>
              <button onClick={testEmail} className="w-full text-left px-4 py-2 rounded-lg border bg-white hover:bg-gray-50 text-sm flex items-center gap-2"><Bell className="w-4 h-4" /> Test Email Configuration</button>
              <button onClick={manageUsers} className="w-full text-left px-4 py-2 rounded-lg border bg-white hover:bg-gray-50 text-sm flex items-center gap-2"><Shield className="w-4 h-4" /> Manage User Roles</button>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

function ToggleRow({ label, description, value, onChange }) {
  return (
    <div className="flex items-start justify-between gap-6">
      <div>
        <div className="text-sm font-medium text-gray-800">{label}</div>
        <div className="text-xs text-gray-500 mt-0.5">{description}</div>
      </div>
      <label className="inline-flex items-center cursor-pointer select-none">
        <input type="checkbox" className="sr-only" checked={value} onChange={(e)=>onChange(e.target.checked)} />
        <span className={`w-10 h-5 rounded-full transition-colors ${value? 'bg-green-600':'bg-gray-300'} relative`}>
          <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${value? 'translate-x-5':''}`}></span>
        </span>
      </label>
    </div>
  )
}

function Info({ label, value }) {
  return (
    <div>
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-sm font-medium text-gray-800 mt-0.5">{value}</div>
    </div>
  )
}