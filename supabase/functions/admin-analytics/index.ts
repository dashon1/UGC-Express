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
        const { action, filters } = await req.json();

        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Supabase configuration missing');
        }

        let result;

        switch (action) {
            case 'dashboard_stats':
                // Get overall platform stats
                const statsPromises = [
                    // Total users
                    fetch(`${supabaseUrl}/rest/v1/user_workspaces?select=user_id`, {
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey
                        }
                    }),
                    // Total workflows
                    fetch(`${supabaseUrl}/rest/v1/workflows?select=id`, {
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey
                        }
                    }),
                    // Total executions
                    fetch(`${supabaseUrl}/rest/v1/workflow_executions?select=id,total_cost,status`, {
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey
                        }
                    }),
                    // Support tickets
                    fetch(`${supabaseUrl}/rest/v1/support_tickets?select=id,status`, {
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey
                        }
                    })
                ];

                const [usersRes, workflowsRes, executionsRes, ticketsRes] = await Promise.all(statsPromises);

                const users = await usersRes.json();
                const workflows = await workflowsRes.json();
                const executions = await executionsRes.json();
                const tickets = await ticketsRes.json();

                const totalRevenue = executions.reduce((sum: number, e: any) => sum + Number(e.total_cost || 0), 0);
                const successRate = executions.length > 0
                    ? (executions.filter((e: any) => e.status === 'completed').length / executions.length) * 100
                    : 0;

                result = {
                    totalUsers: users.length,
                    uniqueUsers: new Set(users.map((u: any) => u.user_id)).size,
                    totalWorkflows: workflows.length,
                    totalExecutions: executions.length,
                    totalRevenue: totalRevenue.toFixed(2),
                    successRate: successRate.toFixed(1),
                    openTickets: tickets.filter((t: any) => t.status === 'open').length,
                    totalTickets: tickets.length
                };
                break;

            case 'user_analytics':
                // Get detailed user analytics
                const userAnalyticsResponse = await fetch(
                    `${supabaseUrl}/rest/v1/workflow_executions?select=user_id,total_cost,status,created_at&order=created_at.desc`,
                    {
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey
                        }
                    }
                );

                const userExecutions = await userAnalyticsResponse.json();

                // Group by user
                const userStats: any = {};
                userExecutions.forEach((exec: any) => {
                    if (!userStats[exec.user_id]) {
                        userStats[exec.user_id] = {
                            userId: exec.user_id,
                            totalExecutions: 0,
                            totalSpent: 0,
                            successfulExecutions: 0
                        };
                    }
                    userStats[exec.user_id].totalExecutions++;
                    userStats[exec.user_id].totalSpent += Number(exec.total_cost || 0);
                    if (exec.status === 'completed') {
                        userStats[exec.user_id].successfulExecutions++;
                    }
                });

                result = Object.values(userStats);
                break;

            case 'workflow_analytics':
                // Get workflow performance analytics
                const workflowAnalyticsResponse = await fetch(
                    `${supabaseUrl}/rest/v1/workflow_executions?select=workflow_id,total_cost,status,execution_time,created_at&order=created_at.desc`,
                    {
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey
                        }
                    }
                );

                const workflowExecutions = await workflowExecutions.json();

                // Group by workflow
                const workflowStats: any = {};
                workflowExecutions.forEach((exec: any) => {
                    if (!workflowStats[exec.workflow_id]) {
                        workflowStats[exec.workflow_id] = {
                            workflowId: exec.workflow_id,
                            totalExecutions: 0,
                            avgCost: 0,
                            avgTime: 0,
                            successRate: 0,
                            executions: []
                        };
                    }
                    workflowStats[exec.workflow_id].executions.push(exec);
                });

                // Calculate averages
                Object.values(workflowStats).forEach((stat: any) => {
                    const execs = stat.executions;
                    stat.totalExecutions = execs.length;
                    stat.avgCost = execs.reduce((sum: number, e: any) => sum + Number(e.total_cost || 0), 0) / execs.length;
                    stat.avgTime = execs.reduce((sum: number, e: any) => sum + Number(e.execution_time || 0), 0) / execs.length;
                    stat.successRate = (execs.filter((e: any) => e.status === 'completed').length / execs.length) * 100;
                    delete stat.executions; // Remove raw data
                });

                result = Object.values(workflowStats);
                break;

            default:
                throw new Error('Invalid action');
        }

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Admin analytics error:', error);

        const errorResponse = {
            error: {
                code: 'ADMIN_ANALYTICS_FAILED',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});
