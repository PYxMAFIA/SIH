import React, { useMemo, useState } from 'react'
import { Plus, Users, CircleAlert, Calendar, Clipboard, Building2, Mail, Phone } from 'lucide-react'

const departmentsData = [
  {
    id: 'dept-roads',
    name: 'Roads & Infrastructure',
    head: 'John Smith',
    headRole: 'Department Head',
    headEmail: 'j.smith@hellogov.city',
    headPhone: '(555) 123-4567',
    staff: 24,
    activeIssues: 47,
    resolvedToday: 12,
    avgResolution: '3.2 days',
    efficiency: 92,
    categories: ['Potholes', 'Street Maintenance', 'Traffic Signals'],
    recent: [
      { id: 1, text: 'Fixed pothole on Main St', when: '2 hours ago', icon: 'success' },
      { id: 2, text: 'New traffic signal issue assigned', when: '6 hours ago', icon: 'info' },
    ],
  },
  {
    id: 'dept-utils',
    name: 'Utilities',
    head: 'Sarah Johnson',
    headRole: 'Department Head',
    headEmail: 's.johnson@hellogov.city',
    headPhone: '(555) 234-5678',
    staff: 18,
    activeIssues: 23,
    resolvedToday: 8,
    avgResolution: '4.1 days',
    efficiency: 87,
    categories: ['Water', 'Sewer', 'Drainage'],
    recent: [
      { id: 1, text: 'Water main repair completed', when: '1 hour ago', icon: 'success' },
      { id: 2, text: 'Investigating sewer blockage', when: '3 hours ago', icon: 'alert' },
    ],
  },
  {
    id: 'dept-parks',
    name: 'Parks & Recreation',
    head: 'Mike Davis',
    headRole: 'Department Head',
    headEmail: 'm.davis@hellogov.city',
    headPhone: '(555) 345-6789',
    staff: 15,
    activeIssues: 12,
    resolvedToday: 6,
    avgResolution: '2.8 days',
    efficiency: 95,
    categories: ['Trees', 'Playground Equipment', 'Green Spaces'],
    recent: [
      { id: 1, text: 'Trimmed overgrown tree branches', when: '30 minutes ago', icon: 'success' },
      { id: 2, text: 'Playground equipment inspection', when: '2 hours ago', icon: 'info' },
    ],
  },
  {
    id: 'dept-sanitation',
    name: 'Sanitation',
    head: 'Lisa Garcia',
    headRole: 'Department Head',
    headEmail: 'l.garcia@hellogov.city',
    headPhone: '(555) 456-7890',
    staff: 32,
    activeIssues: 31,
    resolvedToday: 15,
    avgResolution: '1.5 days',
    efficiency: 89,
    categories: ['Garbage Collection', 'Recycling', 'Street Cleaning'],
    recent: [
      { id: 1, text: 'Collected overflowing bins on Oak St', when: '45 minutes ago', icon: 'success' },
      { id: 2, text: 'Scheduled additional pickup', when: '1 hour ago', icon: 'success' },
    ],
  },
]

