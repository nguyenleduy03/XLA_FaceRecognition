import { useState, useEffect } from 'react'
import { Calendar, Download, Users, Clock, BarChart3 } from 'lucide-react'
import Button from '../components/common/Button'
import Loading from '../components/common/Loading'
import Alert from '../components/common/Alert'
import StatsCard from '../components/dashboard/StatsCard'
import attendanceService from '../services/attendance'
import { formatDateTime } from '../utils/helpers'

export default function Reports() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [reportData, setReportData] = useState(null)
  const [attendanceHistory, setAttendanceHistory] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  // Load report data
  const loadReportData = async (date) => {
    setIsLoading(true)
    setError(null)

    try {
      const [dailyReport, history] = await Promise.all([
        attendanceService.getDailyReport(date),
        attendanceService.getHistory({ date, limit: 50 })
      ])

      if (dailyReport.success) {
        setReportData(dailyReport)
      }

      if (history.success) {
        setAttendanceHistory(history.history)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  // Load data on mount and date change
  useEffect(() => {
    loadReportData(selectedDate)
  }, [selectedDate])

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value)
  }

  const handleExport = () => {
    if (!attendanceHistory.length) return

    // Create CSV content
    const headers = ['Employee ID', 'Name', 'Action', 'Time', 'Confidence']
    const csvContent = [
      headers.join(','),
      ...attendanceHistory.map(record => [
        record.employee_id,
        record.employee_name || 'Unknown',
        record.action,
        formatDateTime(record.timestamp).full,
        record.confidence ? `${(record.confidence * 100).toFixed(1)}%` : 'N/A'
      ].join(','))
    ].join('\n')

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `attendance_report_${selectedDate}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (error) {
    return (
      <Alert
        type="error"
        title="Failed to load reports"
        message={error}
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports</h1>
          <p className="text-gray-600 mt-1">Attendance analytics and data export</p>
        </div>

        <div className="flex items-center space-x-3">
          {/* Date Picker */}
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="date"
              value={selectedDate}
              onChange={handleDateChange}
              className="input-field pl-10 pr-4"
            />
          </div>

          {/* Export Button */}
          <Button
            onClick={handleExport}
            disabled={!attendanceHistory.length}
            className="flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <Loading text="Loading report data..." />
      ) : (
        <>
          {/* Daily Statistics */}
          {reportData && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatsCard
                title="Total Check-ins"
                value={reportData.total_checkins || 0}
                icon={Clock}
                color="green"
                subtitle="Employees arrived"
              />
              
              <StatsCard
                title="Total Check-outs"
                value={reportData.total_checkouts || 0}
                icon={Clock}
                color="red"
                subtitle="Employees departed"
              />
              
              <StatsCard
                title="Currently Present"
                value={reportData.currently_present || 0}
                icon={Users}
                color="blue"
                subtitle="In the office"
              />
              
              <StatsCard
                title="Attendance Rate"
                value={reportData.attendance_rate ? `${reportData.attendance_rate}%` : '--'}
                icon={BarChart3}
                color="purple"
                subtitle="Participation rate"
              />
            </div>
          )}

          {/* Attendance History Table */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Attendance History - {new Date(selectedDate).toLocaleDateString('vi-VN')}
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                {attendanceHistory.length} records found
              </p>
            </div>

            {attendanceHistory.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Employee
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Action
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Time
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Confidence
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {attendanceHistory.map((record, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {record.employee_name || 'Unknown'}
                            </div>
                            <div className="text-sm text-gray-500">
                              ID: {record.employee_id}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            record.action === 'checkin'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {record.action === 'checkin' ? 'Check In' : 'Check Out'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div>{formatDateTime(record.timestamp).date}</div>
                          <div className="text-gray-500">{formatDateTime(record.timestamp).time}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {record.confidence ? (
                            <span className={`font-medium ${
                              record.confidence >= 0.8 ? 'text-green-600' :
                              record.confidence >= 0.7 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                              {(record.confidence * 100).toFixed(1)}%
                            </span>
                          ) : (
                            <span className="text-gray-400">N/A</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No attendance records</h3>
                <p className="text-gray-600">
                  No attendance data found for {new Date(selectedDate).toLocaleDateString('vi-VN')}
                </p>
              </div>
            )}
          </div>

          {/* Summary Information */}
          {reportData && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Summary</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Peak Hours</h4>
                  <div className="space-y-1 text-sm text-gray-600">
                    <div>Most check-ins: 8:00 AM - 9:00 AM</div>
                    <div>Most check-outs: 5:00 PM - 6:00 PM</div>
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Recognition Accuracy</h4>
                  <div className="space-y-1 text-sm text-gray-600">
                    <div>Average confidence: {reportData.avg_confidence ? `${(reportData.avg_confidence * 100).toFixed(1)}%` : 'N/A'}</div>
                    <div>Failed recognitions: {reportData.failed_recognitions || 0}</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}