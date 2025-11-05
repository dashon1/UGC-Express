import { useState, useCallback, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { useParams, useNavigate, Link } from 'react-router-dom'
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  BackgroundVariant,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { supabase, Workflow, WorkflowStep } from '../lib/supabase'
import { ArrowLeft, Save, Play, Bot, Image, Video, Sparkles, Camera, Settings, Eye, Database, MessageSquare, FileSpreadsheet, Mail, Webhook } from 'lucide-react'
import { BuilderAssistant } from '../components/BuilderAssistant'
import { StepConfigModal } from '../components/StepConfigModal'
import { IntegrationConfigModal } from '../components/IntegrationConfigModal'
import { LivePreview } from '../components/LivePreview'

interface WorkflowBuilderProps {
  user: User
}

const nodeTypes = [
  { type: 'ai_agent', label: 'AI Agent', icon: Bot, color: 'bg-blue-600', category: 'processing' },
  { type: 'image_generation', label: 'Image Generation', icon: Image, color: 'bg-purple-600', category: 'processing' },
  { type: 'video_generation', label: 'Video Generation', icon: Video, color: 'bg-pink-600', category: 'processing' },
  { type: 'photo_automation', label: 'Photo Automation', icon: Camera, color: 'bg-green-600', category: 'processing' },
  { type: 'data_processing', label: 'Data Processing', icon: Sparkles, color: 'bg-orange-600', category: 'processing' },
]

const integrationNodeTypes = [
  { type: 'airtable', label: 'Airtable', icon: Database, color: 'bg-yellow-600', category: 'integration' },
  { type: 'slack', label: 'Slack', icon: MessageSquare, color: 'bg-red-600', category: 'integration' },
  { type: 'google_sheets', label: 'Google Sheets', icon: FileSpreadsheet, color: 'bg-emerald-600', category: 'integration' },
  { type: 'email', label: 'Email', icon: Mail, color: 'bg-cyan-600', category: 'integration' },
  { type: 'webhook', label: 'Webhook', icon: Webhook, color: 'bg-indigo-600', category: 'integration' },
]

export default function WorkflowBuilder({ user }: WorkflowBuilderProps) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [workflow, setWorkflow] = useState<Workflow | null>(null)
  const [name, setName] = useState('Untitled Workflow')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [selectedStep, setSelectedStep] = useState<any>(null)
  const [stepConfigs, setStepConfigs] = useState<Map<string, any>>(new Map())
  const [showPreview, setShowPreview] = useState(false)

  useEffect(() => {
    if (id) {
      loadWorkflow()
    }
  }, [id])

  const loadWorkflow = async () => {
    try {
      const { data, error } = await supabase
        .from('workflows')
        .select('*')
        .eq('id', id)
        .maybeSingle()

      if (error) throw error
      if (!data) throw new Error('Workflow not found')

      setWorkflow(data)
      setName(data.name)
      setDescription(data.description)

      // Load step configurations
      const configs = new Map()
      data.workflow_schema.steps.forEach((step: WorkflowStep) => {
        configs.set(step.id, step.config || {})
      })
      setStepConfigs(configs)

      // Convert workflow steps to nodes
      const flowNodes: Node[] = data.workflow_schema.steps.map((step: WorkflowStep, index: number) => ({
        id: step.id,
        type: 'default',
        position: { x: 250, y: index * 150 },
        data: {
          label: createNodeLabel(step.name, step.type, step.id),
        },
      }))

      const flowEdges: Edge[] = data.workflow_schema.steps.slice(0, -1).map((step: WorkflowStep, index: number) => ({
        id: `e${index}`,
        source: step.id,
        target: data.workflow_schema.steps[index + 1].id,
        animated: true,
      }))

      setNodes(flowNodes)
      setEdges(flowEdges)
    } catch (err) {
      console.error('Error loading workflow:', err)
      alert('Failed to load workflow')
      navigate('/')
    }
  }

  const createNodeLabel = (stepName: string, stepType: string, stepId: string) => {
    const allNodeTypes = [...nodeTypes, ...integrationNodeTypes]
    const nodeTypeInfo = allNodeTypes.find(t => t.type === stepType)
    const Icon = nodeTypeInfo?.icon || Sparkles

    return (
      <div className="px-4 py-2 min-w-[200px]">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Icon className="w-4 h-4" />
            <div className="font-semibold">{stepName}</div>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation()
              openStepConfig(stepId, stepName, stepType)
            }}
            className="text-gray-400 hover:text-white transition"
            title="Configure step"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
        <div className="text-xs text-gray-500">{stepType}</div>
      </div>
    )
  }

  const openStepConfig = (stepId: string, stepName: string, stepType: string) => {
    setSelectedStep({
      id: stepId,
      name: stepName,
      type: stepType,
      config: stepConfigs.get(stepId) || {}
    })
  }

  const handleSaveStepConfig = (config: any) => {
    if (selectedStep) {
      const newConfigs = new Map(stepConfigs)
      newConfigs.set(selectedStep.id, config)
      setStepConfigs(newConfigs)

      // Update node label if name changed
      if (config.name && config.name !== selectedStep.name) {
        setNodes((nds) =>
          nds.map((node) =>
            node.id === selectedStep.id
              ? {
                  ...node,
                  data: {
                    label: createNodeLabel(config.name, selectedStep.type, selectedStep.id)
                  }
                }
              : node
          )
        )
      }
    }
  }

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  )

  const addNode = (type: string) => {
    const allNodeTypes = [...nodeTypes, ...integrationNodeTypes]
    const nodeType = allNodeTypes.find(t => t.type === type)
    if (!nodeType) return

    const stepId = `step_${Date.now()}`
    const stepName = nodeType.label

    const newNode: Node = {
      id: stepId,
      type: 'default',
      position: { x: 250, y: nodes.length * 150 },
      data: {
        label: createNodeLabel(stepName, type, stepId),
      },
    }

    setNodes((nds) => [...nds, newNode])

    // Initialize empty config
    const newConfigs = new Map(stepConfigs)
    newConfigs.set(stepId, {})
    setStepConfigs(newConfigs)

    // Auto-connect to previous node
    if (nodes.length > 0) {
      const lastNode = nodes[nodes.length - 1]
      setEdges((eds) => [
        ...eds,
        {
          id: `e${nodes.length}`,
          source: lastNode.id,
          target: newNode.id,
          animated: true,
        },
      ])
    }
  }

  const addSuggestedStep = (suggestion: any) => {
    addNode(suggestion.type)
  }

  const saveWorkflow = async () => {
    setSaving(true)
    try {
      // Convert nodes to workflow steps
      const steps: WorkflowStep[] = nodes.map((node) => {
        const labelElement = node.data.label
        const stepName = labelElement.props.children[0].props.children[0].props.children[1].props.children
        const stepType = labelElement.props.children[1].props.children
        const config = stepConfigs.get(node.id) || {}

        return {
          id: node.id,
          name: config.name || stepName,
          type: stepType as any,
          config,
        }
      })

      const workflowSchema = {
        version: '1.0',
        steps,
      }

      if (id) {
        // Update existing
        const { error } = await supabase.functions.invoke('workflow-management', {
          body: {
            action: 'update',
            userId: user.id,
            workflowId: id,
            workflow: {
              name,
              description,
              workflow_schema: workflowSchema,
            },
          },
        })

        if (error) throw error
        alert('Workflow updated successfully!')
      } else {
        // Create new
        const { data, error } = await supabase.functions.invoke('workflow-management', {
          body: {
            action: 'create',
            userId: user.id,
            workflow: {
              name,
              description,
              workflow_schema: workflowSchema,
              is_template: false,
            },
          },
        })

        if (error) throw error
        if (data?.data && data.data[0]) {
          navigate(`/builder/${data.data[0].id}`)
        }
      }
    } catch (err) {
      console.error('Error saving workflow:', err)
      alert('Failed to save workflow')
    } finally {
      setSaving(false)
    }
  }

  const runWorkflow = async () => {
    if (!id) {
      alert('Please save the workflow first')
      return
    }

    navigate('/executions', { state: { workflowId: id } })
  }

  // Get current workflow for assistant
  const currentWorkflow = {
    name,
    steps: nodes.map((node) => {
      const labelElement = node.data.label
      const stepName = labelElement.props.children[0].props.children[0].props.children[1].props.children
      const stepType = labelElement.props.children[1].props.children
      return {
        id: node.id,
        name: stepName,
        type: stepType,
        config: stepConfigs.get(node.id) || {}
      }
    })
  }

  return (
    <div className="h-screen bg-gray-900 flex flex-col">
      <nav className="bg-gray-800 border-b border-gray-700 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="text-gray-400 hover:text-white">
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-transparent text-xl font-bold text-white border-none outline-none focus:ring-2 focus:ring-purple-500 rounded px-2"
              />
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="block bg-transparent text-sm text-gray-400 border-none outline-none focus:ring-2 focus:ring-purple-500 rounded px-2"
                placeholder="Add description..."
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={saveWorkflow}
              disabled={saving || nodes.length === 0}
              className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button
              onClick={runWorkflow}
              disabled={!id || nodes.length === 0}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Play className="w-4 h-4" />
              Run Workflow
            </button>
          </div>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Step Types */}
        <div className="w-64 bg-gray-800 border-r border-gray-700 p-4 overflow-y-auto">
          <h3 className="text-white font-semibold mb-3">Processing Steps</h3>
          <div className="space-y-2 mb-6">
            {nodeTypes.map((nodeType) => (
              <button
                key={nodeType.type}
                onClick={() => addNode(nodeType.type)}
                className={`w-full flex items-center gap-3 px-4 py-3 ${nodeType.color} hover:opacity-80 text-white rounded-lg transition`}
              >
                <nodeType.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{nodeType.label}</span>
              </button>
            ))}
          </div>

          <h3 className="text-white font-semibold mb-3">Integrations</h3>
          <div className="space-y-2">
            {integrationNodeTypes.map((nodeType) => (
              <button
                key={nodeType.type}
                onClick={() => addNode(nodeType.type)}
                className={`w-full flex items-center gap-3 px-4 py-3 ${nodeType.color} hover:opacity-80 text-white rounded-lg transition`}
              >
                <nodeType.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{nodeType.label}</span>
              </button>
            ))}
          </div>

          <div className="mt-8">
            <h3 className="text-white font-semibold mb-4">Workflow Info</h3>
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-gray-400">Total Steps:</span>
                <span className="text-white ml-2 font-semibold">{nodes.length}</span>
              </div>
              <div>
                <span className="text-gray-400">Status:</span>
                <span className="text-white ml-2 font-semibold">{id ? 'Saved' : 'Not Saved'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center - ReactFlow Canvas and Live Preview */}
        <div className="flex-1 flex flex-col bg-gray-900">
          {/* ReactFlow Canvas */}
          <div className={`${showPreview ? 'h-1/2' : 'flex-1'} transition-all`}>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              fitView
              className="bg-gray-900"
            >
              <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#374151" />
              <Controls className="bg-gray-800 border border-gray-700" />
            </ReactFlow>
          </div>

          {/* Live Preview Panel */}
          {showPreview && (
            <div className="h-1/2 border-t border-gray-700 overflow-y-auto p-6">
              <LivePreview
                workflowId={id || ''}
                workflowSchema={{
                  steps: nodes.map((node) => {
                    const labelElement = node.data.label
                    const stepName = labelElement.props.children[0].props.children[0].props.children[1].props.children
                    const stepType = labelElement.props.children[1].props.children
                    return {
                      id: node.id,
                      name: stepName,
                      type: stepType,
                      config: stepConfigs.get(node.id) || {}
                    }
                  })
                }}
                user={user}
                onComplete={(results) => {
                  console.log('Workflow preview completed:', results)
                }}
              />
            </div>
          )}
        </div>

        {/* Right Sidebar - AI Assistant */}
        <BuilderAssistant
          currentWorkflow={currentWorkflow}
          onAddSuggestion={addSuggestedStep}
        />
      </div>

      {/* Step Configuration Modal */}
      {selectedStep && (
        <>
          {integrationNodeTypes.find(t => t.type === selectedStep.type) ? (
            <IntegrationConfigModal
              step={selectedStep}
              onSave={handleSaveStepConfig}
              onClose={() => setSelectedStep(null)}
              userId={user.id}
            />
          ) : (
            <StepConfigModal
              step={selectedStep}
              onSave={handleSaveStepConfig}
              onClose={() => setSelectedStep(null)}
            />
          )}
        </>
      )}
    </div>
  )
}
