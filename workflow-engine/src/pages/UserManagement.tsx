import { useState, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Search,
  Download,
  Mail,
  Calendar,
  Activity,
  DollarSign
} from 'lucide-react'

interface UserManagementProps {
  user: User
}

interface UserData {
  user_id: string
  email: string
  created_at: string
  totalWorkflows: number
  totalExecutions: number
  totalSpent: number
  lastActive: string
}

export function UserManagement({ user }: UserManagementProps) {
  const [users, setUsers] = useState<UserData[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      // Get all user workspaces
      const { data: workspaces, error: wsError } = await supabase
        .from('user_workspaces')
        .select('user_id, created_at')

      if (wsError) throw wsError

      // Get execution data for each user
      const { data: executions, error: exError } = await supabase
        .from('workflow_executions')
        .select('user_id, total_cost, created_at')

      if (exError) throw exError

      // Get workflows for each user
      const { data: workflows, error: wfError } = await supabase
        .from('workflows')
        .select('user_id, id')

      if (wfError) throw wfError

      // Aggregate user data
      const userMap = new Map<string, UserData>()

      workspaces?.forEach((ws) => {
        if (!userMap.has(ws.user_id)) {
          userMap.set(ws.user_id, {
            user_id: ws.user_id,
            email: `user-${ws.user_id.substring(0, 8)}@platform.com`,
            created_at: ws.created_at,
            totalWorkflows: 0,
            totalExecutions: 0,
            totalSpent: 0,
            lastActive: ws.created_at
          })
        }
      })

      // Add workflow counts
      workflows?.forEach((wf) => {
        const userData = userMap.get(wf.user_id)
        if (userData) {
          userData.totalWorkflows++
        }
      })

      // Add execution data
      executions?.forEach((exec) => {
        const userData = userMap.get(exec.user_id)
        if (userData) {
          userData.totalExecutions++
          userData.totalSpent += Number(exec.total_cost || 0)
          if (new Date(exec.created_at) > new Date(userData.lastActive)) {
            userData.lastActive = exec.created_at
          }
        }
      })

      setUsers(Array.from(userMap.values()))
    } catch (error) {
      console.error('Error loading users:', error)
    } finally {
      setLoading(false)
    }
  }

  const exportUsers = () => {
    const csv = [
      ['User ID', 'Email', 'Joined', 'Workflows', 'Executions', 'Total Spent', 'Last Active'].join(','),
      ...users.map(u => [
        u.user_id,
        u.email,
        new Date(u.created_at).toLocaleDateString(),
        u.totalWorkflows,
        u.totalExecutions,
        u.totalSpent.toFixed(2),
        new Date(u.lastActive).toLocaleDateString()
      ].join(','))
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `users-export-${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  const filteredUsers = users.filter(u =>
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.user_id.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading users...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                to="/admin"
                className="text-gray-400 hover:text-white transition"
              >
                <ArrowLeft className="w-6 h-6" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-white">User Management</h1>
                <p className="text-sm text-gray-400">Manage all platform users</p>
              </div>
            </div>
            <button
              onClick={exportUsers}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search users by email or ID..."
              className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <p className="text-gray-400 text-sm">Total Users</p>
            <p className="text-2xl font-bold text-white mt-1">{users.length}</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <p className="text-gray-400 text-sm">Total Workflows</p>
            <p className="text-2xl font-bold text-white mt-1">
              {users.reduce((sum, u) => sum + u.totalWorkflows, 0)}
            </p>
          </div>
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <p className="text-gray-400 text-sm">Total Executions</p>
            <p className="text-2xl font-bold text-white mt-1">
              {users.reduce((sum, u) => sum + u.totalExecutions, 0)}
            </p>
          </div>
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <p className="text-gray-400 text-sm">Total Revenue</p>
            <p className="text-2xl font-bold text-white mt-1">
              ${users.reduce((sum, u) => sum + u.totalSpent, 0).toFixed(2)}
            </p>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Joined
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Workflows
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Executions
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Total Spent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Last Active
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {filteredUsers.map((userData) => (
                <tr key={userData.user_id} className="hover:bg-gray-700/50 transition">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-purple-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold">
                          {userData.email.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-white">{userData.email}</div>
                        <div className="text-xs text-gray-400">{userData.user_id.substring(0, 16)}...</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-300">
                      <Calendar className="w-4 h-4 mr-2 text-gray-500" />
                      {new Date(userData.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                    {userData.totalWorkflows}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-white">
                      <Activity className="w-4 h-4 mr-2 text-green-500" />
                      {userData.totalExecutions}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-white">
                      <DollarSign className="w-4 h-4 mr-1 text-yellow-500" />
                      {userData.totalSpent.toFixed(2)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                    {new Date(userData.lastActive).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredUsers.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              No users found matching your search
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default UserManagement
