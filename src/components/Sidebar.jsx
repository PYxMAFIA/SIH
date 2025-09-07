import { NavLink } from "react-router-dom";
import { LayoutDashboard, FileText, Map, Building2, BarChart3, Settings } from "lucide-react";

export default function Sidebar() {
  const linkClass =
    "flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100";
  const activeClass = "bg-blue-600 text-white hover:bg-blue-700";

  return (
    <aside className="w-60 h-screen bg-white border-r border-gray-200 p-4">
      <nav className="space-y-2">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `${linkClass} ${isActive ? activeClass : ""}`}
        >
          <LayoutDashboard className="w-5 h-5" />
          Dashboard
        </NavLink>

        <NavLink
          to="/reports"
          className={({ isActive }) => `${linkClass} ${isActive ? activeClass : ""}`}
        >
          <FileText className="w-5 h-5" />
          Reports
        </NavLink>

        <NavLink
          to="/map"
          className={({ isActive }) => `${linkClass} ${isActive ? activeClass : ""}`}
        >
          <Map className="w-5 h-5" />
          Map View
        </NavLink>

        <NavLink
          to="/departments"
          className={({ isActive }) => `${linkClass} ${isActive ? activeClass : ""}`}
        >
          <Building2 className="w-5 h-5" />
          Departments
        </NavLink>

        <NavLink
          to="/analytics"
          className={({ isActive }) => `${linkClass} ${isActive ? activeClass : ""}`}
        >
          <BarChart3 className="w-5 h-5" />
          Analytics
        </NavLink>

        <NavLink
          to="/settings"
          className={({ isActive }) => `${linkClass} ${isActive ? activeClass : ""}`}
        >
          <Settings className="w-5 h-5" />
          Settings
        </NavLink>
      </nav>
    </aside>
  );
}
