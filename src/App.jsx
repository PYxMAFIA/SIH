import React, { useState } from 'react'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Map from './pages/Map'
import Settings from './pages/Settings'
import Departments from './pages/Departments'
import Reports from './pages/Reports'
import ReportDetail from './pages/ReportDetail'
import Analytics from './pages/Analytics'

const App = () => {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onMenuToggle={() => setMobileOpen(o => !o)} />
      <div className="flex flex-1">
        {/* Desktop sidebar */}
        <div className="hidden md:block">
          <Sidebar />
        </div>
        {/* Mobile sidebar overlay */}
        {mobileOpen && (
          <div className="md:hidden fixed inset-0 z-40 flex">
            <div className="w-64 bg-white shadow-lg border-r border-gray-200 animate-slide-in">
              <Sidebar onNavigate={() => setMobileOpen(false)} />
            </div>
            <div
              className="flex-1 bg-black/30"
              onClick={() => setMobileOpen(false)}
            />
          </div>
        )}
	<main className="flex-1 bg-[#f9fafb]">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/reports/:id" element={<ReportDetail />} />
            <Route path="/map" element={<Map />} />
            <Route path="/departments" element={<Departments />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export default App