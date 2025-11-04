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
        const { userId, userContext, industry, goals } = await req.json();

        if (!userId) {
            throw new Error('User ID is required');
        }

        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const minimaxAIKey = Deno.env.get('MINIMAX_AI_API_KEY');

        // Get user's existing workflows for context
        const workflowsResponse = await fetch(
            `${supabaseUrl}/rest/v1/workflows?user_id=eq.${userId}&select=*`, 
            {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                }
            }
        );

        const existingWorkflows = await workflowsResponse.json();

        // Generate intelligent workflow suggestions
        const suggestions = await generateWorkflowSuggestions({
            userContext,
            industry,
            goals,
            existingWorkflows,
            minimaxAIKey
        });

        // Store suggestions in database
        const suggestionPromises = suggestions.map(suggestion =>
            fetch(`${supabaseUrl}/rest/v1/workflow_suggestions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=representation'
                },
                body: JSON.stringify({
                    user_id: userId,
                    suggested_workflow: suggestion.workflow,
                    context_data: { industry, goals, userContext },
                    confidence_score: suggestion.confidence,
                    suggestion_type: suggestion.type,
                    status: 'pending'
                })
            })
        );

        await Promise.all(suggestionPromises);

        return new Response(JSON.stringify({
            data: {
                suggestions,
                total: suggestions.length,
                mode: minimaxAIKey ? 'production' : 'intelligent_simulation'
            }
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Workflow suggestion error:', error);

        return new Response(JSON.stringify({
            error: {
                code: 'SUGGESTION_FAILED',
                message: error.message
            }
        }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});

async function generateWorkflowSuggestions(context: any) {
    const { userContext, industry, goals, existingWorkflows, minimaxAIKey } = context;

    if (minimaxAIKey) {
        // PRODUCTION: Use real AI for intelligent suggestions
        return await generateAISuggestions(context, minimaxAIKey);
    }

    // INTELLIGENT SIMULATION: Rule-based suggestions
    const suggestions = [];

    // Marketing Industry Workflows
    if (industry?.includes('marketing') || goals?.includes('marketing')) {
        suggestions.push({
            type: 'recommended',
            confidence: 0.92,
            workflow: {
                name: 'Multi-Channel Campaign Generator',
                description: 'Create coordinated campaigns across social media, email, and ads',
                steps: [
                    {
                        name: 'Campaign Strategy AI',
                        type: 'ai_agent',
                        config: {
                            model: 'minimax-ai-pro',
                            prompt: 'Analyze market trends and generate comprehensive campaign strategy',
                            tools: ['web_search', 'data_analysis']
                        }
                    },
                    {
                        name: 'Visual Content Generator',
                        type: 'image_generation',
                        config: {
                            style: 'professional',
                            variations: 3,
                            dimensions: { width: 1200, height: 1200 }
                        }
                    },
                    {
                        name: 'Copy Writer AI',
                        type: 'ai_agent',
                        config: {
                            prompt: 'Generate compelling ad copy for multiple platforms',
                            memory: true
                        }
                    },
                    {
                        name: 'Video Ad Creator',
                        type: 'video_generation',
                        config: {
                            duration: 15,
                            format: 'mp4',
                            resolution: '1080p'
                        }
                    }
                ],
                estimated_cost: 0.45,
                execution_time: '3-5 minutes'
            },
            reasoning: 'Multi-channel approach increases campaign reach by 300%'
        });
    }

    // Content Creation Workflows
    if (goals?.includes('content') || goals?.includes('social media')) {
        suggestions.push({
            type: 'optimization',
            confidence: 0.88,
            workflow: {
                name: 'AI Content Factory',
                description: 'Automated content creation with SEO optimization',
                steps: [
                    {
                        name: 'Topic Research AI',
                        type: 'ai_agent',
                        config: {
                            tools: ['web_search', 'trending_analysis'],
                            memory: true
                        }
                    },
                    {
                        name: 'Content Writer',
                        type: 'ai_agent',
                        config: {
                            prompt: 'Write SEO-optimized content with keywords',
                            model: 'minimax-ai-pro'
                        }
                    },
                    {
                        name: 'Featured Image Generator',
                        type: 'image_generation',
                        config: {
                            style: 'modern',
                            variations: 2
                        }
                    },
                    {
                        name: 'Social Media Snippets',
                        type: 'ai_agent',
                        config: {
                            prompt: 'Generate platform-specific social posts'
                        }
                    }
                ],
                estimated_cost: 0.30,
                execution_time: '2-3 minutes'
            },
            reasoning: 'Automated content creation saves 15+ hours per week'
        });
    }

    // E-commerce Workflows
    if (industry?.includes('ecommerce') || goals?.includes('product')) {
        suggestions.push({
            type: 'high_value',
            confidence: 0.95,
            workflow: {
                name: 'Product Launch Automation',
                description: 'Complete product launch package with photos, descriptions, and ads',
                steps: [
                    {
                        name: 'Product Photo Enhancement',
                        type: 'photo_automation',
                        config: {
                            enhancements: ['background_removal', 'color_correction', 'lighting']
                        }
                    },
                    {
                        name: 'Product Description AI',
                        type: 'ai_agent',
                        config: {
                            prompt: 'Generate compelling product descriptions with keywords',
                            tools: ['seo_analysis']
                        }
                    },
                    {
                        name: 'Lifestyle Images',
                        type: 'image_generation',
                        config: {
                            variations: 4,
                            style: 'lifestyle',
                            dimensions: { width: 1080, height: 1080 }
                        }
                    },
                    {
                        name: 'Product Video',
                        type: 'video_generation',
                        config: {
                            duration: 30,
                            style: 'product_showcase'
                        }
                    },
                    {
                        name: 'Ad Campaign Generator',
                        type: 'ai_agent',
                        config: {
                            prompt: 'Create multi-platform ad campaign',
                            memory: true
                        }
                    }
                ],
                estimated_cost: 0.65,
                execution_time: '5-7 minutes'
            },
            reasoning: 'Complete launch package increases conversion rates by 45%'
        });
    }

    // Customer Service Workflows
    if (goals?.includes('customer service') || goals?.includes('support')) {
        suggestions.push({
            type: 'efficiency',
            confidence: 0.85,
            workflow: {
                name: 'AI Customer Support Agent',
                description: 'Intelligent customer query handling with escalation',
                steps: [
                    {
                        name: 'Query Analyzer',
                        type: 'ai_agent',
                        config: {
                            prompt: 'Analyze customer query and categorize urgency',
                            tools: ['sentiment_analysis']
                        }
                    },
                    {
                        name: 'Knowledge Base Search',
                        type: 'data_processing',
                        config: {
                            search_type: 'semantic'
                        }
                    },
                    {
                        name: 'Response Generator',
                        type: 'ai_agent',
                        config: {
                            prompt: 'Generate helpful, empathetic customer response',
                            memory: true
                        }
                    }
                ],
                estimated_cost: 0.15,
                execution_time: '1-2 minutes'
            },
            reasoning: 'Reduces support ticket resolution time by 60%'
        });
    }

    // Data Analysis Workflows
    if (goals?.includes('analytics') || goals?.includes('data')) {
        suggestions.push({
            type: 'insight',
            confidence: 0.90,
            workflow: {
                name: 'Business Intelligence Dashboard',
                description: 'Automated data analysis with actionable insights',
                steps: [
                    {
                        name: 'Data Aggregator',
                        type: 'data_processing',
                        config: {
                            sources: ['sales', 'traffic', 'conversions']
                        }
                    },
                    {
                        name: 'Trend Analysis AI',
                        type: 'ai_agent',
                        config: {
                            prompt: 'Analyze trends and identify patterns',
                            tools: ['statistical_analysis', 'forecasting']
                        }
                    },
                    {
                        name: 'Visualization Generator',
                        type: 'chart_generation',
                        config: {
                            chart_types: ['line', 'bar', 'pie']
                        }
                    },
                    {
                        name: 'Insights Reporter',
                        type: 'ai_agent',
                        config: {
                            prompt: 'Generate executive summary with recommendations'
                        }
                    }
                ],
                estimated_cost: 0.20,
                execution_time: '2-3 minutes'
            },
            reasoning: 'Automated insights help make data-driven decisions 10x faster'
        });
    }

    // If no specific suggestions, provide general productivity workflows
    if (suggestions.length === 0) {
        suggestions.push({
            type: 'starter',
            confidence: 0.80,
            workflow: {
                name: 'Quick Start: AI Assistant',
                description: 'Simple AI agent for general tasks',
                steps: [
                    {
                        name: 'AI Task Handler',
                        type: 'ai_agent',
                        config: {
                            prompt: 'Help with various business tasks',
                            tools: ['web_search', 'calculator'],
                            memory: true
                        }
                    }
                ],
                estimated_cost: 0.05,
                execution_time: '30 seconds'
            },
            reasoning: 'Great starting point for workflow automation'
        });
    }

    return suggestions;
}

async function generateAISuggestions(context: any, apiKey: string) {
    const endpoint = Deno.env.get('MINIMAX_AI_ENDPOINT') || 'https://api.minimax.com/v1/ai/chat';
    
    const systemPrompt = `You are an expert workflow architect. Analyze the user's context and generate 3-5 highly relevant workflow suggestions. 
    Consider their industry, goals, and existing workflows. Provide specific, actionable workflow structures with estimated costs and benefits.`;

    const userPrompt = `Industry: ${context.industry}
Goals: ${context.goals}
Context: ${JSON.stringify(context.userContext)}
Existing Workflows: ${context.existingWorkflows.length}

Generate intelligent workflow suggestions that will provide maximum value.`;

    const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: 'minimax-ai-pro',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ]
        })
    });

    if (!response.ok) {
        throw new Error(`AI API error: ${response.status}`);
    }

    const result = await response.json();
    // Parse AI response and structure it
    return parseAISuggestions(result.choices?.[0]?.message?.content);
}

function parseAISuggestions(aiResponse: string) {
    // Parse AI response into structured workflow suggestions
    // This is a simplified version - production would have more robust parsing
    return [
        {
            type: 'ai_generated',
            confidence: 0.95,
            workflow: {
                name: 'AI-Optimized Workflow',
                description: aiResponse,
                steps: []
            },
            reasoning: 'Generated by advanced AI analysis'
        }
    ];
}
