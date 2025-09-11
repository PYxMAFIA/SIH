import { Search, Bell, User, Menu } from "lucide-react";
import { Link } from "react-router-dom";

export default function Navbar({ onMenuToggle }) {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <button
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
            onClick={onMenuToggle}
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link to="/" className="flex items-center group" aria-label="Go to dashboard">
            <img src="/hellogov.png" alt="Hello Gov Logo" className="w-10 h-10 rounded-xl object-contain" />
            <span className="text-lg font-semibold tracking-wide text-gray-800 group-hover:text-gray-600">Hello Gov</span>
          </Link>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-4 md:space-x-6">
          {/* Search Bar to the left of notification */}
          <div className="relative w-40 sm:w-56 md:w-72 hidden xs:block">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search reports, locations..."
              className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Notifications */}
          <div className="relative">
            <Bell className="w-5 h-5 text-gray-600 cursor-pointer" />
            <span className="absolute -top-1 -right-2 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">
              3
            </span>
          </div>

          {/* User Profile */}
          <div className="flex items-center space-x-2 cursor-pointer">
            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
              <User className="w-5 h-5 text-gray-600" />
            </div>
            <span className="text-sm font-medium text-gray-800">Admin User</span>
          </div>
        </div>
      </div>
    </header>
  );
}
