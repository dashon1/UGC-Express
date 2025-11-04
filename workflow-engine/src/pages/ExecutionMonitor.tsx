import { useState, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { useLocation, Link } from 'react-router-dom'
import { supabase, Workflow, WorkflowExecution, ExecutionStep } from '../lib/supabase'
import { ArrowLeft, Play, CheckCircle, XCircle, Clock, DollarSign, Loader2 } from 'lucide-react'

interface ExecutionMonitorProps {
  user: User
}

export default function ExecutionMonitor({ user }: ExecutionMonitorProps) {
  const location = useLocation()
  const workflowId = location.state?.workflowId

  const [workflow, setWorkflow] = useState<Workflow | null>(null)
  const [executions, setExecutions] = useState<WorkflowExecution[]>([])
  const [currentExecution, setCurrentExecution] = useState<WorkflowExecution | null>(null)
  const [executionSteps, setExecutionSteps] = useState<ExecutionStep[]>([])
  const [inputData, setInputData] = useState('{}')
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (workflowId) {
      loadWorkflow()
      loadExecutions()
    } else {
      loadAllExecutions()
    }
  }, [workflowId])

  useEffect(() => {
    if (currentExecution?.id) {
      loadExecutionSteps(currentExecution.id)
    }
  }, [currentExecution])

  const loadWorkflow = async () => {
    try {
      const { data, error } = await supabase
        .from('workflows')
        .select('*')
        .eq('id', workflowId)
        .maybeSingle()

      if (error) throw error
      setWorkflow(data)
    } catch (err) {
      console.error('Error loading workflow:', err)
    }
  }

  const loadExecutions = async () => {
    try {
      const { data, error } = await supabase
        .from('workflow_executions')
        .select('*')
        .eq('workflow_id', workflowId)
        .order('started_at', { ascending: false })

      if (error) throw error
      setExecutions(data || [])
    } catch (err) {
      console.error('Error loading executions:', err)
    }
  }

  const loadAllExecutions = async () => {
    try {
      const { data, error } = await supabase
        .from('workflow_executions')
        .select('*')
        .eq('user_id', user.id)
        .order('started_at', { ascending: false })

      if (error) throw error
      setExecutions(data || [])
    } catch (err) {
      console.error('Error loading executions:', err)
    }
  }

  const loadExecutionSteps = async (executionId: string) => {
    try {
      const { data, error } = await supabase
        .from('execution_steps')
        .select('*')
        .eq('execution_id', executionId)
        .order('started_at', { ascending: true })

      if (error) throw error
      setExecutionSteps(data || [])
    } catch (err) {
      console.error('Error loading execution steps:', err)
    }
  }

  const runWorkflow = async () => {
    if (!workflowId) return

    setRunning(true)
    try {
      let parsedInput = {}
      try {
        parsedInput = JSON.parse(inputData)
      } catch (e) {
        alert('Invalid JSON input')
        setRunning(false)
        return
      }

      const { data, error } = await supabase.functions.invoke('execute-workflow', {
        body: {
          workflowId,
          userId: user.id,
          inputData: parsedInput,
        },
      })

      if (error) throw error

      alert('Workflow executed successfully!')
      
      // Reload executions
      await loadExecutions()
      
      // Set current execution
      if (data?.data?.execution_id) {
        const { data: execData } = await supabase
          .from('workflow_executions')
          .select('*')
          .eq('id', data.data.execution_id)
          .maybeSingle()
        
        if (execData) {
          setCurrentExecution(execData)
        }
      }
    } catch (err) {
      console.error('Error running workflow:', err)
      alert('Failed to run workflow')
    } finally {
      setRunning(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-500" />
      case 'running':
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
      default:
        return <Clock className="w-5 h-5 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/20 text-green-400 border-green-500/50'
      case 'failed':
        return 'bg-red-500/20 text-red-400 border-red-500/50'
      case 'running':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/50'
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/50'
    }
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <nav className="bg-gray-800 border-b border-gray-700 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="text-gray-400 hover:text-white">
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white">
                {workflow ? workflow.name : 'All Executions'}
              </h1>
              {workflow && (
                <p className="text-sm text-gray-400">{workflow.description}</p>
              )}
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {workflowId && workflow && (
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 mb-8">
            <h2 className="text-lg font-semibold text-white mb-4">Run Workflow</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Input Data (JSON)
                </label>
                <textarea
                  value={inputData}
                  onChange={(e) => setInputData(e.target.value)}
                  className="w-full h-32 px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white font-mono text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder='{"key": "value"}'
                />
              </div>
              <button
                onClick={runWorkflow}
                disabled={running}
                className="flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {running ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Running...
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" />
                    Run Workflow
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-xl font-semibold text-white mb-4">Execution History</h2>
            <div className="space-y-3">
              {executions.length === 0 ? (
                <div className="bg-gray-800 rounded-xl p-8 border border-gray-700 text-center">
                  <Clock className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No executions yet</p>
                </div>
              ) : (
                executions.map((execution) => (
                  <div
                    key={execution.id}
                    onClick={() => setCurrentExecution(execution)}
                    className={`bg-gray-800 rounded-xl p-4 border cursor-pointer transition ${
                      currentExecution?.id === execution.id
                        ? 'border-purple-500'
                        : 'border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(execution.status)}
                        <span className={`text-xs px-2 py-1 rounded border ${getStatusColor(execution.status)}`}>
                          {execution.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-green-400">
                        <DollarSign className="w-4 h-4" />
                        <span className="text-sm font-semibold">{Number(execution.total_cost).toFixed(4)}</span>
                      </div>
                    </div>
                    <p className="text-gray-400 text-sm">
                      {new Date(execution.started_at).toLocaleString()}
                    </p>
                    {execution.error_message && (
                      <p className="text-red-400 text-xs mt-2">{execution.error_message}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-4">Execution Details</h2>
            {currentExecution ? (
              <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(currentExecution.status)}
                      <span className="text-white font-semibold">
                        {currentExecution.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-green-400">
                      <DollarSign className="w-5 h-5" />
                      <span className="text-lg font-bold">{Number(currentExecution.total_cost).toFixed(4)}</span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-400 space-y-1">
                    <p>Started: {new Date(currentExecution.started_at).toLocaleString()}</p>
                    {currentExecution.completed_at && (
                      <p>Completed: {new Date(currentExecution.completed_at).toLocaleString()}</p>
                    )}
                  </div>
                </div>

                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-white mb-2">Execution Steps</h3>
                  <div className="space-y-2">
                    {executionSteps.map((step, index) => (
                      <div key={step.id} className="bg-gray-700 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-gray-400 text-xs">Step {index + 1}</span>
                            <span className="text-white font-medium text-sm">{step.step_name}</span>
                          </div>
                          {getStatusIcon(step.status)}
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-400">{step.step_type}</span>
                          <span className="text-green-400 font-semibold">${Number(step.cost).toFixed(4)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {currentExecution.output_data && (
                  <div>
                    <h3 className="text-sm font-semibold text-white mb-2">Output</h3>
                    <div className="bg-gray-700 rounded-lg p-3">
                      <pre className="text-xs text-gray-300 overflow-auto">
                        {JSON.stringify(currentExecution.output_data, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-gray-800 rounded-xl p-8 border border-gray-700 text-center">
                <p className="text-gray-400">Select an execution to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
