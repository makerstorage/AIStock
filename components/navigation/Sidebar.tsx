"use client";

import { BarChart3, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active?: boolean;
}

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

const navigationItems: NavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Stock Dashboard',
    icon: BarChart3,
  },
  // Future items will be added here
];

export function Sidebar({ activeView, onViewChange, collapsed = false, onToggleCollapse }: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {collapsed && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onToggleCollapse}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed left-0 top-0 h-full bg-white border-r border-gray-200 z-50 transition-transform duration-300 ease-in-out",
        "w-64",
        collapsed ? "lg:translate-x-0" : "lg:translate-x-0",
        collapsed ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <BarChart3 className="h-8 w-8 text-blue-600" />
            <span className="text-lg font-semibold text-gray-900">FinDash</span>
          </div>

          {/* Mobile close button */}
          <button
            onClick={onToggleCollapse}
            className="lg:hidden p-2 rounded-md hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="mt-6 px-3">
          <ul className="space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;

              return (
                <li key={item.id}>
                  <button
                    onClick={() => {
                      onViewChange(item.id);
                      // Close mobile sidebar after selection
                      if (onToggleCollapse && window.innerWidth < 1024) {
                        onToggleCollapse();
                      }
                    }}
                    className={cn(
                      "w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-150 ease-in-out",
                      isActive
                        ? "bg-blue-50 text-blue-700 border-r-2 border-blue-700"
                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    )}
                  >
                    <Icon className={cn(
                      "mr-3 h-5 w-5 flex-shrink-0",
                      isActive ? "text-blue-700" : "text-gray-400"
                    )} />
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Future: User section can go here */}
      </div>

      {/* Mobile menu button */}
      <button
        onClick={onToggleCollapse}
        className="lg:hidden fixed top-4 left-4 z-60 p-2 bg-white border border-gray-200 rounded-md shadow-sm"
      >
        <Menu className="h-5 w-5" />
      </button>
    </>
  );
}