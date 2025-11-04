import { useState, useEffect } from 'react'
import { useOnboarding } from '../../hooks/useOnboarding'
import InteractiveHighlight from './InteractiveHighlight'
import OnboardingFlow from './OnboardingFlow'

export default function InteractiveOnboarding() {
  const { isActive, currentStep, completed, nextStep, skipOnboarding, completeOnboarding } = useOnboarding()
  const [interactiveMode, setInteractiveMode] = useState(false)
  const [interactiveStep, setInteractiveStep] = useState(0)
  const [actionCompleted, setActionCompleted] = useState(false)

  // Switch to interactive mode after initial flow completes
  useEffect(() => {
    if (currentStep === 5 && !interactiveMode && isActive) {
      setInteractiveMode(true)
      setInteractiveStep(0)
    }
  }, [currentStep, isActive])

  const handleActionComplete = () => {
    setActionCompleted(true)
    setTimeout(() => {
      if (interactiveStep < interactiveSteps.length - 1) {
        setInteractiveStep(prev => prev + 1)
        setActionCompleted(false)
      } else {
        completeOnboarding()
      }
    }, 500)
  }

  const handleSkipInteractive = () => {
    setInteractiveMode(false)
    completeOnboarding()
  }

  const interactiveSteps = [
    {
      targetSelector: '[data-onboarding="stats-workflows"]',
      position: 'bottom' as const,
      title: 'Your Dashboard',
      description: 'This is your workflow dashboard. Here you can see your total workflows, executions, and costs at a glance.',
      actionRequired: false
    },
    {
      targetSelector: '[data-onboarding="template-card-0"]',
      position: 'top' as const,
      title: 'Workflow Templates',
      description: 'These are pre-built workflow templates. Click on "Use Template" to create your own copy.',
      actionRequired: true,
      actionText: 'Try clicking "Use Template" on any workflow to continue'
    },
    {
      targetSelector: '[data-onboarding="create-workflow-btn"]',
      position: 'bottom' as const,
      title: 'Create Custom Workflows',
      description: 'Or create your own workflow from scratch by clicking this button.',
      actionRequired: false
    },
    {
      targetSelector: '[data-onboarding="tutorial-btn"]',
      position: 'bottom' as const,
      title: 'Need Help Later?',
      description: 'You can always restart this tutorial by clicking the "Tutorial" button here.',
      actionRequired: false
    }
  ]

  // Listen for template clicks
  useEffect(() => {
    if (interactiveMode && interactiveStep === 1 && !actionCompleted) {
      const handleTemplateClick = (e: MouseEvent) => {
        const target = e.target as HTMLElement
        if (target.closest('[data-onboarding-action="use-template"]')) {
          e.preventDefault()
          e.stopPropagation()
          handleActionComplete()
        }
      }

      document.addEventListener('click', handleTemplateClick, true)
      return () => document.removeEventListener('click', handleTemplateClick, true)
    }
  }, [interactiveMode, interactiveStep, actionCompleted])

  if (!isActive) return null

  // Show initial onboarding flow first (steps 0-4)
  if (!interactiveMode && currentStep < 5) {
    return <OnboardingFlow />
  }

  // Show interactive highlights (after initial flow)
  if (interactiveMode && interactiveStep < interactiveSteps.length) {
    const step = interactiveSteps[interactiveStep]
    return (
      <InteractiveHighlight
        {...step}
        onNext={step.actionRequired ? undefined : handleActionComplete}
        onSkip={handleSkipInteractive}
        showNext={!step.actionRequired}
        showSkip={true}
      />
    )
  }

  return null
}
