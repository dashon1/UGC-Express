import { useState, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { Link } from 'react-router-dom'
import {
  Users,
  Workflow as WorkflowIcon,
  Play,
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowLeft
} from 'lucide-react'

interface AdminDashboardProps {
  user: User
}

interface DashboardStats {
  totalUsers: number
  uniqueUsers: number
  totalWorkflows: number
  totalExecutions: number
  totalRevenue: string
  successRate: string
  openTickets: number
  totalTickets: number
}

export function AdminDashboard({ user }: AdminDashboardProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardStats()
  }, [])

  const loadDashboardStats = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('admin-analytics', {
        body: { action: 'dashboard_stats' }
      })

      if (error) throw error
      setStats(data.data)
    } catch (error) {
      console.error('Error loading admin stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading admin dashboard...</div>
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
                to="/"
                className="text-gray-400 hover:text-white transition"
              >
                <ArrowLeft className="w-6 h-6" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
                <p className="text-sm text-gray-400">Platform Analytics & Management</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-400">Total Users</h3>
              <Users className="w-5 h-5 text-blue-400" />
            </div>
            <p className="text-3xl font-bold text-white">{stats?.uniqueUsers || 0}</p>
            <p className="text-xs text-gray-500 mt-1">
              {stats?.totalUsers || 0} workspace entries
            </p>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-400">Total Workflows</h3>
              <WorkflowIcon className="w-5 h-5 text-purple-400" />
            </div>
            <p className="text-3xl font-bold text-white">{stats?.totalWorkflows || 0}</p>
            <p className="text-xs text-gray-500 mt-1">Created by users</p>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-400">Total Executions</h3>
              <Play className="w-5 h-5 text-green-400" />
            </div>
            <p className="text-3xl font-bold text-white">{stats?.totalExecutions || 0}</p>
            <p className="text-xs text-green-500 mt-1">
              {stats?.successRate || 0}% success rate
            </p>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-400">Total Revenue</h3>
              <DollarSign className="w-5 h-5 text-yellow-400" />
            </div>
            <p className="text-3xl font-bold text-white">${stats?.totalRevenue || '0.00'}</p>
            <p className="text-xs text-gray-500 mt-1">Platform earnings</p>
          </div>
        </div>

        {/* Support Tickets */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-400" />
              Support Tickets
            </h2>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-900 rounded-lg">
              <p className="text-2xl font-bold text-orange-400">{stats?.openTickets || 0}</p>
              <p className="text-sm text-gray-400 mt-1">Open</p>
            </div>
            <div className="text-center p-4 bg-gray-900 rounded-lg">
              <p className="text-2xl font-bold text-green-400">
                {(stats?.totalTickets || 0) - (stats?.openTickets || 0)}
              </p>
              <p className="text-sm text-gray-400 mt-1">Resolved</p>
            </div>
            <div className="text-center p-4 bg-gray-900 rounded-lg">
              <p className="text-2xl font-bold text-blue-400">{stats?.totalTickets || 0}</p>
              <p className="text-sm text-gray-400 mt-1">Total</p>
            </div>
          </div>
        </div>

        {/* Business Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-400" />
              Platform Health
            </h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Success Rate</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 h-2 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500"
                      style={{ width: `${stats?.successRate || 0}%` }}
                    />
                  </div>
                  <span className="text-green-400 font-semibold">{stats?.successRate || 0}%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Average Revenue per Execution</span>
                <span className="text-white font-semibold">
                  ${stats?.totalExecutions && stats?.totalRevenue
                    ? (parseFloat(stats.totalRevenue) / stats.totalExecutions).toFixed(3)
                    : '0.000'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Workflows per User</span>
                <span className="text-white font-semibold">
                  {stats?.uniqueUsers
                    ? (stats.totalWorkflows / stats.uniqueUsers).toFixed(1)
                    : '0.0'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-400" />
              Quick Actions
            </h2>
            <div className="space-y-3">
              <Link
                to="/admin/users"
                className="block w-full px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition text-left"
              >
                View All Users
              </Link>
              <button
                onClick={() => alert('Workflow analytics page coming soon!')}
                className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition text-left"
              >
                Workflow Analytics
              </button>
              <button
                onClick={() => {
                  const csv = 'Platform,MiniMax AI Workflow Engine\nUsers,' + stats?.uniqueUsers + '\nWorkflows,' + stats?.totalWorkflows
                  const blob = new Blob([csv], { type: 'text/csv' })
                  const url = window.URL.createObjectURL(blob)
                  const a = document.createElement('a')
                  a.href = url
                  a.download = 'platform-report.csv'
                  a.click()
                }}
                className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition text-left"
              >
                Export Reports
              </button>
              <button
                onClick={() => alert('Ticket management page coming soon!')}
                className="w-full px-4 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition text-left"
              >
                Manage Support Tickets
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
