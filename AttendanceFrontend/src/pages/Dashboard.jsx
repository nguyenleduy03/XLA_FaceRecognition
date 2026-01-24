import { useState, useEffect } from 'react'
import { Users, Clock, CheckCircle, XCircle, TrendingUp } from 'lucide-react'
import StatsCard from '../components/dashboard/StatsCard'
import QuickActions from '../components/dashboard/QuickActions'
import Loading from '../components/common/Loading'
import Alert from '../components/common/Alert'
import { useEmployees } from '../hooks/useEmployees'
import attendanceService from '../services/attendance'

export default function Dashboard() {
  const { employees, isLoading: employeesLoading, stats } = useEmployees()
  const [attendanceStats, setAttendanceStats] = useState(null)
  const [isLoadingAttendance, setIsLoadingAttendance] = useState(true)
  const [error, setError] = useState(null)

  // Load attendance statistics
  useEffect(() => {
    const loadAttendanceStats = async () => {
      try {
        setIsLoadingAttendance(true)
        const todayReport = await attendanceService.getTodaySummary()
        
        if (todayReport.success) {
          setAttendanceStats(todayReport)
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setIsLoadingAttendance(false)
      }
    }

    loadAttendanceStats()
  }, [])

  if (employeesLoading || isLoadingAttendance) {
    return <Loading text="Loading dashboard..." />
  }

  if (error) {
    return (
      <Alert
        type="error"
        title="Dashboard Error"
        message={error}
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Welcome to the Attendance Management System
        </p>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Employees"
          value={stats?.total || 0}
          icon={Users}
          color="blue"
          subtitle="Registered in system"
        />
        
        <StatsCard
          title="Ready for Recognition"
          value={stats?.withPhotos || 0}
          icon={CheckCircle}
          color="green"
          subtitle="With face photos"
        />
        
        <StatsCard
          title="Today's Check-ins"
          value={attendanceStats?.total_checkins || 0}
          icon={Clock}
          color="purple"
          subtitle="Employees present"
        />
        
        <StatsCard
          title="Currently Present"
          value={attendanceStats?.currently_present || 0}
          icon={TrendingUp}
          color="yellow"
          subtitle="In the office"
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard
          title="Need Photos"
          value={stats?.withoutPhotos || 0}
          icon={XCircle}
          color="red"
          subtitle="Employees without face data"
        />
        
        <StatsCard
          title="Today's Check-outs"
          value={attendanceStats?.total_checkouts || 0}
          icon={Clock}
          color="blue"
          subtitle="Completed work"
        />
        
        <StatsCard
          title="Attendance Rate"
          value={attendanceStats?.attendance_rate ? `${attendanceStats.attendance_rate}%` : '--'}
          icon={TrendingUp}
          color="green"
          subtitle="Today's participation"
        />
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <QuickActions />
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Recent Activity
            </h3>
            
            {attendanceStats?.recent_activities?.length > 0 ? (
              <div className="space-y-3">
                {attendanceStats.recent_activities.slice(0, 5).map((activity, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className={`w-2 h-2 rounded-full ${
                      activity.action === 'checkin' ? 'bg-green-500' : 'bg-red-500'
                    }`} />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {activity.employee_name}
                      </p>
                      <p className="text-xs text-gray-600">
                        {activity.action === 'checkin' ? 'Checked in' : 'Checked out'} at {activity.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Clock className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No recent activity</p>
                <p className="text-sm">Attendance records will appear here</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">System Status</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-green-500 rounded-full" />
            <div>
              <p className="text-sm font-medium text-gray-900">AttendanceService</p>
              <p className="text-xs text-gray-600">Connected (Port 5003)</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-green-500 rounded-full" />
            <div>
              <p className="text-sm font-medium text-gray-900">Face Recognition</p>
              <p className="text-xs text-gray-600">Facenet512 Model Ready</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-green-500 rounded-full" />
            <div>
              <p className="text-sm font-medium text-gray-900">Database</p>
              <p className="text-xs text-gray-600">SQLite Connected</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}