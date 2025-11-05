import { useState, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { Link } from 'react-router-dom'
import { 
  ArrowLeft, Users, Activity, TrendingUp, DollarSign, 
  Calendar, Download, Filter, Search, BarChart3 
} from 'lucide-react'
import { supabase } from '../lib/supabase'

interface EnhancedCRMProps {
  user: User
}

interface UserStats {
  total_users: number
  active_users: number
  new_users_this_month: number
  total_revenue: number
  avg_workflows_per_user: number
  churn_rate: number
}

interface UserActivity {
  user_id: string
  email: string
  total_workflows: number
  total_executions: number
  total_cost: number
  last_active: string
  subscription_tier: string
  company_name: string
}

interface IntegrationUsage {
  integration_type: string
  count: number
  success_rate: number
}

export default function EnhancedCRM({ user }: EnhancedCRMProps) {
  const [stats, setStats] = useState<UserStats | null>(null)
  const [userActivities, setUserActivities] = useState<UserActivity[]>([])
  const [integrationUsage, setIntegrationUsage] = useState<IntegrationUsage[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterTier, setFilterTier] = useState('all')
  const [timeRange, setTimeRange] = useState('30d')

  useEffect(() => {
    loadCRMData()
  }, [timeRange, filterTier])

  const loadCRMData = async () => {
    try {
      setLoading(true)
      
      // Load overall stats
      await loadStats()
      
      // Load user activities
      await loadUserActivities()
      
      // Load integration usage
      await loadIntegrationUsage()
      
    } catch (err) {
      console.error('Error loading CRM data:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      // Get total users
      const { count: totalUsers } = await supabase
        .from('user_workspaces')
        .select('*', { count: 'exact', head: true })

      // Get active users (had activity in last 30 days)
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      
      const { data: activeWorkflows } = await supabase
        .from('workflow_executions')
        .select('user_id')
        .gte('created_at', thirtyDaysAgo.toISOString())

      const activeUsers = new Set(activeWorkflows?.map(w => w.user_id) || []).size

      // Get new users this month
      const startOfMonth = new Date()
      startOfMonth.setDate(1)
      startOfMonth.setHours(0, 0, 0, 0)

      const { count: newUsers } = await supabase
        .from('user_workspaces')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', startOfMonth.toISOString())

      // Get total revenue (sum of all costs)
      const { data: workspaces } = await supabase
        .from('user_workspaces')
        .select('total_usage_cost')

      const totalRevenue = workspaces?.reduce((sum, w) => sum + (Number(w.total_usage_cost) || 0), 0) || 0

      // Get avg workflows per user
      const { data: workflows } = await supabase
        .from('workflows')
        .select('user_id')

      const avgWorkflows = workflows ? workflows.length / (totalUsers || 1) : 0

      setStats({
        total_users: totalUsers || 0,
        active_users: activeUsers,
        new_users_this_month: newUsers || 0,
        total_revenue: totalRevenue,
        avg_workflows_per_user: avgWorkflows,
        churn_rate: 0 // Calculate based on historical data
      })
    } catch (err) {
      console.error('Error loading stats:', err)
    }
  }

  const loadUserActivities = async () => {
    try {
      // Get all users with their workspaces
      const { data: workspaces } = await supabase
        .from('user_workspaces')
        .select('user_id, total_usage_cost, created_at')

      if (!workspaces) return

      // Get user profiles
      const { data: profiles } = await supabase
        .from('user_profiles')
        .select('user_id, company_name, subscription_tier')

      const profilesMap = new Map(profiles?.map(p => [p.user_id, p]) || [])

      // Get workflow counts
      const { data: workflows } = await supabase
        .from('workflows')
        .select('user_id')

      const workflowCounts = new Map<string, number>()
      workflows?.forEach(w => {
        workflowCounts.set(w.user_id, (workflowCounts.get(w.user_id) || 0) + 1)
      })

      // Get execution counts
      const { data: executions } = await supabase
        .from('workflow_executions')
        .select('user_id, created_at')

      const executionCounts = new Map<string, number>()
      const lastActive = new Map<string, string>()
      executions?.forEach(e => {
        executionCounts.set(e.user_id, (executionCounts.get(e.user_id) || 0) + 1)
        const current = lastActive.get(e.user_id)
        if (!current || e.created_at > current) {
          lastActive.set(e.user_id, e.created_at)
        }
      })

      // Get user emails
      const { data: { users } } = await supabase.auth.admin.listUsers()

      const activities: UserActivity[] = workspaces.map(w => {
        const profile = profilesMap.get(w.user_id)
        const userAuth = users?.find((u: any) => u.id === w.user_id)
        
        return {
          user_id: w.user_id,
          email: userAuth?.email || 'Unknown',
          total_workflows: workflowCounts.get(w.user_id) || 0,
          total_executions: executionCounts.get(w.user_id) || 0,
          total_cost: Number(w.total_usage_cost) || 0,
          last_active: lastActive.get(w.user_id) || w.created_at,
          subscription_tier: profile?.subscription_tier || 'free',
          company_name: profile?.company_name || 'N/A'
        }
      })

      setUserActivities(activities.sort((a, b) => b.total_cost - a.total_cost))
    } catch (err) {
      console.error('Error loading user activities:', err)
    }
  }

  const loadIntegrationUsage = async () => {
    try {
      const { data: integrations } = await supabase
        .from('integration_configs')
        .select('integration_type')

      if (!integrations) return

      const typeCounts = new Map<string, number>()
      integrations.forEach(i => {
        typeCounts.set(i.integration_type, (typeCounts.get(i.integration_type) || 0) + 1)
      })

      // Get execution data for success rates
      const { data: executions } = await supabase
        .from('integration_executions')
        .select('integration_type, status')

      const successCounts = new Map<string, { total: number; success: number }>()
      executions?.forEach(e => {
        const current = successCounts.get(e.integration_type) || { total: 0, success: 0 }
        current.total++
        if (e.status === 'success') current.success++
        successCounts.set(e.integration_type, current)
      })

      const usage: IntegrationUsage[] = Array.from(typeCounts.entries()).map(([type, count]) => {
        const stats = successCounts.get(type) || { total: 0, success: 0 }
        return {
          integration_type: type,
          count,
          success_rate: stats.total > 0 ? (stats.success / stats.total) * 100 : 0
        }
      })

      setIntegrationUsage(usage)
    } catch (err) {
      console.error('Error loading integration usage:', err)
    }
  }

  const exportData = () => {
    const csv = [
      ['Email', 'Company', 'Tier', 'Workflows', 'Executions', 'Cost', 'Last Active'].join(','),
      ...filteredActivities.map(a => 
        [a.email, a.company_name, a.subscription_tier, a.total_workflows, 
         a.total_executions, a.total_cost, new Date(a.last_active).toLocaleDateString()].join(',')
      )
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `crm-export-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const filteredActivities = userActivities.filter(activity => {
    const matchesSearch = activity.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          activity.company_name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesTier = filterTier === 'all' || activity.subscription_tier === filterTier
    return matchesSearch && matchesTier
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading CRM data...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <nav className="bg-gray-800 border-b border-gray-700 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/admin" className="text-gray-400 hover:text-white">
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <h1 className="text-2xl font-bold text-white">Enhanced CRM Dashboard</h1>
          </div>
          <button
            onClick={exportData}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
          >
            <Download className="w-5 h-5" />
            Export Data
          </button>
        </div>
      </nav>

      <div className="p-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-8">
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-5 h-5 text-blue-400" />
              <span className="text-xs text-gray-400">Total</span>
            </div>
            <div className="text-2xl font-bold text-white">{stats?.total_users || 0}</div>
            <div className="text-sm text-gray-400">Total Users</div>
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <Activity className="w-5 h-5 text-green-400" />
              <span className="text-xs text-gray-400">30d</span>
            </div>
            <div className="text-2xl font-bold text-white">{stats?.active_users || 0}</div>
            <div className="text-sm text-gray-400">Active Users</div>
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="w-5 h-5 text-purple-400" />
              <span className="text-xs text-gray-400">MTD</span>
            </div>
            <div className="text-2xl font-bold text-white">{stats?.new_users_this_month || 0}</div>
            <div className="text-sm text-gray-400">New This Month</div>
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="w-5 h-5 text-yellow-400" />
              <span className="text-xs text-gray-400">Total</span>
            </div>
            <div className="text-2xl font-bold text-white">${(stats?.total_revenue || 0).toFixed(2)}</div>
            <div className="text-sm text-gray-400">Revenue</div>
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <BarChart3 className="w-5 h-5 text-cyan-400" />
              <span className="text-xs text-gray-400">Avg</span>
            </div>
            <div className="text-2xl font-bold text-white">{(stats?.avg_workflows_per_user || 0).toFixed(1)}</div>
            <div className="text-sm text-gray-400">Workflows/User</div>
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <Calendar className="w-5 h-5 text-red-400" />
              <span className="text-xs text-gray-400">Rate</span>
            </div>
            <div className="text-2xl font-bold text-white">{(stats?.churn_rate || 0).toFixed(1)}%</div>
            <div className="text-sm text-gray-400">Churn Rate</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 mb-8">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search users..."
                  className="w-full pl-10 pr-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={filterTier}
                onChange={(e) => setFilterTier(e.target.value)}
                className="px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              >
                <option value="all">All Tiers</option>
                <option value="free">Free</option>
                <option value="pro">Pro</option>
                <option value="enterprise">Enterprise</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-gray-400" />
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              >
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
                <option value="all">All Time</option>
              </select>
            </div>
          </div>
        </div>

        {/* User Activities Table */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg overflow-hidden mb-8">
          <div className="p-6 border-b border-gray-700">
            <h2 className="text-xl font-bold text-white">User Activity & Analytics</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Company</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Tier</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Workflows</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Executions</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Revenue</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Last Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {filteredActivities.map((activity) => (
                  <tr key={activity.user_id} className="hover:bg-gray-700/50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-white">{activity.email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-300">{activity.company_name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded ${
                        activity.subscription_tier === 'enterprise' ? 'bg-purple-600/20 text-purple-400' :
                        activity.subscription_tier === 'pro' ? 'bg-blue-600/20 text-blue-400' :
                        'bg-gray-600/20 text-gray-400'
                      }`}>
                        {activity.subscription_tier}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      {activity.total_workflows}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      {activity.total_executions}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-white font-semibold">
                      ${activity.total_cost.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      {new Date(activity.last_active).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Integration Usage */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <h2 className="text-xl font-bold text-white mb-6">Integration Usage</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {integrationUsage.map((integration) => (
              <div key={integration.integration_type} className="bg-gray-700 rounded-lg p-4">
                <div className="text-lg font-semibold text-white capitalize mb-2">
                  {integration.integration_type}
                </div>
                <div className="text-2xl font-bold text-purple-400 mb-1">
                  {integration.count}
                </div>
                <div className="text-sm text-gray-400">
                  {integration.success_rate.toFixed(1)}% success
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
