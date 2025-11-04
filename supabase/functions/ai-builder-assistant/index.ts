Deno.serve(async (req) => {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
        'Access-Control-Max-Age': '86400',
        'Access-Control-Allow-Credentials': 'false'
    };

    if (req.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers: corsHeaders });
    }

    try {
        const { action, currentWorkflow, userInput, context } = await req.json();

        if (!action) {
            throw new Error('Action is required');
        }

        const minimaxAIKey = Deno.env.get('MINIMAX_AI_API_KEY');

        let response;

        switch (action) {
            case 'suggest_next_step':
                response = await suggestNextStep(currentWorkflow, minimaxAIKey);
                break;

            case 'validate_workflow':
                response = await validateWorkflow(currentWorkflow);
                break;

            case 'optimize_structure':
                response = await optimizeStructure(currentWorkflow);
                break;

            case 'explain_step':
                response = await explainStep(userInput, context);
                break;

            case 'detect_issues':
                response = await detectIssues(currentWorkflow);
                break;

            case 'suggest_improvements':
                response = await suggestImprovements(currentWorkflow);
                break;

            case 'estimate_performance':
                response = await estimatePerformance(currentWorkflow);
                break;

            default:
                throw new Error(`Unknown action: ${action}`);
        }

        return new Response(JSON.stringify({
            data: response
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('AI Builder Assistant error:', error);

        return new Response(JSON.stringify({
            error: {
                code: 'ASSISTANT_ERROR',
                message: error.message
            }
        }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});

async function suggestNextStep(workflow: any, aiKey: string) {
    const currentSteps = workflow.steps || [];
    const lastStep = currentSteps[currentSteps.length - 1];

    const suggestions = [];

    // Analyze workflow flow
    if (!lastStep) {
        suggestions.push({
            type: 'ai_agent',
            name: 'Initial Analyzer',
            description: 'Start with an AI agent to analyze input and set strategy',
            confidence: 0.95,
            reasoning: 'AI agents are best for initial analysis and decision-making'
        });

        suggestions.push({
            type: 'data_processing',
            name: 'Data Validator',
            description: 'Validate and structure input data',
            confidence: 0.85,
            reasoning: 'Data processing ensures clean input for subsequent steps'
        });
    } else {
        // Suggest based on last step type
        if (lastStep.type === 'ai_agent') {
            suggestions.push({
                type: 'image_generation',
                name: 'Visual Content Creator',
                description: 'Generate images based on AI analysis',
                confidence: 0.90,
                reasoning: 'Visual content pairs well with AI-generated strategy'
            });

            suggestions.push({
                type: 'data_processing',
                name: 'Results Formatter',
                description: 'Structure and format AI output',
                confidence: 0.80,
                reasoning: 'Data processing helps organize AI results'
            });
        }

        if (lastStep.type === 'image_generation') {
            suggestions.push({
                type: 'ai_agent',
                name: 'Image Analyzer',
                description: 'Analyze generated images and provide feedback',
                confidence: 0.85,
                reasoning: 'AI can evaluate and suggest improvements'
            });

            suggestions.push({
                type: 'video_generation',
                name: 'Video Creator',
                description: 'Create video content from images',
                confidence: 0.88,
                reasoning: 'Videos extend the impact of image content'
            });
        }

        if (lastStep.type === 'data_processing') {
            suggestions.push({
                type: 'ai_agent',
                name: 'Insights Generator',
                description: 'Generate insights from processed data',
                confidence: 0.92,
                reasoning: 'AI excels at finding patterns and insights'
            });
        }

        if (lastStep.type === 'video_generation') {
            suggestions.push({
                type: 'ai_agent',
                name: 'Content Optimizer',
                description: 'Optimize and add captions or descriptions',
                confidence: 0.87,
                reasoning: 'Enhance video with AI-generated metadata'
            });
        }
    }

    return {
        suggestions,
        current_step_count: currentSteps.length,
        recommended_action: suggestions[0],
        workflow_health: currentSteps.length > 0 ? 'healthy' : 'needs_steps'
    };
}

async function validateWorkflow(workflow: any) {
    const issues = [];
    const warnings = [];
    const suggestions = [];

    const steps = workflow.steps || [];

    // Check if workflow has steps
    if (steps.length === 0) {
        issues.push({
            severity: 'error',
            message: 'Workflow has no steps',
            fix: 'Add at least one step to the workflow'
        });
    }

    // Check for orphaned steps
    if (steps.length === 1) {
        warnings.push({
            severity: 'warning',
            message: 'Single-step workflow',
            suggestion: 'Consider adding more steps for comprehensive automation'
        });
    }

    // Check for missing configurations
    steps.forEach((step, index) => {
        if (!step.name) {
            issues.push({
                severity: 'error',
                message: `Step ${index + 1} is missing a name`,
                fix: 'Add a descriptive name to the step'
            });
        }

        if (!step.type) {
            issues.push({
                severity: 'error',
                message: `Step ${index + 1} is missing a type`,
                fix: 'Specify step type (ai_agent, image_generation, etc.)'
            });
        }

        // Check AI agent configuration
        if (step.type === 'ai_agent' && !step.config?.prompt) {
            warnings.push({
                severity: 'warning',
                message: `AI agent "${step.name}" has no prompt`,
                suggestion: 'Add a prompt for better results'
            });
        }

        // Check image generation configuration
        if (step.type === 'image_generation') {
            if (!step.config?.dimensions) {
                suggestions.push({
                    message: `Consider specifying dimensions for "${step.name}"`,
                    benefit: 'Ensures consistent output size'
                });
            }
        }
    });

    // Check workflow efficiency
    const hasMultipleAgents = steps.filter(s => s.type === 'ai_agent').length > 3;
    if (hasMultipleAgents) {
        warnings.push({
            severity: 'performance',
            message: 'Many AI agent steps detected',
            suggestion: 'Consider consolidating agents to reduce cost and execution time'
        });
    }

    // Check for logical flow
    const hasDataProcessingAfterImage = steps.some((step, i) => 
        i > 0 && step.type === 'data_processing' && steps[i-1].type === 'image_generation'
    );

    if (hasDataProcessingAfterImage) {
        suggestions.push({
            message: 'Data processing after image generation detected',
            suggestion: 'Consider using AI agent for image analysis instead'
        });
    }

    return {
        valid: issues.length === 0,
        issues,
        warnings,
        suggestions,
        score: calculateValidationScore(issues, warnings),
        summary: generateValidationSummary(issues, warnings, suggestions)
    };
}

async function optimizeStructure(workflow: any) {
    const steps = workflow.steps || [];
    const optimizations = [];

    // Detect redundant steps
    const stepTypes = steps.map(s => s.type);
    const typeCount = {};
    stepTypes.forEach(type => {
        typeCount[type] = (typeCount[type] || 0) + 1;
    });

    Object.entries(typeCount).forEach(([type, count]) => {
        if (count > 2) {
            optimizations.push({
                type: 'consolidation',
                severity: 'medium',
                message: `Multiple ${type} steps detected (${count})`,
                suggestion: 'Consider consolidating into fewer steps',
                potential_savings: {
                    cost: `${(count - 1) * 0.03}`,
                    time: `${(count - 1) * 0.5} minutes`
                }
            });
        }
    });

    // Suggest parallelization
    const independentSteps = findIndependentSteps(steps);
    if (independentSteps.length > 1) {
        optimizations.push({
            type: 'parallelization',
            severity: 'low',
            message: `${independentSteps.length} steps could run in parallel`,
            suggestion: 'Enable parallel execution for faster results',
            potential_savings: {
                time: `Up to ${independentSteps.length * 0.5} minutes`
            }
        });
    }

    // Suggest caching
    const repeatableSteps = steps.filter(s => 
        s.type === 'data_processing' || s.config?.static === true
    );

    if (repeatableSteps.length > 0) {
        optimizations.push({
            type: 'caching',
            severity: 'low',
            message: `${repeatableSteps.length} steps could benefit from caching`,
            suggestion: 'Enable result caching for static steps',
            potential_savings: {
                cost: `${repeatableSteps.length * 0.02} per repeated execution`
            }
        });
    }

    // Calculate optimization score
    const potential_improvement = optimizations.reduce((sum, opt) => {
        const savings = opt.potential_savings?.cost || '0';
        return sum + parseFloat(savings);
    }, 0);

    return {
        optimizations,
        current_efficiency: calculateEfficiency(steps),
        potential_improvement: `${(potential_improvement * 100).toFixed(1)}%`,
        recommended_actions: optimizations.slice(0, 3)
    };
}

async function explainStep(stepType: string, context: any) {
    const explanations = {
        ai_agent: {
            description: 'AI Agent steps use advanced language models to analyze, generate, and process text-based tasks',
            use_cases: ['Content generation', 'Data analysis', 'Decision making', 'Text processing'],
            best_practices: [
                'Provide clear, specific prompts',
                'Define the agent\'s role',
                'Specify output format',
                'Use memory for context retention'
            ],
            cost_range: '$0.03 - $0.10',
            execution_time: '10-30 seconds'
        },
        image_generation: {
            description: 'Generate high-quality images from text descriptions using AI models',
            use_cases: ['Marketing visuals', 'Product mockups', 'Social media content', 'Illustrations'],
            best_practices: [
                'Use descriptive, specific prompts',
                'Include style and quality modifiers',
                'Specify dimensions and format',
                'Generate multiple variations'
            ],
            cost_range: '$0.08 - $0.15',
            execution_time: '15-45 seconds'
        },
        video_generation: {
            description: 'Create video content from prompts, images, or scripts',
            use_cases: ['Product demos', 'Ads', 'Social content', 'Tutorials'],
            best_practices: [
                'Define scene composition',
                'Specify duration and resolution',
                'Include camera movement details',
                'Plan for transitions'
            ],
            cost_range: '$0.20 - $0.40',
            execution_time: '1-3 minutes'
        },
        photo_automation: {
            description: 'Automated photo editing and enhancement with AI',
            use_cases: ['Product photos', 'Background removal', 'Color correction', 'Batch processing'],
            best_practices: [
                'Use consistent source images',
                'Specify desired enhancements',
                'Batch similar images together',
                'Define output specifications'
            ],
            cost_range: '$0.10 - $0.20',
            execution_time: '20-60 seconds'
        },
        data_processing: {
            description: 'Process, transform, and analyze data using custom logic',
            use_cases: ['Data validation', 'Formatting', 'Aggregation', 'Filtering'],
            best_practices: [
                'Define clear input/output schemas',
                'Handle edge cases',
                'Validate data integrity',
                'Optimize for performance'
            ],
            cost_range: '$0.01 - $0.05',
            execution_time: '5-20 seconds'
        }
    };

    const explanation = explanations[stepType] || {
        description: 'Custom workflow step',
        use_cases: ['General automation'],
        best_practices: ['Follow workflow best practices'],
        cost_range: '$0.02 - $0.10',
        execution_time: '10-60 seconds'
    };

    return {
        step_type: stepType,
        ...explanation,
        examples: generateStepExamples(stepType)
    };
}

async function detectIssues(workflow: any) {
    const steps = workflow.steps || [];
    const issues = [];

    // Cost issues
    const totalEstimatedCost = steps.reduce((sum, step) => {
        const costs = {
            ai_agent: 0.05,
            image_generation: 0.10,
            video_generation: 0.25,
            photo_automation: 0.15,
            data_processing: 0.02
        };
        return sum + (costs[step.type] || 0.02);
    }, 0);

    if (totalEstimatedCost > 1.0) {
        issues.push({
            category: 'cost',
            severity: 'warning',
            message: `High workflow cost estimated: $${totalEstimatedCost.toFixed(2)}`,
            impact: 'May be expensive for frequent execution',
            recommendation: 'Consider optimizing or caching results'
        });
    }

    // Performance issues
    const estimatedTime = steps.length * 30; // seconds
    if (estimatedTime > 300) {
        issues.push({
            category: 'performance',
            severity: 'warning',
            message: `Long execution time estimated: ${Math.floor(estimatedTime / 60)} minutes`,
            impact: 'Users may experience delays',
            recommendation: 'Consider parallelizing independent steps'
        });
    }

    // Configuration issues
    steps.forEach((step, index) => {
        if (step.type === 'ai_agent' && !step.config) {
            issues.push({
                category: 'configuration',
                severity: 'error',
                message: `Step ${index + 1} "${step.name}" missing configuration`,
                impact: 'Step will fail during execution',
                recommendation: 'Add required configuration parameters'
            });
        }
    });

    return {
        total_issues: issues.length,
        issues,
        critical: issues.filter(i => i.severity === 'error').length,
        warnings: issues.filter(i => i.severity === 'warning').length,
        workflow_status: issues.some(i => i.severity === 'error') ? 'needs_fixes' : 'ready'
    };
}

async function suggestImprovements(workflow: any) {
    const improvements = [];

    const steps = workflow.steps || [];

    // Suggest adding memory to AI agents
    const agentsWithoutMemory = steps.filter(s => 
        s.type === 'ai_agent' && !s.config?.memory
    );

    if (agentsWithoutMemory.length > 0) {
        improvements.push({
            category: 'enhancement',
            priority: 'medium',
            suggestion: 'Enable memory for AI agents',
            benefits: 'Maintains context across workflow execution',
            affected_steps: agentsWithoutMemory.map(s => s.name),
            implementation: 'Set config.memory = true for AI agents'
        });
    }

    // Suggest adding error handling
    if (!workflow.error_handling) {
        improvements.push({
            category: 'reliability',
            priority: 'high',
            suggestion: 'Add error handling strategy',
            benefits: 'Improves workflow resilience and user experience',
            implementation: 'Configure retry policies and fallback options'
        });
    }

    // Suggest adding monitoring
    if (!workflow.monitoring) {
        improvements.push({
            category: 'observability',
            priority: 'medium',
            suggestion: 'Enable workflow monitoring',
            benefits: 'Track performance and identify bottlenecks',
            implementation: 'Add monitoring and alerting configuration'
        });
    }

    // Suggest documentation
    if (!workflow.description || workflow.description.length < 20) {
        improvements.push({
            category: 'documentation',
            priority: 'low',
            suggestion: 'Add detailed workflow description',
            benefits: 'Helps team members understand workflow purpose',
            implementation: 'Document workflow goals, inputs, and outputs'
        });
    }

    return {
        improvements,
        total_suggestions: improvements.length,
        high_priority: improvements.filter(i => i.priority === 'high').length,
        potential_impact: 'significant'
    };
}

async function estimatePerformance(workflow: any) {
    const steps = workflow.steps || [];

    // Calculate cost
    const costMap = {
        ai_agent: 0.05,
        image_generation: 0.10,
        video_generation: 0.25,
        photo_automation: 0.15,
        data_processing: 0.02
    };

    const estimated_cost = steps.reduce((sum, step) => 
        sum + (costMap[step.type] || 0.02), 0
    );

    // Calculate time
    const timeMap = {
        ai_agent: 15,
        image_generation: 30,
        video_generation: 120,
        photo_automation: 40,
        data_processing: 10
    };

    const estimated_time = steps.reduce((sum, step) => 
        sum + (timeMap[step.type] || 15), 0
    );

    // Success rate estimation
    const complexity_score = steps.length * 0.1 + 
        steps.filter(s => s.type === 'video_generation').length * 0.2;
    const estimated_success_rate = Math.max(0.7, 1 - complexity_score);

    return {
        estimated_cost: `$${estimated_cost.toFixed(2)}`,
        estimated_time: `${Math.floor(estimated_time / 60)}m ${estimated_time % 60}s`,
        estimated_success_rate: `${(estimated_success_rate * 100).toFixed(1)}%`,
        complexity: complexity_score > 0.5 ? 'high' : complexity_score > 0.3 ? 'medium' : 'low',
        recommendations: generatePerformanceRecommendations(estimated_cost, estimated_time, estimated_success_rate)
    };
}

// Helper functions
function calculateValidationScore(issues: any[], warnings: any[]) {
    const base_score = 100;
    const issue_penalty = issues.length * 20;
    const warning_penalty = warnings.length * 5;
    return Math.max(0, base_score - issue_penalty - warning_penalty);
}

function generateValidationSummary(issues: any[], warnings: any[], suggestions: any[]) {
    if (issues.length === 0 && warnings.length === 0) {
        return 'Workflow is valid and ready for execution';
    }
    return `Found ${issues.length} issues, ${warnings.length} warnings, and ${suggestions.length} suggestions`;
}

function findIndependentSteps(steps: any[]) {
    // Simplified: assumes steps without explicit dependencies are independent
    return steps.filter((step, index) => index > 0 && step.type !== 'data_processing');
}

function calculateEfficiency(steps: any[]) {
    const ideal_steps = Math.ceil(steps.length * 0.7);
    return Math.max(50, (ideal_steps / steps.length) * 100);
}

function generateStepExamples(stepType: string) {
    const examples = {
        ai_agent: [
            { name: 'Content Strategist', config: { prompt: 'Analyze market trends and create content strategy' } },
            { name: 'Customer Support Agent', config: { prompt: 'Respond to customer queries professionally', memory: true } }
        ],
        image_generation: [
            { name: 'Hero Image', config: { prompt: 'Professional product photography', style: 'modern' } },
            { name: 'Social Media Visual', config: { dimensions: { width: 1080, height: 1080 } } }
        ],
        video_generation: [
            { name: 'Product Demo', config: { duration: 30, resolution: '1080p' } },
            { name: 'Ad Creative', config: { duration: 15, format: 'mp4' } }
        ]
    };
    return examples[stepType] || [];
}

function generatePerformanceRecommendations(cost: number, time: number, successRate: number) {
    const recommendations = [];

    if (cost > 0.50) {
        recommendations.push('Consider caching results to reduce repeated execution costs');
    }

    if (time > 180) {
        recommendations.push('Workflow execution time is high - consider parallelization');
    }

    if (successRate < 0.85) {
        recommendations.push('Add error handling and retry logic to improve success rate');
    }

    return recommendations;
}
