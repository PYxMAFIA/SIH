import React, { useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { CheckCircle, Clock, Circle } from 'lucide-react'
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

  // Local UI state (no backend): status and updates
  const [status, setStatus] = useState(report.status)
  const [updates, setUpdates] = useState(report.updates || [])
  // Default assignment updated to Indian staff naming
  const [assignedStaff, setAssignedStaff] = useState('Rajesh Kumar - Roads')

  // Build a friendly progress timeline from the report status and date
  const buildTimeline = (r) => {
    const base = new Date(r.date + 'T09:30:00')
    const steps = [
      {
        key: 'received',
        title: 'Report Received',
        at: new Date(base),
        description: 'Issue reported by citizen',
      },
      {
        key: 'assessment',
        title: 'Initial Assessment',
        at: new Date(base.getTime() + 1000 * 60 * 105), // +1h45m
        description: 'Field inspection completed',
      },
      {
        key: 'assigned',
        title: 'Work Assigned',
        at: new Date(base.getTime() + 1000 * 60 * 270), // +4h30m
        description: 'Task assigned to responsible team',
      },
      {
        key: 'inprogress',
        title: 'In Progress',
        at: new Date(base.getTime() + 1000 * 60 * 1380), // next day 8:00 AM approx
        description: 'Repair work in progress',
      },
      {
        key: 'completed',
        title: 'Completed',
        at: new Date(base.getTime() + 1000 * 60 * 2400), // next day evening
        description: 'Issue resolved and verified',
      },
    ]

    const statusToIndex = {
      Received: 0,
      'In Progress': 3,
      Resolved: 4,
      Rejected: 0,
    }
    const currentIdx = statusToIndex[r.status] ?? 0
    const percent = r.status === 'Resolved' ? 100 : r.status === 'In Progress' ? 60 : r.status === 'Rejected' ? 0 : 20

    const enriched = steps.map((s, i) => ({
      ...s,
      state: i < currentIdx ? 'done' : i === currentIdx && r.status !== 'Resolved' ? 'current' : i === 4 && r.status === 'Resolved' ? 'done' : 'pending',
    }))

    return { steps: enriched, percent }
  }

  const { steps: timelineSteps, percent: timelinePercent } = buildTimeline({ ...report, status })

  const formatDateTime = (d) =>
    d.toLocaleString(undefined, {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })

  // Quick Actions handlers (local state only)
  const handleResolve = () => {
    if (status === 'Resolved') return
    setStatus('Resolved')
    setUpdates((prev) => [
      ...prev,
      {
        author: 'System',
        role: 'Action',
        text: 'Marked as Resolved',
        date: new Date().toLocaleString(),
      },
    ])
  }

  const handleRequestInfo = () => {
    setUpdates((prev) => [
      ...prev,
      {
        author: 'System',
        role: 'Action',
        text: 'Requested more information from the citizen',
        date: new Date().toLocaleString(),
      },
    ])
  }

  const handleReject = () => {
    if (status === 'Resolved' || status === 'Rejected') return
    setStatus('Rejected')
    setUpdates((prev) => [
      ...prev,
      {
        author: 'System',
        role: 'Action',
        text: 'Report rejected',
        date: new Date().toLocaleString(),
      },
    ])
  }

  const handleUpdateAssignment = () => {
    setUpdates((prev) => [
      ...prev,
      {
        author: 'System',
        role: 'Assignment',
        text: `Assigned to ${assignedStaff}`,
        date: new Date().toLocaleString(),
      },
    ])
  }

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
                <div className={`inline-block px-2 py-1 rounded text-xs font-semibold ${status === 'Resolved' ? 'bg-green-100 text-green-800' : status === 'In Progress' ? 'bg-blue-100 text-blue-800' : status === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>{status}</div>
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
              {(updates || []).map((u, idx) => (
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

          {/* Assignment (local only, gov-style) */}
          <div className="bg-white rounded-lg p-4 shadow">
            <h4 className="font-medium">Assignment</h4>
            <div className="text-sm text-gray-700 mt-2">Assigned Staff</div>
            <div className="mt-2">
              <select
                value={assignedStaff}
                onChange={(e) => setAssignedStaff(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
              >
                <option>Rajesh Kumar - Roads</option>
                <option>Priya Verma - Sanitation</option>
                <option>Amit Kumar - Utilities</option>
                <option>Neha Singh - Parks & Recreation</option>
                <option>Rakesh Gupta - Roads & Infrastructure</option>
              </select>
            </div>
            <button
              onClick={handleUpdateAssignment}
              className="mt-3 w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Update Assignment
            </button>
          </div>

          <div className="bg-white rounded-lg p-4 shadow">
            <h4 className="font-medium mb-2">Progress Timeline</h4>
            {/* Progress bar */}
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
        className="h-full bg-green-600 rounded-full transition-all"
                style={{ width: `${timelinePercent}%` }}
              />
            </div>
      <div className="text-sm text-gray-600 mt-2">{timelinePercent}% Complete</div>

            {/* Steps */}
            <div className="mt-4 space-y-4">
              {timelineSteps.map((s, i) => (
                <div key={s.key} className="flex items-start gap-3">
                  {s.state === 'done' ? (
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                  ) : s.state === 'current' ? (
                    <Clock className="w-5 h-5 text-gray-500 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-gray-400 mt-0.5" />
                  )}
                  <div>
                    <div className="font-medium text-gray-900 flex items-center gap-2">
                      <span>{s.title}</span>
                      {s.key === 'completed' && status !== 'Resolved' && (
                        <span className="text-xs text-gray-500">Pending</span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500">{formatDateTime(s.at)}</div>
                    <div className="text-sm text-gray-600 mt-1">{s.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 shadow">
            <h4 className="font-medium">Quick Actions</h4>
            <div className="space-y-2 mt-3">
              <button
                onClick={handleResolve}
                disabled={status === 'Resolved' || status === 'Rejected'}
                className="w-full px-3 py-2 rounded text-sm font-medium bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Mark as Resolved
              </button>
              <button
                onClick={handleRequestInfo}
                disabled={status === 'Resolved' || status === 'Rejected'}
                className="w-full px-3 py-2 rounded text-sm font-medium border border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Request More Info
              </button>
              <button
                onClick={handleReject}
                disabled={status === 'Resolved' || status === 'Rejected'}
                className="w-full px-3 py-2 rounded text-sm font-medium border border-red-200 text-red-700 bg-red-50 hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Reject Report
              </button>
            </div>
          </div>
        </aside>
      </div>
    </main>
  )
}