export default function Departments() {
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('efficiency-desc')
  const totals = departmentsData.reduce(
    (acc, d) => {
      acc.depts += 1
      acc.staff += d.staff
      acc.active += d.activeIssues
      acc.resolved += d.resolvedToday
      return acc
    },
    { depts: 0, staff: 0, active: 0, resolved: 0 }
  )

  const visibleDepartments = useMemo(() => {
    const q = search.trim().toLowerCase()
    let list = departmentsData.filter((d) => {
      if (!q) return true
      const hay = [d.name, d.head, d.headEmail, d.headPhone, ...d.categories].join(' ').toLowerCase()
      return hay.includes(q)
    })
    list.sort((a, b) => {
      switch (sortBy) {
        case 'active-desc':
          return b.activeIssues - a.activeIssues
        case 'active-asc':
          return a.activeIssues - b.activeIssues
        case 'efficiency-asc':
          return a.efficiency - b.efficiency
        case 'efficiency-desc':
        default:
          return b.efficiency - a.efficiency
      }
    })
    return list
  }, [search, sortBy])

  return (
    <main className="p-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-medium">Department Management</h1>
          <p className="text-sm text-gray-500">Overview of all city departments and their performance</p>
        </div>
        <div>
          <button className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded shadow">
            <Plus className="w-4 h-4" />
            Add Department
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
        <div className="relative w-full sm:w-80">
          <input
            aria-label="Search departments"
            className="w-full border border-gray-300 rounded-md px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Search departments, heads, categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <svg className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="dept-sort" className="text-sm text-gray-600">Sort by</label>
          <select
            id="dept-sort"
            aria-label="Sort departments"
            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="efficiency-desc">Efficiency (High → Low)</option>
            <option value="efficiency-asc">Efficiency (Low → High)</option>
            <option value="active-desc">Active Issues (High → Low)</option>
            <option value="active-asc">Active Issues (Low → High)</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-4 shadow flex items-center justify-between border border-gray-100">
          <div>
            <div className="text-sm text-gray-500">Total Departments</div>
            <div className="text-2xl font-medium">{totals.depts}</div>
          </div>
          <div className="rounded-full p-2.5 bg-blue-50 text-blue-600">
            <Building2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow flex items-center justify-between border border-gray-100">
          <div>
            <div className="text-sm text-gray-500">Total Staff</div>
            <div className="text-2xl font-medium">{totals.staff}</div>
          </div>
          <div className="rounded-full p-2.5 bg-green-50 text-green-600">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow flex items-center justify-between border border-gray-100">
          <div>
            <div className="text-sm text-gray-500">Active Issues</div>
            <div className="text-2xl font-medium">{totals.active}</div>
          </div>
          <div className="rounded-full p-2.5 bg-orange-50 text-red-700">
            <CircleAlert className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow flex items-center justify-between border border-gray-100">
          <div>
            <div className="text-sm text-gray-500">Resolved Today</div>
            <div className="text-2xl font-medium">{totals.resolved}</div>
          </div>
          <div className="rounded-full p-2.5 bg-purple-50 text-purple-600">
            <Calendar className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Department cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {visibleDepartments.map((d) => (
          <div
            key={d.id}
            className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm transition-shadow hover:shadow-md focus-within:shadow-md"
            tabIndex={0}
          >
            {/* Card header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-gray-800" />
                <span className="font-medium text-gray-900">{d.name}</span>
              </div>
              <div className={`text-xs px-2 py-1 rounded-full ${d.efficiency >= 90 ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'}`}>
                {d.efficiency}% Efficiency
              </div>
            </div>

            {/* Head info pill */}
            <div className="bg-[#f9fafb] rounded-xl px-4 py-3 mb-4 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-sm font-medium text-gray-700">
                  {d.head.split(' ').map(n=>n[0]).slice(0,2).join('')}
                </div>
                <div>
                  <div className="font-medium text-gray-900">{d.head}</div>
                  <div className="text-xs text-gray-500">{d.headRole}</div>
                </div>
              </div>
              <div className="text-sm text-gray-700 flex flex-col items-end gap-1">
                <div className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-gray-500" /> {d.headEmail}</div>
                <div className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-gray-500" /> {d.headPhone}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-white border border-gray-200 rounded-2xl px-6 py-5 text-center">
                <div className="text-sm text-gray-500">Staff</div>
                <div className="text-2xl font-semibold text-gray-900">{d.staff}</div>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl px-6 py-5 text-center">
                <div className="text-sm text-gray-500">Active Issues</div>
                <div className="text-2xl font-semibold text-gray-900">{d.activeIssues}</div>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl px-6 py-5 text-center">
                <div className="text-sm text-gray-500">Resolved Today</div>
                <div className="text-2xl font-semibold text-green-600">{d.resolvedToday}</div>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl px-6 py-5 text-center">
                <div className="text-sm text-gray-500">Avg Resolution</div>
                <div className="text-2xl font-semibold text-gray-900">{d.avgResolution}</div>
              </div>
            </div>

            <div className="mb-4">
              <div className="flex items-center justify-between mb-1">
                <div className="text-sm text-gray-600">Department Efficiency</div>
                <div className={`text-xs ${d.efficiency >= 90 ? 'text-green-600' : 'text-orange-600'}`}>{d.efficiency}%</div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <div style={{ width: `${d.efficiency}%` }} className="h-2 bg-black" />
              </div>
            </div>

            <div className="mb-4">
              <div className="text-sm text-gray-600 mb-2">Responsible Categories</div>
              <div className="flex flex-wrap gap-2">
                {d.categories.map((c) => (
                  <div key={c} className="text-xs bg-white border border-gray-200 rounded-full px-3 py-1">{c}</div>
                ))}
              </div>
            </div>

            <div>
              <div className="text-sm font-medium mb-3">Recent Activities</div>
              <div className="space-y-3">
                {d.recent.map((r) => (
                  <div key={r.id} className="flex items-start gap-3">
                    <div className="mt-1">
                      {r.icon === 'success' ? (
                        <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>
                      ) : r.icon === 'alert' ? (
                        <svg className="w-5 h-5 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                      ) : (
                        <CircleAlert className="w-5 h-5 text-blue-400" />
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-medium">{r.text}</div>
                      <div className="text-xs text-gray-400">{r.when}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
              <button aria-label={`View details for ${d.name}`} className="w-full text-center border border-gray-200 rounded-md py-2 text-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500">View Details</button>
              <button aria-label={`Manage staff for ${d.name}`} className="w-full text-center border border-gray-200 rounded-md py-2 text-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500">Manage Staff</button>
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}