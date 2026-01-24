import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Clock, 
  Users, 
  BarChart3, 
  Settings,
  ChevronRight
} from 'lucide-react'
import clsx from 'clsx'

const navigation = [
  {
    name: 'Dashboard',
    href: '/',
    icon: LayoutDashboard,
    description: 'Overview & stats'
  },
  {
    name: 'Attendance',
    href: '/attendance',
    icon: Clock,
    description: 'Check-in & Check-out'
  },
  {
    name: 'Employees',
    href: '/employees',
    icon: Users,
    description: 'Manage employees'
  },
  {
    name: 'Reports',
    href: '/reports',
    icon: BarChart3,
    description: 'Analytics & reports'
  },
  {
    name: 'Settings',
    href: '/settings',
    icon: Settings,
    description: 'System configuration'
  }
]

export default function Sidebar() {
  return (
    <div className="flex flex-col w-64 bg-gray-900">
      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon
          
          return (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) =>
                clsx(
                  'group flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200',
                  isActive
                    ? 'bg-primary-600 text-white shadow-lg'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon 
                    className={clsx(
                      'mr-3 h-5 w-5 flex-shrink-0',
                      isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
                    )} 
                  />
                  <div className="flex-1">
                    <div className="font-medium">{item.name}</div>
                    <div className={clsx(
                      'text-xs mt-0.5',
                      isActive ? 'text-primary-100' : 'text-gray-500 group-hover:text-gray-300'
                    )}>
                      {item.description}
                    </div>
                  </div>
                  <ChevronRight 
                    className={clsx(
                      'h-4 w-4 transition-transform',
                      isActive ? 'text-white rotate-90' : 'text-gray-500 group-hover:text-gray-300'
                    )} 
                  />
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-gray-800">
        <div className="text-xs text-gray-500 text-center">
          <div className="mb-1">Attendance System v1.0</div>
          <div>Face Recognition Technology</div>
        </div>
      </div>
    </div>
  )
}