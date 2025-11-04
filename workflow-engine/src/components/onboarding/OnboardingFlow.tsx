import { useOnboarding } from '../../hooks/useOnboarding'
import { 
  X, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle,
  Workflow,
  Bot,
  Image,
  Video,
  Camera,
  Sparkles,
  MousePointerClick,
  DollarSign,
  PlayCircle
} from 'lucide-react'

const onboardingSteps = [
  {
    id: 0,
    title: 'Welcome to MiniMax AI Workflow Engine',
    component: WelcomeScreen
  },
  {
    id: 1,
    title: 'Platform Overview',
    component: PlatformOverview
  },
  {
    id: 2,
    title: 'Workflow Templates',
    component: WorkflowTemplates
  },
  {
    id: 3,
    title: 'Workflow Builder',
    component: WorkflowBuilderTour
  },
  {
    id: 4,
    title: 'Features & Tracking',
    component: FeaturesOverview
  }
]

export default function OnboardingFlow() {
  const { isActive, currentStep, nextStep, prevStep, skipOnboarding, completeOnboarding } = useOnboarding()

  if (!isActive) return null

  const CurrentStepComponent = onboardingSteps[currentStep]?.component || WelcomeScreen
  const isLastStep = currentStep === onboardingSteps.length - 1

  const handleNext = () => {
    if (isLastStep) {
      completeOnboarding()
    } else {
      nextStep()
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl border border-gray-700">
        {/* Header */}
        <div className="bg-gray-900/50 px-6 py-4 border-b border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-purple-600 p-2 rounded-lg">
              <Workflow className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{onboardingSteps[currentStep]?.title}</h2>
              <p className="text-sm text-gray-400">Step {currentStep + 1} of {onboardingSteps.length}</p>
            </div>
          </div>
          <button
            onClick={skipOnboarding}
            className="text-gray-400 hover:text-white transition p-2 rounded-lg hover:bg-gray-700"
            title="Skip tutorial"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="bg-gray-900/30 px-6 py-2">
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-purple-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentStep + 1) / onboardingSteps.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto max-h-[60vh]">
          <CurrentStepComponent />
        </div>

        {/* Footer */}
        <div className="bg-gray-900/50 px-6 py-4 border-t border-gray-700 flex items-center justify-between">
          <button
            onClick={skipOnboarding}
            className="text-gray-400 hover:text-white text-sm transition"
          >
            Skip Tutorial
          </button>

          <div className="flex items-center gap-3">
            {currentStep > 0 && (
              <button
                onClick={prevStep}
                className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            )}
            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition font-semibold"
            >
              {isLastStep ? (
                <>
                  Get Started
                  <CheckCircle className="w-4 h-4" />
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function WelcomeScreen() {
  return (
    <div className="text-center space-y-6">
      <div className="flex items-center justify-center mb-6">
        <div className="bg-purple-600/20 p-6 rounded-2xl">
          <Sparkles className="w-16 h-16 text-purple-400" />
        </div>
      </div>

      <h3 className="text-3xl font-bold text-white mb-4">
        Build AI-Powered Workflow Automations
      </h3>
      
      <p className="text-xl text-gray-300 max-w-2xl mx-auto">
        Automate your marketing tasks, generate content, and streamline operations with AI - no coding required.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-gray-700/50 p-6 rounded-xl">
          <div className="bg-blue-600/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <MousePointerClick className="w-6 h-6 text-blue-400" />
          </div>
          <h4 className="text-white font-semibold mb-2">Drag & Drop</h4>
          <p className="text-gray-400 text-sm">
            Visual workflow builder - no technical skills needed
          </p>
        </div>

        <div className="bg-gray-700/50 p-6 rounded-xl">
          <div className="bg-purple-600/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <Bot className="w-6 h-6 text-purple-400" />
          </div>
          <h4 className="text-white font-semibold mb-2">AI-Powered</h4>
          <p className="text-gray-400 text-sm">
            Leverage MiniMax AI for content generation and analysis
          </p>
        </div>

        <div className="bg-gray-700/50 p-6 rounded-xl">
          <div className="bg-green-600/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <DollarSign className="w-6 h-6 text-green-400" />
          </div>
          <h4 className="text-white font-semibold mb-2">Cost Tracking</h4>
          <p className="text-gray-400 text-sm">
            Monitor usage and costs in real-time
          </p>
        </div>
      </div>

      <div className="bg-purple-600/10 border border-purple-600/30 rounded-xl p-6 mt-8">
        <p className="text-purple-300 font-semibold">
          Take a quick tour to learn how to create your first workflow
        </p>
      </div>
    </div>
  )
}

function PlatformOverview() {
  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-white mb-3">
          Your Workflow Automation Hub
        </h3>
        <p className="text-gray-300">
          Everything you need to create, manage, and execute AI-powered workflows
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-700/30 p-6 rounded-xl border border-gray-600">
          <div className="flex items-start gap-4">
            <div className="bg-purple-600/20 p-3 rounded-lg">
              <Workflow className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <h4 className="text-white font-semibold mb-2">Dashboard</h4>
              <p className="text-gray-400 text-sm mb-3">
                View your workflows, track executions, and monitor costs at a glance
              </p>
              <ul className="space-y-1 text-sm text-gray-400">
                <li>• Total workflows created</li>
                <li>• Execution history</li>
                <li>• Cost analytics</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-gray-700/30 p-6 rounded-xl border border-gray-600">
          <div className="flex items-start gap-4">
            <div className="bg-blue-600/20 p-3 rounded-lg">
              <Sparkles className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h4 className="text-white font-semibold mb-2">Template Library</h4>
              <p className="text-gray-400 text-sm mb-3">
                Pre-built workflows you can use immediately or customize
              </p>
              <ul className="space-y-1 text-sm text-gray-400">
                <li>• Marketing automation</li>
                <li>• Content generation</li>
                <li>• Product photography</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-gray-700/30 p-6 rounded-xl border border-gray-600">
          <div className="flex items-start gap-4">
            <div className="bg-green-600/20 p-3 rounded-lg">
              <MousePointerClick className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <h4 className="text-white font-semibold mb-2">Workflow Builder</h4>
              <p className="text-gray-400 text-sm mb-3">
                Visual drag-and-drop interface for creating custom workflows
              </p>
              <ul className="space-y-1 text-sm text-gray-400">
                <li>• Add workflow steps</li>
                <li>• Connect nodes visually</li>
                <li>• Configure step settings</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-gray-700/30 p-6 rounded-xl border border-gray-600">
          <div className="flex items-start gap-4">
            <div className="bg-orange-600/20 p-3 rounded-lg">
              <PlayCircle className="w-6 h-6 text-orange-400" />
            </div>
            <div>
              <h4 className="text-white font-semibold mb-2">Execution Monitor</h4>
              <p className="text-gray-400 text-sm mb-3">
                Track workflow runs in real-time with detailed insights
              </p>
              <ul className="space-y-1 text-sm text-gray-400">
                <li>• Real-time status updates</li>
                <li>• Step-by-step progress</li>
                <li>• Cost breakdown</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function WorkflowTemplates() {
  const templates = [
    {
      icon: Bot,
      color: 'blue',
      name: 'Marketing Team Agent',
      description: 'AI-powered marketing assistant with memory and tools for campaign analysis and strategy generation',
      steps: 3,
      useCase: 'Market research, strategy planning, campaign recommendations'
    },
    {
      icon: Image,
      color: 'purple',
      name: 'Influencer Ad Creative Generator',
      description: 'Transform product images into engaging influencer-style ad creatives with AI-generated captions',
      steps: 3,
      useCase: 'Social media ads, Instagram posts, product promotions'
    },
    {
      icon: Camera,
      color: 'green',
      name: 'eCommerce Photo Shoot',
      description: 'Automated fashion and product photography with background removal and enhancement',
      steps: 3,
      useCase: 'Product listings, hero shots, lifestyle photography'
    },
    {
      icon: Video,
      color: 'pink',
      name: 'UGC Video Generation',
      description: 'Generate user-generated content style videos from product information and scripts',
      steps: 3,
      useCase: 'Product videos, testimonials, social media content'
    }
  ]

  const colorClasses = {
    blue: 'bg-blue-600/20 text-blue-400',
    purple: 'bg-purple-600/20 text-purple-400',
    green: 'bg-green-600/20 text-green-400',
    pink: 'bg-pink-600/20 text-pink-400'
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-white mb-3">
          Ready-to-Use Workflow Templates
        </h3>
        <p className="text-gray-300">
          Start with these pre-built workflows or customize them for your needs
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {templates.map((template, index) => {
          const IconComponent = template.icon
          return (
            <div key={index} className="bg-gray-700/30 p-6 rounded-xl border border-gray-600 hover:border-purple-500/50 transition">
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-lg ${colorClasses[template.color as keyof typeof colorClasses]}`}>
                  <IconComponent className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h4 className="text-white font-semibold mb-2">{template.name}</h4>
                  <p className="text-gray-400 text-sm mb-3">{template.description}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span>{template.steps} steps</span>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-600">
                    <p className="text-xs text-gray-400">
                      <span className="font-semibold text-gray-300">Use case:</span> {template.useCase}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="bg-purple-600/10 border border-purple-600/30 rounded-xl p-4 mt-6">
        <p className="text-purple-300 text-sm text-center">
          Click "Use Template" on any workflow to create your own copy and start customizing
        </p>
      </div>
    </div>
  )
}

function WorkflowBuilderTour() {
  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-white mb-3">
          Visual Workflow Builder
        </h3>
        <p className="text-gray-300">
          Create custom workflows with our intuitive drag-and-drop interface
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="bg-gray-700/30 p-6 rounded-xl border border-gray-600">
            <div className="flex items-start gap-4">
              <div className="bg-purple-600/20 w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-purple-400 font-bold">1</span>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-2">Add Steps</h4>
                <p className="text-gray-400 text-sm">
                  Choose from 5 step types: AI Agent, Image Generation, Video Generation, Photo Automation, or Data Processing
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gray-700/30 p-6 rounded-xl border border-gray-600">
            <div className="flex items-start gap-4">
              <div className="bg-purple-600/20 w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-purple-400 font-bold">2</span>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-2">Connect Nodes</h4>
                <p className="text-gray-400 text-sm">
                  Steps auto-connect in sequence, or manually connect them to create your workflow logic
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gray-700/30 p-6 rounded-xl border border-gray-600">
            <div className="flex items-start gap-4">
              <div className="bg-purple-600/20 w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-purple-400 font-bold">3</span>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-2">Save & Execute</h4>
                <p className="text-gray-400 text-sm">
                  Name your workflow, save it, and run it with custom input data
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-600">
          <h4 className="text-white font-semibold mb-4">Available Step Types</h4>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-blue-600/10 rounded-lg border border-blue-600/30">
              <Bot className="w-5 h-5 text-blue-400" />
              <div>
                <p className="text-white text-sm font-medium">AI Agent</p>
                <p className="text-gray-400 text-xs">AI-powered analysis and generation</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-purple-600/10 rounded-lg border border-purple-600/30">
              <Image className="w-5 h-5 text-purple-400" />
              <div>
                <p className="text-white text-sm font-medium">Image Generation</p>
                <p className="text-gray-400 text-xs">Create images from text prompts</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-pink-600/10 rounded-lg border border-pink-600/30">
              <Video className="w-5 h-5 text-pink-400" />
              <div>
                <p className="text-white text-sm font-medium">Video Generation</p>
                <p className="text-gray-400 text-xs">Generate videos from scripts</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-green-600/10 rounded-lg border border-green-600/30">
              <Camera className="w-5 h-5 text-green-400" />
              <div>
                <p className="text-white text-sm font-medium">Photo Automation</p>
                <p className="text-gray-400 text-xs">Process and enhance images</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-orange-600/10 rounded-lg border border-orange-600/30">
              <Sparkles className="w-5 h-5 text-orange-400" />
              <div>
                <p className="text-white text-sm font-medium">Data Processing</p>
                <p className="text-gray-400 text-xs">Transform and analyze data</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function FeaturesOverview() {
  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-white mb-3">
          Track, Monitor, and Optimize
        </h3>
        <p className="text-gray-300">
          Powerful features to help you manage your AI workflow automations
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gray-700/30 p-6 rounded-xl border border-gray-600">
          <div className="bg-green-600/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
            <DollarSign className="w-6 h-6 text-green-400" />
          </div>
          <h4 className="text-white font-semibold mb-2">Cost Tracking</h4>
          <p className="text-gray-400 text-sm mb-3">
            Monitor costs in real-time with detailed breakdowns
          </p>
          <ul className="space-y-1 text-sm text-gray-400">
            <li>• Per-step cost</li>
            <li>• Total execution cost</li>
            <li>• Workspace usage</li>
          </ul>
        </div>

        <div className="bg-gray-700/30 p-6 rounded-xl border border-gray-600">
          <div className="bg-blue-600/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
            <PlayCircle className="w-6 h-6 text-blue-400" />
          </div>
          <h4 className="text-white font-semibold mb-2">Execution History</h4>
          <p className="text-gray-400 text-sm mb-3">
            Track all workflow runs with complete details
          </p>
          <ul className="space-y-1 text-sm text-gray-400">
            <li>• Status tracking</li>
            <li>• Step-by-step logs</li>
            <li>• Output data</li>
          </ul>
        </div>

        <div className="bg-gray-700/30 p-6 rounded-xl border border-gray-600">
          <div className="bg-purple-600/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
            <Sparkles className="w-6 h-6 text-purple-400" />
          </div>
          <h4 className="text-white font-semibold mb-2">Mode Indicator</h4>
          <p className="text-gray-400 text-sm mb-3">
            Know when using simulation vs. production APIs
          </p>
          <ul className="space-y-1 text-sm text-gray-400">
            <li>• Simulation mode</li>
            <li>• Production mode</li>
            <li>• Cost estimates</li>
          </ul>
        </div>
      </div>

      <div className="bg-gradient-to-r from-purple-600/20 to-blue-600/20 border border-purple-600/30 rounded-xl p-6 mt-8">
        <div className="flex items-start gap-4">
          <CheckCircle className="w-6 h-6 text-purple-400 flex-shrink-0 mt-1" />
          <div>
            <h4 className="text-white font-semibold mb-2">You're All Set!</h4>
            <p className="text-gray-300 text-sm mb-3">
              You now know the basics of creating and managing AI workflows. Ready to build your first automation?
            </p>
            <p className="text-purple-300 text-sm font-medium">
              Click "Get Started" to begin exploring the platform
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
