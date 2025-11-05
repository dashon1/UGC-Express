import { useState, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { Link, useNavigate } from 'react-router-dom'
import { supabase, Workflow } from '../lib/supabase'
import { useTheme } from '../lib/theme'
import { 
  Workflow as WorkflowIcon, 
  Plus, 
  Play, 
  Clock, 
  DollarSign,
  LogOut,
  Sparkles,
  Image as ImageIcon,
  Video,
  Bot,
  HelpCircle,
  Lightbulb,
  BarChart3,
  Sun,
  Moon,
  Images,
  Shield,
  Plug
} from 'lucide-react'
import { useOnboarding } from '../hooks/useOnboarding'
import InteractiveOnboarding from '../components/onboarding/InteractiveOnboarding'
import { AIAssistant } from '../components/AIAssistant'
import { WorkflowAnalytics } from '../components/WorkflowAnalytics'
import { ResultGallery } from '../components/ResultGallery'

interface DashboardProps {
  user: User
}

export default function Dashboard({ user }: DashboardProps) {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const [workflows, setWorkflows] = useState<Workflow[]>([])
  const [templates, setTemplates] = useState<Workflow[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ total: 0, executions: 0, cost: 0 })
  const [activeTab, setActiveTab] = useState<'workflows' | 'ai-insights' | 'analytics' | 'gallery'>('workflows')
  const [selectedWorkflowForAnalytics, setSelectedWorkflowForAnalytics] = useState<Workflow | null>(null)
  const { loadOnboardingState, startOnboarding } = useOnboarding()

  useEffect(() => {
    loadWorkflows()
    loadTemplates()
    loadStats()
    loadOnboardingState(user.id)
  }, [user])

  const loadWorkflows = async () => {
    try {
      const { data, error } = await supabase
        .from('workflows')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_template', false)
        .order('created_at', { ascending: false })

      if (error) throw error
      setWorkflows(data || [])
    } catch (err) {
      console.error('Error loading workflows:', err)
    }
  }

  const loadTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from('workflows')
        .select('*')
        .eq('is_template', true)
        .order('created_at', { ascending: false })

      if (error) throw error
      setTemplates(data || [])
    } catch (err) {
      console.error('Error loading templates:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      const { data: executions } = await supabase
        .from('workflow_executions')
        .select('total_cost')
        .eq('user_id', user.id)

      const totalCost = executions?.reduce((sum, e) => sum + Number(e.total_cost), 0) || 0

      setStats({
        total: workflows.length,
        executions: executions?.length || 0,
        cost: totalCost
      })
    } catch (err) {
      console.error('Error loading stats:', err)
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
  }

  const useTemplate = async (template: Workflow) => {
    try {
      const { data, error } = await supabase.functions.invoke('workflow-management', {
        body: {
          action: 'create',
          userId: user.id,
          workflow: {
            name: `${template.name} (Copy)`,
            description: template.description,
            workflow_schema: template.workflow_schema,
            is_template: false
          }
        }
      })

      if (error) throw error
      
      if (data?.data && data.data[0]) {
        navigate(`/builder/${data.data[0].id}`)
      }
    } catch (err) {
      console.error('Error using template:', err)
      alert('Failed to use template')
    }
  }

  const getWorkflowIcon = (type: string) => {
    switch (type) {
      case 'ai_agent': return <Bot className="w-5 h-5" />
      case 'image_generation': return <ImageIcon className="w-5 h-5" />
      case 'video_generation': return <Video className="w-5 h-5" />
      default: return <Sparkles className="w-5 h-5" />
    }
  }

  const handleApplySuggestion = async (suggestion: any) => {
    try {
      const { data, error } = await supabase.functions.invoke('workflow-management', {
        body: {
          action: 'create',
          userId: user.id,
          workflow: {
            name: suggestion.workflow.name,
            description: suggestion.workflow.description,
            workflow_schema: { steps: suggestion.workflow.steps },
            is_template: false
          }
        }
      })

      if (error) throw error
      
      if (data?.data && data.data[0]) {
        navigate(`/builder/${data.data[0].id}`)
      }
    } catch (err) {
      console.error('Error applying suggestion:', err)
      alert('Failed to create workflow from suggestion')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-white text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <InteractiveOnboarding />
      
      <nav className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-purple-600 p-2 rounded-lg">
                <WorkflowIcon className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">MiniMax AI Workflow Engine</span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                to="/integrations"
                className="flex items-center gap-2 px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition"
                title="Integrations"
              >
                <Plug className="w-4 h-4" />
                <span className="text-sm">Integrations</span>
              </Link>
              <Link
                to="/admin"
                className="flex items-center gap-2 px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition"
                title="Admin Dashboard"
              >
                <Shield className="w-4 h-4" />
                <span className="text-sm">Admin</span>
              </Link>
              <button
                onClick={toggleTheme}
                className="flex items-center gap-2 px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition"
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                onClick={startOnboarding}
                data-onboarding="tutorial-btn"
                className="flex items-center gap-2 px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition"
                title="Show tutorial"
              >
                <HelpCircle className="w-4 h-4" />
                <span className="text-sm">Tutorial</span>
              </button>
              <span className="text-gray-300 text-sm">{user.email}</span>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Navigation */}
        <div className="mb-8 border-b border-gray-700">
          <div className="flex gap-6">
            <button
              onClick={() => setActiveTab('workflows')}
              className={`pb-4 px-2 font-medium transition-colors relative ${
                activeTab === 'workflows'
                  ? 'text-purple-400'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <WorkflowIcon className="w-5 h-5" />
                <span>Workflows</span>
              </div>
              {activeTab === 'workflows' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-400" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('ai-insights')}
              className={`pb-4 px-2 font-medium transition-colors relative ${
                activeTab === 'ai-insights'
                  ? 'text-purple-400'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5" />
                <span>AI Insights</span>
                <span className="bg-purple-500/20 text-purple-400 text-xs px-2 py-0.5 rounded-full">New</span>
              </div>
              {activeTab === 'ai-insights' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-400" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`pb-4 px-2 font-medium transition-colors relative ${
                activeTab === 'analytics'
                  ? 'text-purple-400'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                <span>Analytics</span>
              </div>
              {activeTab === 'analytics' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-400" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('gallery')}
              className={`pb-4 px-2 font-medium transition-colors relative ${
                activeTab === 'gallery'
                  ? 'text-purple-400'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Images className="w-5 h-5" />
                <span>Gallery</span>
              </div>
              {activeTab === 'gallery' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-400" />
              )}
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'workflows' && (
          <>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700" data-onboarding="stats-workflows">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Workflows</p>
                <p className="text-3xl font-bold text-white mt-1">{stats.total}</p>
              </div>
              <div className="bg-purple-600/20 p-3 rounded-lg">
                <WorkflowIcon className="w-6 h-6 text-purple-400" />
              </div>
            </div>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Executions</p>
                <p className="text-3xl font-bold text-white mt-1">{stats.executions}</p>
              </div>
              <div className="bg-blue-600/20 p-3 rounded-lg">
                <Clock className="w-6 h-6 text-blue-400" />
              </div>
            </div>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Cost</p>
                <p className="text-3xl font-bold text-white mt-1">${stats.cost.toFixed(2)}</p>
              </div>
              <div className="bg-green-600/20 p-3 rounded-lg">
                <DollarSign className="w-6 h-6 text-green-400" />
              </div>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Workflow Templates</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {templates.map((template, index) => {
              const firstStepType = template.workflow_schema.steps[0]?.type || 'ai_agent'
              return (
                <div 
                  key={template.id} 
                  className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-purple-500 transition cursor-pointer"
                  data-onboarding={`template-card-${index}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="bg-purple-600/20 p-3 rounded-lg">
                      {getWorkflowIcon(firstStepType)}
                    </div>
                    <button
                      onClick={() => useTemplate(template)}
                      data-onboarding-action="use-template"
                      className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded-lg transition"
                    >
                      Use Template
                    </button>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{template.name}</h3>
                  <p className="text-gray-400 text-sm mb-4">{template.description}</p>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>{template.workflow_schema.steps.length} steps</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">My Workflows</h2>
            <Link
              to="/builder"
              data-onboarding="create-workflow-btn"
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
            >
              <Plus className="w-5 h-5" />
              Create Workflow
            </Link>
          </div>

          {workflows.length === 0 ? (
            <div className="bg-gray-800 rounded-xl p-12 border border-gray-700 text-center">
              <WorkflowIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No workflows yet</h3>
              <p className="text-gray-400 mb-6">Get started by creating a new workflow or using a template</p>
              <Link
                to="/builder"
                className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
              >
                <Plus className="w-5 h-5" />
                Create Your First Workflow
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {workflows.map((workflow) => (
                <div key={workflow.id} className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-purple-500 transition">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-white mb-1">{workflow.name}</h3>
                      <p className="text-gray-400 text-sm mb-2">{workflow.description}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>{workflow.workflow_schema.steps.length} steps</span>
                        <span>Created {new Date(workflow.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedWorkflowForAnalytics(workflow)
                          setActiveTab('analytics')
                        }}
                        className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition flex items-center gap-2"
                      >
                        <BarChart3 className="w-4 h-4" />
                        Analytics
                      </button>
                      <Link
                        to={`/builder/${workflow.id}`}
                        className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition"
                      >
                        Edit
                      </Link>
                      <Link
                        to={`/executions`}
                        state={{ workflowId: workflow.id }}
                        className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
                      >
                        <Play className="w-4 h-4" />
                        Run
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
          </>
        )}

        {/* AI Insights Tab */}
        {activeTab === 'ai-insights' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">AI-Powered Workflow Suggestions</h2>
              <p className="text-gray-400">Get intelligent workflow recommendations based on your industry and goals</p>
            </div>
            <AIAssistant userId={user.id} onApplySuggestion={handleApplySuggestion} />
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div>
            {selectedWorkflowForAnalytics ? (
              <>
                <div className="mb-6 flex items-center justify-between">
                  <button
                    onClick={() => setSelectedWorkflowForAnalytics(null)}
                    className="text-purple-400 hover:text-purple-300 transition"
                  >
                    ← Back to workflow selection
                  </button>
                </div>
                <WorkflowAnalytics 
                  workflowId={selectedWorkflowForAnalytics.id}
                  workflowName={selectedWorkflowForAnalytics.name}
                />
              </>
            ) : (
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-white mb-2">Workflow Analytics</h2>
                  <p className="text-gray-400">Select a workflow to view detailed performance analytics and AI-powered insights</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {workflows.map((workflow) => (
                    <button
                      key={workflow.id}
                      onClick={() => setSelectedWorkflowForAnalytics(workflow)}
                      className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-purple-500 transition text-left"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="bg-purple-600/20 p-3 rounded-lg">
                          <BarChart3 className="w-6 h-6 text-purple-400" />
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold text-white mb-2">{workflow.name}</h3>
                      <p className="text-gray-400 text-sm mb-3">{workflow.description}</p>
                      <div className="text-purple-400 text-sm font-medium">View Analytics →</div>
                    </button>
                  ))}
                  {workflows.length === 0 && (
                    <div className="col-span-full bg-gray-800 rounded-xl p-12 border border-gray-700 text-center">
                      <BarChart3 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-white mb-2">No workflows to analyze</h3>
                      <p className="text-gray-400 mb-6">Create workflows to view analytics</p>
                      <button
                        onClick={() => setActiveTab('workflows')}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
                      >
                        <Plus className="w-5 h-5" />
                        Go to Workflows
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'gallery' && (
          <ResultGallery user={user} />
        )}
      </div>
    </div>
  )
}
