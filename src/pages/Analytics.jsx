import React, { useMemo } from 'react'
import reports from '../data/reports'
import { CheckCircle, Clock, Users, AlertTriangle } from 'lucide-react'

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js'
import { Line, Pie } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Title,
  Tooltip,
  Legend,
  ArcElement
)

function formatMonthYear(date) {
  const d = new Date(date)
  return d.toLocaleString('default', { month: 'short' })
}

export default function Analytics() {
  // Stats
  const totalReports = reports.length
  const resolvedCount = reports.filter((r) => r.status && r.status.toLowerCase() === 'resolved').length
  const resolutionRate = totalReports === 0 ? 0 : Math.round((resolvedCount / totalReports) * 100)
  const criticalIssues = reports.filter((r) => r.urgency && r.urgency.toLowerCase() === 'high').length

  // For demo: assume avg response time & citizen satisfaction (not present in reports)
  const avgResponseTime = 2.3
  const citizenSatisfaction = 4.2

  // Prepare monthly labels between min and max report dates
  const dates = reports.map((r) => new Date(r.date))
  const sortedDates = dates.slice().sort((a, b) => a - b)
  const months = useMemo(() => {
    if (sortedDates.length === 0) return []
    const start = new Date(sortedDates[0].getFullYear(), sortedDates[0].getMonth(), 1)
    let end = new Date(sortedDates[sortedDates.length - 1].getFullYear(), sortedDates[sortedDates.length - 1].getMonth(), 1)
    // Ensure at least 6 months range for a nicer chart
    const minEnd = new Date(start)
    minEnd.setMonth(minEnd.getMonth() + 5)
    if (end < minEnd) end = minEnd
    const labels = []
    const m = new Date(start)
    while (m <= end) {
      labels.push(formatMonthYear(m))
      m.setMonth(m.getMonth() + 1)
    }
    return labels
  }, [reports])

  // Count reports per month (reported) and resolved per month
  const { reportedSeries, resolvedSeries } = useMemo(() => {
    const reportedMap = new Map()
    const resolvedMap = new Map()
    reports.forEach((r) => {
      const d = new Date(r.date)
      const key = `${d.getFullYear()}-${d.getMonth()}`
      reportedMap.set(key, (reportedMap.get(key) || 0) + 1)
      if (r.status && r.status.toLowerCase() === 'resolved') {
        resolvedMap.set(key, (resolvedMap.get(key) || 0) + 1)
      }
    })

    const reported = months.map((lbl, idx) => {
      const tmp = new Date(sortedDates[0])
      tmp.setMonth(tmp.getMonth() + idx)
      const key = `${tmp.getFullYear()}-${tmp.getMonth()}`
      return reportedMap.get(key) || 0
    })
    const resolved = months.map((lbl, idx) => {
      const tmp = new Date(sortedDates[0])
      tmp.setMonth(tmp.getMonth() + idx)
      const key = `${tmp.getFullYear()}-${tmp.getMonth()}`
      return resolvedMap.get(key) || 0
    })
    return { reportedSeries: reported, resolvedSeries: resolved }
  }, [reports, months])

  const lineData = {
    labels: months,
    datasets: [
      {
        label: 'Resolved',
        data: resolvedSeries,
        fill: true,
        backgroundColor: 'rgba(59,130,246,0.12)',
        borderColor: 'rgba(59,130,246,0.9)',
        tension: 0.3,
        pointRadius: 3,
      },
      {
        label: 'Reported',
        data: reportedSeries,
        fill: true,
        backgroundColor: 'rgba(16,185,129,0.12)',
        borderColor: 'rgba(16,185,129,0.9)',
        tension: 0.3,
        pointRadius: 3,
      },
    ],
  }

  const lineOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { color: '#374151' },
      },
      x: { ticks: { color: '#374151' } },
    },
  }

  // Pie: issues by urgency
  const urgencyCounts = useMemo(() => {
    const counts = { High: 0, Medium: 0, Low: 0 }
    reports.forEach((r) => {
      const u = (r.urgency || '').toLowerCase()
      if (u === 'high') counts.High++
      else if (u === 'medium') counts.Medium++
      else counts.Low++
    })
    return counts
  }, [reports])

  const pieData = {
    labels: ['Medium', 'Low', 'High'],
    datasets: [
      {
        data: [urgencyCounts.Medium, urgencyCounts.Low, urgencyCounts.High],
        backgroundColor: ['#f59e0b', '#10b981', '#ef4444'],
        hoverOffset: 6,
      },
    ],
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-semibold">Analytics Dashboard</h1>
          <p className="text-sm text-gray-500">Performance insights and trends</p>
        </div>
        <div>
          <select className="border rounded px-3 py-2 text-sm">
            <option>Last 30 days</option>
            <option>Last 90 days</option>
            <option>Last year</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg p-5 shadow">
          <div className="text-sm text-gray-500">Resolution Rate</div>
          <div className="mt-2 flex items-center justify-between">
            <div>
              <div className="text-3xl font-bold">{resolutionRate}%</div>
              <div className="text-sm text-green-500 mt-1">↗ +5%</div>
            </div>
            <div className="text-green-500 text-2xl">
              <CheckCircle size={28} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-5 shadow">
          <div className="text-sm text-gray-500">Avg Response Time</div>
          <div className="mt-2 flex items-center justify-between">
            <div>
              <div className="text-3xl font-bold">{avgResponseTime} hrs</div>
              <div className="text-sm text-green-500 mt-1">↘ -0.5 hrs</div>
            </div>
            <div className="text-blue-500 text-2xl">
              <Clock size={28} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-5 shadow">
          <div className="text-sm text-gray-500">Citizen Satisfaction</div>
          <div className="mt-2 flex items-center justify-between">
            <div>
              <div className="text-3xl font-bold">{citizenSatisfaction}/5</div>
              <div className="text-sm text-green-500 mt-1">↗ +0.3</div>
            </div>
            <div className="text-purple-500 text-2xl">
              <Users size={28} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-5 shadow">
          <div className="text-sm text-gray-500">Critical Issues</div>
          <div className="mt-2 flex items-center justify-between">
            <div>
              <div className="text-3xl font-bold">{criticalIssues}</div>
              <div className="text-sm text-green-500 mt-1">↘ -3</div>
            </div>
            <div className="text-orange-500 text-2xl">
              <AlertTriangle size={28} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg p-6 shadow">
          <h3 className="text-lg font-medium mb-4">Resolution Trends</h3>
          <div>
            <Line data={lineData} options={lineOptions} />
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow">
          <h3 className="text-lg font-medium mb-4">Issues by Urgency</h3>
          <div className="flex items-center justify-center">
            <div style={{ width: 320 }}>
              <Pie data={pieData} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}