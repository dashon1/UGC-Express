// Tool Management Edge Function
// Handles tool configuration and agent-tool assignments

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
        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Supabase configuration missing');
        }

        const { action, data } = await req.json();

        let result;

        switch (action) {
            case 'get_user_tools':
                result = await getUserTools(supabaseUrl, serviceRoleKey, req);
                break;
            case 'update_tool_config':
                result = await updateToolConfig(supabaseUrl, serviceRoleKey, data, req);
                break;
            case 'assign_tool_to_agent':
                result = await assignToolToAgent(supabaseUrl, serviceRoleKey, data, req);
                break;
            case 'unassign_tool_from_agent':
                result = await unassignToolFromAgent(supabaseUrl, serviceRoleKey, data, req);
                break;
            case 'get_agent_tools':
                result = await getAgentTools(supabaseUrl, serviceRoleKey, data, req);
                break;
            case 'get_tool_executions':
                result = await getToolExecutions(supabaseUrl, serviceRoleKey, data, req);
                break;
            case 'get_execution_stats':
                result = await getExecutionStats(supabaseUrl, serviceRoleKey, req);
                break;
            default:
                throw new Error(`Unknown action: ${action}`);
        }

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Tool management error:', error);
        return new Response(JSON.stringify({
            error: {
                code: 'TOOL_MANAGEMENT_ERROR',
                message: error.message
            }
        }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});

// Get all tools installed by user
async function getUserTools(supabaseUrl: string, serviceRoleKey: string, req: Request) {
    const userId = await getUserId(req, supabaseUrl, serviceRoleKey);

    const response = await fetch(
        `${supabaseUrl}/rest/v1/tool_configs?user_id=eq.${userId}&select=*`,
        {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        }
    );

    if (!response.ok) {
        throw new Error(`Failed to get user tools: ${await response.text()}`);
    }

    const configs = await response.json();

    // Get full tool details for each config
    const toolIds = configs.map((c: any) => c.tool_id).join(',');
    if (toolIds) {
        const toolsResponse = await fetch(
            `${supabaseUrl}/rest/v1/tools?id=in.(${toolIds})`,
            {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                }
            }
        );

        const tools = await toolsResponse.json();

        // Merge tool details with configs
        return configs.map((config: any) => ({
            ...config,
            tool: tools.find((t: any) => t.id === config.tool_id)
        }));
    }

    return [];
}

// Update tool configuration
async function updateToolConfig(supabaseUrl: string, serviceRoleKey: string, data: any, req: Request) {
    const { tool_id, config_data, is_active } = data;
    const userId = await getUserId(req, supabaseUrl, serviceRoleKey);

    const updateData: any = {
        updated_at: new Date().toISOString()
    };

    if (config_data !== undefined) {
        updateData.config_data = config_data;
    }

    if (is_active !== undefined) {
        updateData.is_active = is_active;
    }

    const response = await fetch(
        `${supabaseUrl}/rest/v1/tool_configs?user_id=eq.${userId}&tool_id=eq.${tool_id}`,
        {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(updateData)
        }
    );

    if (!response.ok) {
        throw new Error(`Failed to update tool config: ${await response.text()}`);
    }

    return await response.json();
}

// Assign tool to agent
async function assignToolToAgent(supabaseUrl: string, serviceRoleKey: string, data: any, req: Request) {
    const { agent_id, tool_id, permissions = {}, execution_limit } = data;
    const userId = await getUserId(req, supabaseUrl, serviceRoleKey);

    // Verify user has the tool installed
    const configResponse = await fetch(
        `${supabaseUrl}/rest/v1/tool_configs?user_id=eq.${userId}&tool_id=eq.${tool_id}&is_active=eq.true`,
        {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        }
    );

    const configs = await configResponse.json();
    if (configs.length === 0) {
        throw new Error('Tool not installed or not active');
    }

    // Check if already assigned
    const existingResponse = await fetch(
        `${supabaseUrl}/rest/v1/agent_tools?agent_id=eq.${agent_id}&tool_id=eq.${tool_id}`,
        {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        }
    );

    const existing = await existingResponse.json();
    if (existing.length > 0) {
        // Update existing assignment
        const updateResponse = await fetch(
            `${supabaseUrl}/rest/v1/agent_tools?id=eq.${existing[0].id}`,
            {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=representation'
                },
                body: JSON.stringify({
                    permissions,
                    execution_limit,
                    is_active: true,
                    updated_at: new Date().toISOString()
                })
            }
        );

        if (!updateResponse.ok) {
            throw new Error(`Failed to update agent tool: ${await updateResponse.text()}`);
        }

        return await updateResponse.json();
    }

    // Create new assignment
    const assignResponse = await fetch(
        `${supabaseUrl}/rest/v1/agent_tools`,
        {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify({
                user_id: userId,
                agent_id,
                tool_id,
                permissions,
                execution_limit,
                is_active: true
            })
        }
    );

    if (!assignResponse.ok) {
        throw new Error(`Failed to assign tool to agent: ${await assignResponse.text()}`);
    }

    return await assignResponse.json();
}

