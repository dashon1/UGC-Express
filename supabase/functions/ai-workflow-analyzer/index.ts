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
        const { workflowId, analysisType } = await req.json();

        if (!workflowId) {
            throw new Error('Workflow ID is required');
        }

        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');

        // Get workflow definition
        const workflowResponse = await fetch(
            `${supabaseUrl}/rest/v1/workflows?id=eq.${workflowId}`,
            {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                }
            }
        );

        const workflows = await workflowResponse.json();
        const workflow = workflows[0];

        if (!workflow) {
            throw new Error('Workflow not found');
        }

        // Get execution history
        const executionsResponse = await fetch(
            `${supabaseUrl}/rest/v1/workflow_executions?workflow_id=eq.${workflowId}&order=started_at.desc&limit=50`,
            {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                }
            }
        );

        const executions = await executionsResponse.json();

        // Perform comprehensive analysis
        const analysis = await analyzeWorkflow(workflow, executions, analysisType);

        // Store analytics
        await fetch(`${supabaseUrl}/rest/v1/workflow_analytics`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'resolution=merge-duplicates'
            },
            body: JSON.stringify({
                workflow_id: workflowId,
                success_rate: analysis.success_rate,
                avg_execution_time: analysis.avg_execution_time,
                avg_cost: analysis.avg_cost,
                total_executions: executions.length,
                optimization_score: analysis.optimization_score,
                bottlenecks: analysis.bottlenecks,
                recommendations: analysis.recommendations,
                last_analyzed: new Date().toISOString()
            })
        });

        return new Response(JSON.stringify({
            data: analysis
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Workflow analysis error:', error);

        return new Response(JSON.stringify({
            error: {
                code: 'ANALYSIS_FAILED',
                message: error.message
            }
        }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});

async function analyzeWorkflow(workflow: any, executions: any[], analysisType: string) {
    // Calculate metrics
    const completed = executions.filter(e => e.status === 'completed');
    const failed = executions.filter(e => e.status === 'failed');
    
    const success_rate = executions.length > 0 
        ? (completed.length / executions.length) * 100 
        : 0;

    // Calculate average execution time
    const execution_times = completed.map(e => {
        const start = new Date(e.started_at).getTime();
        const end = new Date(e.completed_at).getTime();
        return (end - start) / 1000; // seconds
    });

    const avg_execution_time = execution_times.length > 0
        ? execution_times.reduce((a, b) => a + b, 0) / execution_times.length
        : 0;

    // Calculate average cost
    const avg_cost = completed.length > 0
        ? completed.reduce((sum, e) => sum + Number(e.total_cost || 0), 0) / completed.length
        : 0;

    // Identify bottlenecks
    const bottlenecks = await identifyBottlenecks(workflow, executions);

    // Generate recommendations
    const recommendations = await generateRecommendations(
        workflow, 
        executions, 
        { success_rate, avg_execution_time, avg_cost }
    );

    // Calculate optimization score
    const optimization_score = calculateOptimizationScore({
        success_rate,
        avg_execution_time,
        avg_cost,
        bottlenecks,
        workflow_complexity: workflow.workflow_schema?.steps?.length || 0
    });

    // Performance trends
    const trends = analyzePerformanceTrends(executions);

    // Cost analysis
    const cost_analysis = analyzeCostPatterns(executions);

    // Error patterns
    const error_patterns = analyzeErrorPatterns(failed);

    return {
        workflow_id: workflow.id,
        workflow_name: workflow.name,
        total_executions: executions.length,
        success_rate: success_rate.toFixed(2),
        avg_execution_time: `${avg_execution_time.toFixed(1)}s`,
        avg_cost: `$${avg_cost.toFixed(3)}`,
        optimization_score: optimization_score.toFixed(1),
        bottlenecks,
        recommendations,
        trends,
        cost_analysis,
        error_patterns,
        health_status: getHealthStatus(success_rate, optimization_score),
        last_execution: executions[0]?.started_at || null,
        execution_frequency: calculateExecutionFrequency(executions)
    };
}

async function identifyBottlenecks(workflow: any, executions: any[]) {
    const bottlenecks = [];
    const steps = workflow.workflow_schema?.steps || [];

    // Analyze step performance from recent executions
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');

    for (const step of steps) {
        // Get step execution data
        const stepStatsResponse = await fetch(
            `${supabaseUrl}/rest/v1/execution_steps?step_name=eq.${encodeURIComponent(step.name)}&order=started_at.desc&limit=20`,
            {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                }
            }
        );

        const stepStats = await stepStatsResponse.json();

        if (stepStats.length > 0) {
            // Calculate average execution time for this step
            const step_times = stepStats
                .filter(s => s.started_at && s.completed_at)
                .map(s => {
                    const start = new Date(s.started_at).getTime();
                    const end = new Date(s.completed_at).getTime();
                    return (end - start) / 1000;
                });

            const avg_step_time = step_times.length > 0
                ? step_times.reduce((a, b) => a + b, 0) / step_times.length
                : 0;

            // Identify if this is a bottleneck (>30s or >50% of workflow time)
            if (avg_step_time > 30) {
                bottlenecks.push({
                    step_name: step.name,
                    step_type: step.type,
                    avg_duration: `${avg_step_time.toFixed(1)}s`,
                    severity: avg_step_time > 60 ? 'high' : 'medium',
                    impact: 'Slows overall workflow execution',
                    suggestion: getSuggestionForBottleneck(step, avg_step_time)
                });
            }

            // Check failure rate
            const failed_steps = stepStats.filter(s => s.status === 'failed').length;
            const failure_rate = (failed_steps / stepStats.length) * 100;

            if (failure_rate > 10) {
                bottlenecks.push({
                    step_name: step.name,
                    step_type: step.type,
                    issue: 'High failure rate',
                    failure_rate: `${failure_rate.toFixed(1)}%`,
                    severity: failure_rate > 25 ? 'high' : 'medium',
                    impact: 'Reduces workflow reliability',
                    suggestion: 'Review step configuration and add error handling'
                });
            }
        }
    }

    return bottlenecks;
}

async function generateRecommendations(workflow: any, executions: any[], metrics: any) {
    const recommendations = [];

    // Success rate recommendations
    if (metrics.success_rate < 80) {
        recommendations.push({
            category: 'reliability',
            priority: 'high',
            title: 'Improve Success Rate',
            description: `Current success rate is ${metrics.success_rate.toFixed(1)}%. Target is 95%+.`,
            actions: [
                'Add error handling and retry logic',
                'Review failed executions for patterns',
                'Validate input data before execution',
                'Add fallback mechanisms for critical steps'
            ],
            expected_impact: 'Increase success rate by 15-20%'
        });
    }

    // Cost recommendations
    if (metrics.avg_cost > 0.50) {
        recommendations.push({
            category: 'cost_optimization',
            priority: 'medium',
            title: 'Optimize Workflow Costs',
            description: `Average cost per execution is $${metrics.avg_cost.toFixed(3)}. Consider optimization.`,
            actions: [
                'Cache repeated operations',
                'Reduce redundant steps',
                'Use lower-cost alternatives where possible',
                'Implement conditional execution'
            ],
            expected_impact: 'Reduce costs by 20-30%'
        });
    }

    // Performance recommendations
    if (metrics.avg_execution_time > 120) {
        recommendations.push({
            category: 'performance',
            priority: 'medium',
            title: 'Improve Execution Speed',
            description: `Average execution time is ${(metrics.avg_execution_time / 60).toFixed(1)} minutes.`,
            actions: [
                'Enable parallel execution for independent steps',
                'Optimize heavy processing steps',
                'Use caching for static data',
                'Consider breaking into smaller workflows'
            ],
            expected_impact: 'Reduce execution time by 30-40%'
        });
    }

    // Execution frequency recommendations
    const execution_frequency = executions.length;
    if (execution_frequency > 100) {
        recommendations.push({
            category: 'scalability',
            priority: 'low',
            title: 'High Usage Workflow',
            description: `This workflow has ${execution_frequency} executions. Consider optimizations for scale.`,
            actions: [
                'Implement aggressive caching',
                'Monitor resource usage',
                'Set up alerting for anomalies',
                'Consider batch processing'
            ],
            expected_impact: 'Ensure consistent performance at scale'
        });
    }

    // Step complexity recommendations
    const steps = workflow.workflow_schema?.steps || [];
    if (steps.length > 8) {
        recommendations.push({
            category: 'architecture',
            priority: 'low',
            title: 'Simplify Workflow Structure',
            description: `Workflow has ${steps.length} steps. Consider simplification.`,
            actions: [
                'Group related steps',
                'Remove redundant operations',
                'Create reusable sub-workflows',
                'Document complex logic'
            ],
            expected_impact: 'Easier maintenance and debugging'
        });
    }

    // Memory optimization
    const hasMemoryAgents = steps.some(s => s.type === 'ai_agent' && s.config?.memory);
    if (hasMemoryAgents) {
        recommendations.push({
            category: 'optimization',
            priority: 'low',
            title: 'Memory Management',
            description: 'Workflow uses memory-enabled agents. Ensure proper cleanup.',
            actions: [
                'Set memory expiration policies',
                'Clean up old memory entries',
                'Monitor memory usage',
                'Limit memory scope to necessary context'
            ],
            expected_impact: 'Prevent memory bloat and improve cost efficiency'
        });
    }

    return recommendations;
}

function calculateOptimizationScore(data: any) {
    let score = 100;

    // Success rate impact (40% weight)
    const success_penalty = (100 - data.success_rate) * 0.4;
    score -= success_penalty;

    // Execution time impact (30% weight)
    const time_penalty = Math.min(30, (data.avg_execution_time / 180) * 30);
    score -= time_penalty;

    // Cost impact (20% weight)
    const cost_penalty = Math.min(20, (data.avg_cost / 1.0) * 20);
    score -= cost_penalty;

    // Bottlenecks impact (10% weight)
    const bottleneck_penalty = Math.min(10, data.bottlenecks.length * 2);
    score -= bottleneck_penalty;

    return Math.max(0, Math.min(100, score));
}

function analyzePerformanceTrends(executions: any[]) {
    if (executions.length < 5) {
        return {
            trend: 'insufficient_data',
            message: 'Need more executions for trend analysis'
        };
    }

    // Sort by date (newest first)
    const sorted = [...executions].sort((a, b) => 
        new Date(b.started_at).getTime() - new Date(a.started_at).getTime()
    );

    // Compare recent vs older executions
    const recent = sorted.slice(0, Math.floor(executions.length / 2));
    const older = sorted.slice(Math.floor(executions.length / 2));

    const recent_success = recent.filter(e => e.status === 'completed').length / recent.length;
    const older_success = older.filter(e => e.status === 'completed').length / older.length;

    const recent_cost = recent.reduce((sum, e) => sum + Number(e.total_cost || 0), 0) / recent.length;
    const older_cost = older.reduce((sum, e) => sum + Number(e.total_cost || 0), 0) / older.length;

    const success_trend = recent_success > older_success ? 'improving' : 
                         recent_success < older_success ? 'declining' : 'stable';

    const cost_trend = recent_cost < older_cost ? 'decreasing' : 
                       recent_cost > older_cost ? 'increasing' : 'stable';

    return {
        success_rate_trend: success_trend,
        cost_trend,
        recent_success_rate: `${(recent_success * 100).toFixed(1)}%`,
        older_success_rate: `${(older_success * 100).toFixed(1)}%`,
        recent_avg_cost: `$${recent_cost.toFixed(3)}`,
        older_avg_cost: `$${older_cost.toFixed(3)}`,
        interpretation: generateTrendInterpretation(success_trend, cost_trend)
    };
}

function analyzeCostPatterns(executions: any[]) {
    const costs = executions
        .filter(e => e.total_cost)
        .map(e => Number(e.total_cost));

    if (costs.length === 0) {
        return { message: 'No cost data available' };
    }

    const total_cost = costs.reduce((a, b) => a + b, 0);
    const avg_cost = total_cost / costs.length;
    const min_cost = Math.min(...costs);
    const max_cost = Math.max(...costs);

    // Cost variability
    const variance = costs.reduce((sum, cost) => sum + Math.pow(cost - avg_cost, 2), 0) / costs.length;
    const std_dev = Math.sqrt(variance);
    const variability = std_dev / avg_cost;

    return {
        total_cost: `$${total_cost.toFixed(2)}`,
        avg_cost: `$${avg_cost.toFixed(3)}`,
        min_cost: `$${min_cost.toFixed(3)}`,
        max_cost: `$${max_cost.toFixed(3)}`,
        cost_variability: variability > 0.3 ? 'high' : variability > 0.15 ? 'medium' : 'low',
        interpretation: interpretCostPattern(variability, avg_cost, max_cost)
    };
}

function analyzeErrorPatterns(failed_executions: any[]) {
    if (failed_executions.length === 0) {
        return {
            error_count: 0,
            message: 'No errors detected'
        };
    }

    const error_messages = failed_executions
        .filter(e => e.error_message)
        .map(e => e.error_message);

    // Group similar errors
    const error_types = {};
    error_messages.forEach(msg => {
        const key = msg.substring(0, 50); // Group by first 50 chars
        error_types[key] = (error_types[key] || 0) + 1;
    });

    const most_common = Object.entries(error_types)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([msg, count]) => ({ message: msg, occurrences: count }));

    return {
        error_count: failed_executions.length,
        error_rate: `${((failed_executions.length / (failed_executions.length + 100)) * 100).toFixed(1)}%`,
        most_common_errors: most_common,
        recommendation: 'Review error patterns and add targeted error handling'
    };
}

function getHealthStatus(success_rate: number, optimization_score: number) {
    if (success_rate > 95 && optimization_score > 80) {
        return 'excellent';
    } else if (success_rate > 85 && optimization_score > 70) {
        return 'good';
    } else if (success_rate > 70 && optimization_score > 60) {
        return 'fair';
    } else {
        return 'needs_improvement';
    }
}

function calculateExecutionFrequency(executions: any[]) {
    if (executions.length < 2) {
        return 'insufficient_data';
    }

    const dates = executions.map(e => new Date(e.started_at).getTime());
    const oldest = Math.min(...dates);
    const newest = Math.max(...dates);
    const time_span_days = (newest - oldest) / (1000 * 60 * 60 * 24);

    if (time_span_days < 1) {
        return `${executions.length} executions in < 1 day`;
    }

    const per_day = executions.length / time_span_days;
    
    if (per_day > 10) {
        return 'very_frequent (10+ per day)';
    } else if (per_day > 3) {
        return 'frequent (3-10 per day)';
    } else if (per_day > 0.5) {
        return 'moderate (0.5-3 per day)';
    } else {
        return 'occasional (< 0.5 per day)';
    }
}

function getSuggestionForBottleneck(step: any, duration: number) {
    const suggestions = {
        ai_agent: 'Consider splitting into smaller, focused agents or caching results',
        image_generation: 'Reduce image dimensions or variations count',
        video_generation: 'Reduce video duration or resolution',
        photo_automation: 'Process images in batches or reduce enhancement count',
        data_processing: 'Optimize data structure or add indexing'
    };

    return suggestions[step.type] || 'Review step configuration and optimize parameters';
}

function generateTrendInterpretation(success_trend: string, cost_trend: string) {
    if (success_trend === 'improving' && cost_trend === 'decreasing') {
        return 'Excellent: Workflow is becoming more reliable and cost-effective';
    } else if (success_trend === 'improving' && cost_trend === 'stable') {
        return 'Good: Reliability is improving while maintaining costs';
    } else if (success_trend === 'stable' && cost_trend === 'decreasing') {
        return 'Good: Costs are being optimized while maintaining reliability';
    } else if (success_trend === 'declining') {
        return 'Warning: Reliability is declining. Investigate recent changes';
    } else if (cost_trend === 'increasing') {
        return 'Warning: Costs are increasing. Review resource usage';
    } else {
        return 'Stable: Workflow performance is consistent';
    }
}

function interpretCostPattern(variability: number, avg_cost: number, max_cost: number) {
    if (variability > 0.3) {
        return 'High cost variance detected. Investigate outlier executions.';
    } else if (max_cost > avg_cost * 2) {
        return 'Some executions cost significantly more. Consider optimization.';
    } else {
        return 'Cost patterns are consistent and predictable.';
    }
}
