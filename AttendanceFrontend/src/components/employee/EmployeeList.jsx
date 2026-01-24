import { useState, useMemo } from 'react'
import { Search, Plus, Users, Filter, Grid, List } from 'lucide-react'
import Button from '../common/Button'
import EmployeeCard from './EmployeeCard'
import Loading from '../common/Loading'
import Alert from '../common/Alert'

export default function EmployeeList({ 
  employees = [], 
  isLoading = false, 
  error = null,
  onAdd,
  onDelete,
  onView 
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('all')
  const [viewMode, setViewMode] = useState('grid') // 'grid' | 'list'

  // Get unique departments
  const departments = useMemo(() => {
    const depts = [...new Set(employees.map(emp => emp.department).filter(Boolean))]
    return depts.sort()
  }, [employees])

  // Filter employees
  const filteredEmployees = useMemo(() => {
    let filtered = employees

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(emp =>
        emp.name.toLowerCase().includes(query) ||
        emp.employee_id.toLowerCase().includes(query) ||
        (emp.department && emp.department.toLowerCase().includes(query)) ||
        (emp.position && emp.position.toLowerCase().includes(query)) ||
        (emp.email && emp.email.toLowerCase().includes(query))
      )
    }

    // Department filter
    if (departmentFilter !== 'all') {
      filtered = filtered.filter(emp => emp.department === departmentFilter)
    }

    return filtered
  }, [employees, searchQuery, departmentFilter])

  // Statistics
  const stats = useMemo(() => {
    return {
      total: employees.length,
      ready: employees.filter(emp => emp.embeddings_count >= 5).length,
      minimum: employees.filter(emp => emp.embeddings_count >= 3 && emp.embeddings_count < 5).length,
      needPhotos: employees.filter(emp => emp.embeddings_count < 3).length
    }
  }, [employees])

  if (isLoading) {
    return <Loading text="Loading employees..." />
  }

  if (error) {
    return (
      <Alert
        type="error"
        title="Failed to load employees"
        message={error}
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Employees</h2>
          <p className="text-gray-600">Manage employee profiles and face recognition</p>
        </div>
        
        <Button onClick={onAdd} className="flex items-center space-x-2">
          <Plus className="w-4 h-4" />
          <span>Add Employee</span>
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-gray-500" />
            <span className="text-sm text-gray-600">Total</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {stats.total}
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full" />
            <span className="text-sm text-gray-600">Ready</span>
          </div>
          <div className="text-2xl font-bold text-green-600 mt-1">
            {stats.ready}
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-yellow-500 rounded-full" />
            <span className="text-sm text-gray-600">Minimum</span>
          </div>
          <div className="text-2xl font-bold text-yellow-600 mt-1">
            {stats.minimum}
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full" />
            <span className="text-sm text-gray-600">Need Photos</span>
          </div>
          <div className="text-2xl font-bold text-red-600 mt-1">
            {stats.needPhotos}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search employees..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>

          {/* Department Filter */}
          <div className="sm:w-48">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="input-field pl-10 appearance-none"
              >
                <option value="all">All Departments</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
          </div>

          {/* View Mode */}
          <div className="flex border border-gray-300 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 ${viewMode === 'grid' ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 ${viewMode === 'list' ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Results Info */}
      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>
          Showing {filteredEmployees.length} of {employees.length} employees
        </span>
        
        {searchQuery && (
          <span>
            Search results for "{searchQuery}"
          </span>
        )}
      </div>

      {/* Employee Grid/List */}
      {filteredEmployees.length === 0 ? (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchQuery || departmentFilter !== 'all' ? 'No employees found' : 'No employees yet'}
          </h3>
          <p className="text-gray-600 mb-4">
            {searchQuery || departmentFilter !== 'all' 
              ? 'Try adjusting your search or filter criteria'
              : 'Get started by adding your first employee'
            }
          </p>
          {!searchQuery && departmentFilter === 'all' && (
            <Button onClick={onAdd}>
              Add First Employee
            </Button>
          )}
        </div>
      ) : (
        <div className={
          viewMode === 'grid' 
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
            : 'space-y-4'
        }>
          {filteredEmployees.map((employee) => (
            <EmployeeCard
              key={employee.employee_id}
              employee={employee}
              onDelete={onDelete}
              onView={onView}
            />
          ))}
        </div>
      )}
    </div>
  )
}