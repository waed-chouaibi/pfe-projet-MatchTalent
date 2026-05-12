// src/components/Layout/Sidebar.jsx - COMPLETE WITH DARK MODE

import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  FileText,
  Brain,
  BarChart3,
  Flag,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const menuItems = [
  { path: '/', name: 'Dashboard', icon: LayoutDashboard },
  { path: '/users', name: 'Users Management', icon: Users },
  { path: '/companies', name: 'Companies Management', icon: Building2 },
  { path: '/jobs', name: 'Job Offers', icon: Briefcase },
  { path: '/applications', name: 'Applications', icon: FileText },
  { path: '/ai-settings', name: 'AI Settings', icon: Brain },
  { path: '/statistics', name: 'Statistics', icon: BarChart3 },
  { path: '/moderation', name: 'Reports / Moderation', icon: Flag },
  { path: '/settings', name: 'Settings', icon: Settings },
];

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <div
      className={`${
        collapsed ? 'w-20' : 'w-64'
      } bg-gradient-to-b from-gray-900 to-gray-800 dark:from-gray-900 dark:to-gray-800 text-white transition-all duration-300 ease-in-out flex flex-col shadow-xl`}
    >
      <div className="p-4 flex items-center justify-between border-b border-gray-700">
        {!collapsed && (
          <div className="flex items-center space-x-2">
            <Brain className="h-8 w-8 text-primary-400" />
            <span className="font-bold text-lg bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              MatchTalent
            </span>
          </div>
        )}
        {collapsed && <Brain className="h-8 w-8 text-primary-400 mx-auto" />}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded-lg hover:bg-gray-700 transition-colors"
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      <nav className="flex-1 mt-6">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-4 py-3 mx-2 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-primary-600 text-white shadow-lg'
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              } ${collapsed ? 'justify-center' : ''}`}
            >
              <Icon size={20} />
              {!collapsed && <span>{item.name}</span>}
              {collapsed && (
                <div className="absolute left-20 bg-gray-900 text-white text-sm px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                  {item.name}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700 text-center">
        {!collapsed ? (
          <p className="text-xs text-gray-500">© 2026 AI Recruit</p>
        ) : (
          <p className="text-xs text-gray-500">©</p>
        )}
      </div>
    </div>
  );
};

export default Sidebar;