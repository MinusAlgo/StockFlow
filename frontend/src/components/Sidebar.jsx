import {
  Package,
  LayoutDashboard,
  ShoppingCart,
  FolderTree,
  Settings,
  Receipt,
  X,
} from 'lucide-react'

import { NavLink } from 'react-router-dom'

const menuItems = [
  {
    name: 'Dashboard',
    path: '/',
    icon: LayoutDashboard,
  },
  {
    name: 'Products',
    path: '/products',
    icon: Package,
  },
  {
    name: 'Categories',
    path: '/categories',
    icon: FolderTree,
  },
  {
    name: 'New Sale',
    path: '/sales',
    icon: ShoppingCart,
  },
  {
    name: 'Sales History',
    path: '/sales-history',
    icon: Receipt,
  },
  {
    name: 'Settings',
    path: '/settings',
    icon: Settings,
  },
]

function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 z-40
          h-screen w-64 bg-slate-950
          text-white flex flex-col
          transition-transform duration-300
          lg:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex items-center justify-between p-6">

          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl">
              <Package size={25} />
            </div>

            <div>
              <h1 className="text-xl font-bold">
                StockFlow
              </h1>

              <p className="text-xs text-slate-400">
                Inventory Management
              </p>
            </div>
          </div>

          <button
            className="lg:hidden"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={22} />
          </button>

        </div>

        <div className="px-6 mt-6 mb-3">
          <p className="text-xs font-semibold tracking-widest text-slate-500">
            MAIN MENU
          </p>
        </div>

        <nav className="px-4 space-y-2 flex-1 overflow-y-auto">

          {menuItems.map((item) => {

            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3
                  rounded-xl text-sm font-medium transition-colors
                  ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon size={20} />
                {item.name}
              </NavLink>
            )
          })}

        </nav>

        <div className="border-t border-slate-800 p-6">
          <p className="text-sm text-slate-400">
            StockFlow v1.0
          </p>

          <p className="text-xs text-slate-500 mt-1">
            Management System
          </p>
        </div>

      </aside>
    </>
  )
}

export default Sidebar