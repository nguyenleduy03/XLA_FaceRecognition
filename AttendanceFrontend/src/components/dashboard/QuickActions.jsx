import { Clock, UserPlus, Users, BarChart3, Camera, FileText } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Button from '../common/Button'

export default function QuickActions() {
  const navigate = useNavigate()

  const actions = [
    {
      id: 'checkin',
      title: 'Quick Check In',
      description: 'Start attendance tracking',
      icon: Clock,
      color: 'bg-green-600 hover:bg-green-700',
      onClick: () => navigate('/attendance')
    },
    {
      id: 'add-employee',
      title: 'Add Employee',
      description: 'Register new employee',
      icon: UserPlus,
      color: 'bg-blue-600 hover:bg-blue-700',
      onClick: () => navigate('/employees?action=add')
    },
    {
      id: 'view-employees',
      title: 'View Employees',
      description: 'Manage employee list',
      icon: Users,
      color: 'bg-purple-600 hover:bg-purple-700',
      onClick: () => navigate('/employees')
    },
    {
      id: 'reports',
      title: 'View Reports',
      description: 'Attendance analytics',
      icon: BarChart3,
      color: 'bg-orange-600 hover:bg-orange-700',
      onClick: () => navigate('/reports')
    }
  ]

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {actions.map((action) => {
          const Icon = action.icon
          
          return (
            <button
              key={action.id}
              onClick={action.onClick}
              className={`${action.color} text-white p-4 rounded-lg transition-colors text-left group`}
            >
              <div className="flex items-start space-x-3">
                <Icon className="w-6 h-6 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium mb-1">{action.title}</h4>
                  <p className="text-sm opacity-90">{action.description}</p>
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {/* Additional Actions */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h4 className="text-sm font-medium text-gray-700 mb-3">More Actions</h4>
        
        <div className="space-y-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/attendance')}
            className="w-full justify-start"
          >
            <Camera className="w-4 h-4 mr-2" />
            Face Recognition Test
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/reports')}
            className="w-full justify-start"
          >
            <FileText className="w-4 h-4 mr-2" />
            Export Attendance Data
          </Button>
        </div>
      </div>
    </div>
  )
}