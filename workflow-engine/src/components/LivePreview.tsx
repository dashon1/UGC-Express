import { useState } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { Play, Clock, CheckCircle, AlertCircle, Loader2, Eye } from 'lucide-react'

interface LivePreviewProps {
  workflowId: string
  workflowSchema: any
  user: User
  onComplete?: (results: any) => void
}

interface StepResult {
  stepId: string
  stepName: string
  status: 'pending' | 'running' | 'completed' | 'error'
  output?: any
  error?: string
  startTime?: number
  endTime?: number
  cost?: number
}

export function LivePreview({ workflowId, workflowSchema, user, onComplete }: LivePreviewProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [stepResults, setStepResults] = useState<StepResult[]>([])
  const [totalCost, setTotalCost] = useState(0)
  const [totalTime, setTotalTime] = useState(0)
  const [showPreview, setShowPreview] = useState(false)

  const simulateWorkflow = async () => {
    if (!workflowSchema?.steps || workflowSchema.steps.length === 0) {
      alert('No steps configured in workflow')
      return
    }

    setIsRunning(true)
    setShowPreview(true)
    setCurrentStep(0)
    setTotalCost(0)
    setTotalTime(0)

    // Initialize step results
    const initialResults: StepResult[] = workflowSchema.steps.map((step: any) => ({
      stepId: step.id,
      stepName: step.name,
      status: 'pending'
    }))
    setStepResults(initialResults)

    // Simulate each step
    for (let i = 0; i < workflowSchema.steps.length; i++) {
      setCurrentStep(i)
      const step = workflowSchema.steps[i]

      // Update status to running
      setStepResults(prev => prev.map((result, idx) =>
        idx === i ? { ...result, status: 'running', startTime: Date.now() } : result
      ))

      try {
        // Simulate step execution with realistic timing
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000))

        // Generate simulated output based on step type
        const output = generateStepOutput(step)
        const stepCost = calculateStepCost(step)
        const stepTime = Date.now() - (stepResults[i].startTime || Date.now())

        // Update step result
        setStepResults(prev => prev.map((result, idx) =>
          idx === i ? {
            ...result,
            status: 'completed',
            output,
            endTime: Date.now(),
            cost: stepCost
          } : result
        ))

        setTotalCost(prev => prev + stepCost)
        setTotalTime(prev => prev + stepTime)

      } catch (error: any) {
        // Handle step error
        setStepResults(prev => prev.map((result, idx) =>
          idx === i ? {
            ...result,
            status: 'error',
            error: error.message,
            endTime: Date.now()
          } : result
        ))
        break
      }
    }

    setIsRunning(false)
    
    // Save results if all steps completed
    const allCompleted = stepResults.every(r => r.status === 'completed')
    if (allCompleted && onComplete) {
      onComplete(stepResults)
    }
  }

  const executeRealWorkflow = async () => {
    setIsRunning(true)
    setShowPreview(true)

    try {
      const { data, error } = await supabase.functions.invoke('execute-workflow', {
        body: {
          workflowId,
          userId: user.id,
          mode: 'preview' // Special preview mode
        }
      })

      if (error) throw error

      // Process real-time results
      if (data?.data) {
        const execution = data.data
        
        // Update step results from execution
        if (execution.steps) {
          setStepResults(execution.steps.map((step: any) => ({
            stepId: step.step_id,
            stepName: step.step_name,
            status: step.status === 'completed' ? 'completed' : 'error',
            output: step.output,
            error: step.error_message,
            cost: step.cost || 0
          })))
        }

        setTotalCost(execution.total_cost || 0)
        
        if (onComplete) {
          onComplete(execution)
        }
      }
    } catch (error: any) {
      console.error('Workflow execution error:', error)
      alert('Execution failed: ' + error.message)
    } finally {
      setIsRunning(false)
    }
  }

  const generateStepOutput = (step: any) => {
    switch (step.type) {
      case 'ai_agent':
        return {
          type: 'text',
          content: `Generated AI response for "${step.name}". This is a simulated output showing how the AI agent would respond based on your configuration. In production, this would be the actual AI-generated content.`,
          model: step.config?.model || 'minimax-ai'
        }
      case 'image_generation':
        return {
          type: 'image',
          url: 'https://via.placeholder.com/400x400/9333ea/ffffff?text=Generated+Image',
          prompt: step.config?.prompt || 'Generated image',
          style: step.config?.style || 'modern'
        }
      case 'video_generation':
        return {
          type: 'video',
          url: 'https://www.w3schools.com/html/mov_bbb.mp4',
          duration: step.config?.duration || 30,
          resolution: step.config?.resolution || '1080p'
        }
      case 'data_processing':
        return {
          type: 'data',
          recordsProcessed: Math.floor(Math.random() * 1000) + 100,
          processingTime: Math.floor(Math.random() * 5000) + 500
        }
      default:
        return {
          type: 'generic',
          message: 'Step completed successfully'
        }
    }
  }

  const calculateStepCost = (step: any): number => {
    const baseCosts: Record<string, number> = {
      ai_agent: 0.002,
      image_generation: 0.04,
      video_generation: 0.12,
      photo_automation: 0.03,
      data_processing: 0.001
    }
    return baseCosts[step.type] || 0.001
  }

  const getStatusIcon = (status: StepResult['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-400" />
      case 'running':
        return <Loader2 className="w-5 h-5 text-purple-400 animate-spin" />
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-400" />
      default:
        return <Clock className="w-5 h-5 text-gray-500" />
    }
  }

  const renderStepOutput = (result: StepResult) => {
    if (!result.output) return null

    switch (result.output.type) {
      case 'text':
        return (
          <div className="bg-gray-900 rounded p-3 mt-2">
            <p className="text-sm text-gray-300">{result.output.content}</p>
            <p className="text-xs text-gray-500 mt-1">Model: {result.output.model}</p>
          </div>
        )
      case 'image':
        return (
          <div className="mt-2">
            <img 
              src={result.output.url} 
              alt={result.output.prompt}
              className="w-full max-w-xs rounded-lg border border-gray-700"
            />
            <p className="text-xs text-gray-500 mt-1">Style: {result.output.style}</p>
          </div>
        )
      case 'video':
        return (
          <div className="mt-2">
            <video 
              src={result.output.url}
              controls
              className="w-full max-w-md rounded-lg border border-gray-700"
            />
            <p className="text-xs text-gray-500 mt-1">
              Duration: {result.output.duration}s | Resolution: {result.output.resolution}
            </p>
          </div>
        )
      case 'data':
        return (
          <div className="bg-gray-900 rounded p-3 mt-2">
            <p className="text-sm text-gray-300">
              Processed {result.output.recordsProcessed} records
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Processing time: {result.output.processingTime}ms
            </p>
          </div>
        )
      default:
        return (
          <div className="bg-gray-900 rounded p-3 mt-2">
            <p className="text-sm text-gray-300">{result.output.message}</p>
          </div>
        )
    }
  }

  return (
    <div className="space-y-4">
      {/* Control Buttons */}
      <div className="flex gap-3">
        <button
          onClick={simulateWorkflow}
          disabled={isRunning}
          className="flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition font-medium"
        >
          {isRunning ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Running Preview...
            </>
          ) : (
            <>
              <Eye className="w-5 h-5" />
              Preview Workflow
            </>
          )}
        </button>
        
        <button
          onClick={executeRealWorkflow}
          disabled={isRunning}
          className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition font-medium"
        >
          <Play className="w-5 h-5" />
          Execute Live
        </button>
      </div>

      {/* Preview Panel */}
      {showPreview && (
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white">Live Preview</h3>
            <div className="flex gap-6 text-sm">
              <div className="text-gray-400">
                Cost: <span className="text-green-400 font-semibold">${totalCost.toFixed(4)}</span>
              </div>
              <div className="text-gray-400">
                Time: <span className="text-blue-400 font-semibold">{(totalTime / 1000).toFixed(1)}s</span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div
              className="bg-purple-500 h-2 rounded-full transition-all duration-300"
              style={{
                width: `${((currentStep + 1) / (workflowSchema?.steps?.length || 1)) * 100}%`
              }}
            />
          </div>

          {/* Step Results */}
          <div className="space-y-4">
            {stepResults.map((result, index) => (
              <div
                key={result.stepId}
                className={`p-4 rounded-lg border transition-all ${
                  result.status === 'running'
                    ? 'border-purple-500 bg-purple-500/10'
                    : result.status === 'completed'
                    ? 'border-green-500/50 bg-green-500/5'
                    : result.status === 'error'
                    ? 'border-red-500/50 bg-red-500/5'
                    : 'border-gray-700 bg-gray-900/50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(result.status)}
                    <div>
                      <h4 className="font-medium text-white">
                        Step {index + 1}: {result.stepName}
                      </h4>
                      {result.cost !== undefined && (
                        <p className="text-xs text-gray-500 mt-1">
                          Cost: ${result.cost.toFixed(4)}
                        </p>
                      )}
                    </div>
                  </div>
                  {result.status === 'running' && (
                    <span className="text-sm text-purple-400 animate-pulse">
                      Processing...
                    </span>
                  )}
                </div>

                {result.error && (
                  <div className="mt-3 p-3 bg-red-900/20 border border-red-500/30 rounded text-sm text-red-400">
                    Error: {result.error}
                  </div>
                )}

                {result.status === 'completed' && renderStepOutput(result)}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
