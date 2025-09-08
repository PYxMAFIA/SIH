import React from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import reports from '../data/reports'
import IssueMap from '../components/IssueMap'

export default function ReportDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const report = reports.find((r) => r.id === id)

  if (!report) {
    return (
      <main className="p-6">
        <div className="bg-white rounded-lg p-6">Report not found</div>
      </main>
    )
  }

  const markers = [{ id: report.id, title: report.category, position: [report.lat, report.lng], color: report.urgency === 'High' ? '#ef4444' : report.urgency === 'Medium' ? '#f59e0b' : '#10b981' }]

  return (
    <main className="p-6">
      <div className="flex items-center gap-4 mb-6">
        <button className="text-sm text-gray-600" onClick={() => navigate(-1)}>&larr; Back to Reports</button>
        <h1 className="text-xl font-semibold">Issue Detail - {report.id}</h1>
        <div className="text-sm text-gray-500">Manage and track issue resolution</div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg p-6 shadow">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-medium text-lg">Issue Overview</h2>
                <div className="mt-2">
                  <div className="text-sm text-gray-600">Category</div>
                  <div className="inline-block px-2 py-1 bg-gray-100 rounded text-sm mt-2">{report.category}</div>
                </div>
                <div className="mt-3 text-sm text-gray-700">{report.description}</div>
                <div className="mt-3 text-xs text-gray-500">Report Date: {report.date}</div>
              </div>
              <div className="text-right">
                <div className={`inline-block px-2 py-1 rounded text-xs font-semibold ${report.status === 'Resolved' ? 'bg-green-100 text-green-800' : report.status === 'In Progress' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>{report.status}</div>
                <div className={`mt-2 inline-block px-2 py-1 rounded text-xs font-semibold ${report.urgency === 'High' ? 'bg-red-100 text-red-800' : report.urgency === 'Medium' ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'}`}>{report.urgency}</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 shadow">
            <h3 className="font-medium mb-3">Photo Evidence</h3>
            <div className="grid grid-cols-2 gap-3">
              {(report.photos || []).length === 0 ? (
                <div className="col-span-2 text-sm text-gray-500">No photos attached</div>
              ) : (
                (report.photos || []).map((p, i) => (
                  <img key={i} src={p} alt={`photo-${i}`} className="w-full h-40 object-cover rounded" />
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 shadow">
            <h3 className="font-medium mb-3">Location Map</h3>
            <div className="h-64 rounded overflow-hidden">
              <IssueMap markers={markers} center={[report.lat, report.lng]} zoom={15} />
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 shadow">
            <h3 className="font-medium mb-3">Comments & Updates</h3>
            <div className="space-y-4">
              {(report.updates || []).map((u, idx) => (
                <div key={idx} className="border-l-4 border-blue-200 pl-3">
                  <div className="text-sm font-medium">{u.author} <span className="text-xs text-gray-500 ml-2">{u.role}</span></div>
                  <div className="text-sm text-gray-700 mt-1">{u.text}</div>
                  <div className="text-xs text-gray-400 mt-1">{u.date}</div>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <textarea className="w-full border rounded p-3" placeholder="Add an update..." />
              <div className="flex gap-2 mt-2">
                <button className="px-4 py-2 bg-blue-600 text-white rounded">Add Comment</button>
                <button className="px-4 py-2 border rounded">Upload Photo</button>
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="bg-white rounded-lg p-4 shadow">
            <h4 className="font-medium">Citizen Information</h4>
            <div className="text-sm text-gray-700 mt-2">{report.citizen}</div>
            <div className="text-xs text-gray-500 mt-1">{report.citizenEmail || ''}</div>
            <div className="text-xs text-gray-500 mt-1">{report.citizenPhone || ''}</div>
          </div>

          <div className="bg-white rounded-lg p-4 shadow">
            <h4 className="font-medium">Assignment</h4>
            <div className="mt-2">
              <select className="w-full border rounded px-3 py-2">
                <option>John Smith - Roads</option>
                <option>Field Inspector</option>
              </select>
              <button className="w-full mt-3 px-3 py-2 bg-green-600 text-white rounded">Update Assignment</button>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 shadow">
            <h4 className="font-medium">Progress Timeline</h4>
            <div className="text-sm text-gray-700 mt-2">{report.timelinePercent || 0}% Complete</div>
            <div className="mt-3 space-y-3">
              {(report.timeline || []).map((t, i) => (
                <div key={i} className="text-xs text-gray-600">
                  <div className="font-medium">{t.title}</div>
                  <div className="text-gray-500">{t.date}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 shadow">
            <h4 className="font-medium">Quick Actions</h4>
            <div className="space-y-2 mt-3">
              <button className="w-full px-3 py-2 border rounded">Mark as Resolved</button>
              <button className="w-full px-3 py-2 border rounded">Request More Info</button>
              <button className="w-full px-3 py-2 border rounded text-red-600">Reject Report</button>
            </div>
          </div>
        </aside>
      </div>
    </main>
  )
}
