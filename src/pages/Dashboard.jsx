import React from 'react'
import { Link } from 'react-router-dom'

import { AlertCircle, CheckCircle, Clock, TrendingUp } from 'lucide-react'
import IssueMap from '../components/IssueMap'
import reports from '../data/reports'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from 'chart.js'
import { Pie, Bar } from 'react-chartjs-2'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement)

// compute stats from reports
const totalReports = reports.length
const resolvedCount = reports.filter((r) => r.status && r.status.toLowerCase() === 'resolved').length
const pendingCount = reports.filter((r) => r.status && r.status.toLowerCase() !== 'resolved').length
const avgResolution = (function () {
  const resolved = reports.filter((r) => r.status && r.status.toLowerCase() === 'resolved' && r.responseTimeHours)
  if (resolved.length === 0) return 'N/A'
  const avg = resolved.reduce((s, r) => s + (r.responseTimeHours || 0), 0) / resolved.length
  return `${Math.round(avg)} hrs`
})()

const stats = [
  { id: 1, title: 'Total Reports', value: totalReports.toString(), change: '+12%', changeColor: 'text-green-600', icon: <AlertCircle className="w-6 h-6 text-blue-600" /> },
  { id: 2, title: 'Resolved Issues', value: resolvedCount.toString(), change: '+8%', changeColor: 'text-green-600', icon: <CheckCircle className="w-6 h-6 text-green-600" /> },
  { id: 3, title: 'Pending Issues', value: pendingCount.toString(), change: '-5%', changeColor: 'text-red-600', icon: <Clock className="w-6 h-6 text-orange-500" /> },
  { id: 4, title: 'Avg Resolution Time', value: avgResolution, change: '-0.5 days', changeColor: 'text-green-600', icon: <TrendingUp className="w-6 h-6 text-purple-600" /> },
]

// helper for color mapping (keep consistent with Map.jsx)
const getColorForUrgency = (u) => {
  if (!u) return '#3b82f6'
  const key = String(u).toLowerCase()
  if (key === 'high') return '#ef4444'
  if (key === 'medium') return '#f59e0b'
  if (key === 'low') return '#10b981'
  return '#3b82f6'
}

// prepare map markers and recent reports from `reports` (include urgency so preview can color pins)
const markers = reports.filter(r => r.lat && r.lng).map(r => ({ id: r.id, title: r.category, position: [r.lat, r.lng], urgency: r.urgency, color: getColorForUrgency(r.urgency) }))
const center = markers.length > 0 ? markers[0].position : [28.745596762245867, 77.11708442201508]

const recentReports = reports.slice().sort((a,b)=> new Date(b.date) - new Date(a.date)).slice(0,3)

export default function Dashboard() {
  return (
    <main className="p-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((s) => (
          <div key={s.id} className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm text-gray-500">{s.title}</div>
                <div className="mt-3 text-2xl font-bold text-gray-900">{s.value}</div>
                <div className={`mt-2 text-sm ${s.changeColor}`}>{s.change}</div>
              </div>
              <div className="ml-4 flex items-center justify-center w-12 h-12 rounded-full bg-gray-50">
                {s.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm">
          <h3 className="text-lg font-medium text-gray-800 mb-4">Issues by Category</h3>
          <div className="w-full h-64">
            <Pie
              data={{
                labels: Object.keys((function(){
                  const map = {}
                  reports.forEach(r => { map[r.category] = (map[r.category] || 0) + 1 })
                  return map
                })()),
                datasets: [{ data: Object.values((function(){ const map = {}; reports.forEach(r => { map[r.category] = (map[r.category] || 0) + 1 }); return map })()), backgroundColor: ['#2B6CB0', '#00C853', '#FFA21A', '#9F7AEA', '#F56565', '#18A999', '#94A3B8'], hoverOffset: 6 }],
              }}
              options={{ plugins: { legend: { position: 'right' } }, maintainAspectRatio: false }}
            />
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm">
          <h3 className="text-lg font-medium text-gray-800 mb-4">Monthly Report Trends</h3>
          <div className="w-full h-64">
            <Bar
              data={{
                labels: (function(){ const months = {}; reports.forEach(r => { const d = new Date(r.date); const key = d.toLocaleString('default',{month:'short'}); months[key] = (months[key]||0)+1 }); return Object.keys(months) })(),
                datasets: [{ label: 'Reports', data: (function(){ const months={}; reports.forEach(r=>{ const d=new Date(r.date); const key=d.toLocaleString('default',{month:'short'}); months[key]=(months[key]||0)+1 }); return Object.values(months) })(), backgroundColor: '#2B6CB0' }],
              }}
              options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: '#e5e7eb' } }, x: { grid: { display: false } } } }}
            />
          </div>
        </div>
      </div>

            {/* Map and Recent Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm">
          <h3 className="text-lg font-medium text-gray-800 mb-4">Live Issue Map</h3>
            <div className="relative w-full h-64 rounded-md overflow-hidden">
              {/* IssueMap component (embedded preview) */}
              <IssueMap markers={markers} center={center} zoom={13} />
              {/* Transparent overlay link: clicking anywhere opens the full map page */}
              <Link to="/map" className="absolute inset-0" aria-label="Open full map" />
              <div className="absolute top-3 right-3 bg-white/90 text-xs rounded px-2 py-1 shadow">Open map</div>
            </div>
         </div>

         <div className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm">
           <h3 className="text-lg font-medium text-gray-800 mb-4">Recent Reports</h3>
           <div className="space-y-4">
            {recentReports.map((r) => (
              <div key={r.id} className="pt-2 border-t border-gray-100">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{r.id}</span>
                      <span className="text-xs bg-gray-100 rounded-full px-2 py-1 text-gray-600">{r.category}</span>
                    </div>
                    <div className="text-sm text-gray-600 mt-2">{r.location}</div>
                    <div className="text-xs text-gray-400 mt-2 flex items-center gap-3">
                      <span className="flex items-center gap-1"> <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="1.5"><path d="M20 21v-2a4 4 0 00-3-3.87"/><path d="M4 21v-2a4 4 0 013-3.87"/></svg> {r.assignedTo || 'Unassigned'}</span>
                      <span className="flex items-center gap-1"> <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="1.5"><path d="M21 10h-6"/><path d="M3 21V7a2 2 0 012-2h12a2 2 0 012 2v14"/></svg> {r.date}</span>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end gap-2">
                    <span className={`text-xs px-2 py-1 rounded-full ${r.status === 'Resolved' ? 'bg-green-100 text-green-700' : r.status === 'In Progress' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>{r.status}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${r.urgency === 'High' ? 'bg-red-100 text-red-700' : r.urgency === 'Medium' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>{r.urgency}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <Link to="/reports" className="w-full inline-block text-center border border-gray-200 rounded-md py-2 text-sm hover:bg-gray-50">View All Reports</Link>
          </div>
        </div>
      </div>
    </main>
  )
}