// Unassign tool from agent
async function unassignToolFromAgent(supabaseUrl: string, serviceRoleKey: string, data: any, req: Request) {
    const { agent_id, tool_id } = data;
    const userId = await getUserId(req, supabaseUrl, serviceRoleKey);

    const response = await fetch(
        `${supabaseUrl}/rest/v1/agent_tools?user_id=eq.${userId}&agent_id=eq.${agent_id}&tool_id=eq.${tool_id}`,
        {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        }
    );

    if (!response.ok) {
        throw new Error(`Failed to unassign tool: ${await response.text()}`);
    }

    return { success: true };
}

// Get tools assigned to an agent
async function getAgentTools(supabaseUrl: string, serviceRoleKey: string, data: any, req: Request) {
    const { agent_id } = data;
    const userId = await getUserId(req, supabaseUrl, serviceRoleKey);

    const response = await fetch(
        `${supabaseUrl}/rest/v1/agent_tools?user_id=eq.${userId}&agent_id=eq.${agent_id}&is_active=eq.true`,
        {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        }
    );

    if (!response.ok) {
        throw new Error(`Failed to get agent tools: ${await response.text()}`);
    }

    const agentTools = await response.json();

    // Get full tool details
    const toolIds = agentTools.map((at: any) => at.tool_id).join(',');
    if (toolIds) {
        const toolsResponse = await fetch(
            `${supabaseUrl}/rest/v1/tools?id=in.(${toolIds})`,
            {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                }
            }
        );

        const tools = await toolsResponse.json();

        // Merge tool details with agent tools
        return agentTools.map((agentTool: any) => ({
            ...agentTool,
            tool: tools.find((t: any) => t.id === agentTool.tool_id)
        }));
    }

    return [];
}

// Get tool execution history
async function getToolExecutions(supabaseUrl: string, serviceRoleKey: string, data: any, req: Request) {
    const { tool_id, workflow_id, agent_id, limit = 50, offset = 0 } = data;
    const userId = await getUserId(req, supabaseUrl, serviceRoleKey);

    let url = `${supabaseUrl}/rest/v1/tool_executions?user_id=eq.${userId}&order=created_at.desc&limit=${limit}&offset=${offset}`;

    if (tool_id) {
        url += `&tool_id=eq.${tool_id}`;
    }
    if (workflow_id) {
        url += `&workflow_id=eq.${workflow_id}`;
    }
    if (agent_id) {
        url += `&agent_id=eq.${agent_id}`;
    }

    const response = await fetch(url, {
        headers: {
            'Authorization': `Bearer ${serviceRoleKey}`,
            'apikey': serviceRoleKey,
            'Content-Type': 'application/json'
        }
    });

    if (!response.ok) {
        throw new Error(`Failed to get executions: ${await response.text()}`);
    }

    return await response.json();
}

// Get execution statistics
async function getExecutionStats(supabaseUrl: string, serviceRoleKey: string, req: Request) {
    const userId = await getUserId(req, supabaseUrl, serviceRoleKey);

    // Get total executions
    const totalResponse = await fetch(
        `${supabaseUrl}/rest/v1/tool_executions?user_id=eq.${userId}&select=count`,
        {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'count=exact'
            }
        }
    );

    const totalHeader = totalResponse.headers.get('Content-Range');
    const totalCount = totalHeader ? parseInt(totalHeader.split('/')[1]) : 0;

    // Get executions by status
    const statusResponse = await fetch(
        `${supabaseUrl}/rest/v1/tool_executions?user_id=eq.${userId}&select=status`,
        {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        }
    );

    const executions = await statusResponse.json();
    const statusCounts = executions.reduce((acc: any, exec: any) => {
        acc[exec.status] = (acc[exec.status] || 0) + 1;
        return acc;
    }, {});

    // Get recent executions (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentResponse = await fetch(
        `${supabaseUrl}/rest/v1/tool_executions?user_id=eq.${userId}&created_at=gte.${sevenDaysAgo.toISOString()}&select=count`,
        {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'count=exact'
            }
        }
    );

    const recentHeader = recentResponse.headers.get('Content-Range');
    const recentCount = recentHeader ? parseInt(recentHeader.split('/')[1]) : 0;

    // Get most used tools
    const toolUsageResponse = await fetch(
        `${supabaseUrl}/rest/v1/tool_executions?user_id=eq.${userId}&select=tool_id`,
        {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        }
    );

    const toolExecutions = await toolUsageResponse.json();
    const toolUsage = toolExecutions.reduce((acc: any, exec: any) => {
        acc[exec.tool_id] = (acc[exec.tool_id] || 0) + 1;
        return acc;
    }, {});

    const topTools = Object.entries(toolUsage)
        .sort((a: any, b: any) => b[1] - a[1])
        .slice(0, 5)
        .map(([toolId, count]) => ({ tool_id: toolId, count }));

    return {
        total_executions: totalCount,
        executions_by_status: statusCounts,
        recent_executions: recentCount,
        top_tools: topTools,
        success_rate: statusCounts.completed 
            ? (statusCounts.completed / totalCount * 100).toFixed(2) + '%'
            : '0%'
    };
}

// Helper: Get user ID from auth header
async function getUserId(req: Request, supabaseUrl: string, serviceRoleKey: string): Promise<string> {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
        throw new Error('No authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'apikey': serviceRoleKey
        }
    });

    if (!userResponse.ok) {
        throw new Error('Invalid token');
    }

    const userData = await userResponse.json();
    return userData.id;
}
