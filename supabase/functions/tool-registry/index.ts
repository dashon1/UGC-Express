// Tool Registry Edge Function
// Manages tool discovery, installation, and marketplace operations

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
            case 'list_tools':
                result = await listTools(supabaseUrl, serviceRoleKey, data);
                break;
            case 'get_tool':
                result = await getTool(supabaseUrl, serviceRoleKey, data);
                break;
            case 'search_tools':
                result = await searchTools(supabaseUrl, serviceRoleKey, data);
                break;
            case 'install_tool':
                result = await installTool(supabaseUrl, serviceRoleKey, data, req);
                break;
            case 'uninstall_tool':
                result = await uninstallTool(supabaseUrl, serviceRoleKey, data, req);
                break;
            case 'rate_tool':
                result = await rateTool(supabaseUrl, serviceRoleKey, data, req);
                break;
            case 'get_trending':
                result = await getTrendingTools(supabaseUrl, serviceRoleKey);
                break;
            case 'get_categories':
                result = await getCategories(supabaseUrl, serviceRoleKey);
                break;
            default:
                throw new Error(`Unknown action: ${action}`);
        }

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Tool registry error:', error);
        return new Response(JSON.stringify({
            error: {
                code: 'TOOL_REGISTRY_ERROR',
                message: error.message
            }
        }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});

// List tools with filtering and pagination
async function listTools(supabaseUrl: string, serviceRoleKey: string, data: any) {
    const { category_id, tool_type, limit = 50, offset = 0 } = data;

    let url = `${supabaseUrl}/rest/v1/tools?is_public=eq.true&order=install_count.desc&limit=${limit}&offset=${offset}`;
    
    if (category_id) {
        url += `&category_id=eq.${category_id}`;
    }
    if (tool_type) {
        url += `&tool_type=eq.${tool_type}`;
    }

    const response = await fetch(url, {
        headers: {
            'Authorization': `Bearer ${serviceRoleKey}`,
            'apikey': serviceRoleKey,
            'Content-Type': 'application/json'
        }
    });

    if (!response.ok) {
        throw new Error(`Failed to list tools: ${await response.text()}`);
    }

    return await response.json();
}

// Get single tool with full details
async function getTool(supabaseUrl: string, serviceRoleKey: string, data: any) {
    const { tool_id, slug } = data;

    let url = `${supabaseUrl}/rest/v1/tools?`;
    if (tool_id) {
        url += `id=eq.${tool_id}`;
    } else if (slug) {
        url += `slug=eq.${slug}`;
    } else {
        throw new Error('tool_id or slug required');
    }

    const response = await fetch(url, {
        headers: {
            'Authorization': `Bearer ${serviceRoleKey}`,
            'apikey': serviceRoleKey,
            'Content-Type': 'application/json'
        }
    });

    if (!response.ok) {
        throw new Error(`Failed to get tool: ${await response.text()}`);
    }

    const tools = await response.json();
    if (tools.length === 0) {
        throw new Error('Tool not found');
    }

    // Update view count
    const toolId = tools[0].id;
    await updateViewCount(supabaseUrl, serviceRoleKey, toolId);

    return tools[0];
}

// Search tools by name or description
async function searchTools(supabaseUrl: string, serviceRoleKey: string, data: any) {
    const { query, limit = 20 } = data;

    const response = await fetch(
        `${supabaseUrl}/rest/v1/tools?or=(name.ilike.*${query}*,description.ilike.*${query}*)&is_public=eq.true&limit=${limit}`,
        {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        }
    );

    if (!response.ok) {
        throw new Error(`Failed to search tools: ${await response.text()}`);
    }

    return await response.json();
}

// Install tool for user
async function installTool(supabaseUrl: string, serviceRoleKey: string, data: any, req: Request) {
    const { tool_id, config_data = {} } = data;

    // Get user from auth header
    const userId = await getUserId(req, supabaseUrl, serviceRoleKey);

    // Check if already installed
    const existingResponse = await fetch(
        `${supabaseUrl}/rest/v1/tool_configs?user_id=eq.${userId}&tool_id=eq.${tool_id}`,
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
        // Update existing config
        const updateResponse = await fetch(
            `${supabaseUrl}/rest/v1/tool_configs?id=eq.${existing[0].id}`,
            {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=representation'
                },
                body: JSON.stringify({
                    config_data,
                    is_active: true,
                    updated_at: new Date().toISOString()
                })
            }
        );

        if (!updateResponse.ok) {
            throw new Error(`Failed to update tool config: ${await updateResponse.text()}`);
        }

        return await updateResponse.json();
    }

    // Install new tool config
    const installResponse = await fetch(
        `${supabaseUrl}/rest/v1/tool_configs`,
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
                tool_id,
                config_data,
                is_active: true
            })
        }
    );

    if (!installResponse.ok) {
        throw new Error(`Failed to install tool: ${await installResponse.text()}`);
    }

    // Update install count
    await fetch(
        `${supabaseUrl}/rest/v1/tools?id=eq.${tool_id}`,
        {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                install_count: 'install_count + 1'
            })
        }
    );

    // Update marketplace stats
    await updateDownloadCount(supabaseUrl, serviceRoleKey, tool_id);

    return await installResponse.json();
}

// Uninstall tool for user
async function uninstallTool(supabaseUrl: string, serviceRoleKey: string, data: any, req: Request) {
    const { tool_id } = data;

    const userId = await getUserId(req, supabaseUrl, serviceRoleKey);

    const response = await fetch(
        `${supabaseUrl}/rest/v1/tool_configs?user_id=eq.${userId}&tool_id=eq.${tool_id}`,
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
        throw new Error(`Failed to uninstall tool: ${await response.text()}`);
    }

    return { success: true };
}

// Rate a tool
async function rateTool(supabaseUrl: string, serviceRoleKey: string, data: any, req: Request) {
    const { tool_id, rating, review } = data;

    if (rating < 1 || rating > 5) {
        throw new Error('Rating must be between 1 and 5');
    }

    const userId = await getUserId(req, supabaseUrl, serviceRoleKey);

    // Upsert rating
    const response = await fetch(
        `${supabaseUrl}/rest/v1/tool_ratings`,
        {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'resolution=merge-duplicates,return=representation'
            },
            body: JSON.stringify({
                tool_id,
                user_id: userId,
                rating,
                review
            })
        }
    );

    if (!response.ok) {
        throw new Error(`Failed to rate tool: ${await response.text()}`);
    }

    return await response.json();
}

// Get trending tools
async function getTrendingTools(supabaseUrl: string, serviceRoleKey: string) {
    const response = await fetch(
        `${supabaseUrl}/rest/v1/tool_marketplace_stats?order=trending_score.desc&limit=10`,
        {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        }
    );

    if (!response.ok) {
        throw new Error(`Failed to get trending tools: ${await response.text()}`);
    }

    const stats = await response.json();
    
    // Get full tool details
    const toolIds = stats.map((s: any) => s.tool_id).join(',');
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

    return await toolsResponse.json();
}

// Get tool categories
async function getCategories(supabaseUrl: string, serviceRoleKey: string) {
    const response = await fetch(
        `${supabaseUrl}/rest/v1/tool_categories?order=sort_order.asc`,
        {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        }
    );

    if (!response.ok) {
        throw new Error(`Failed to get categories: ${await response.text()}`);
    }

    return await response.json();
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

// Helper: Update view count
async function updateViewCount(supabaseUrl: string, serviceRoleKey: string, toolId: string) {
    await fetch(
        `${supabaseUrl}/rest/v1/rpc/increment_tool_views`,
        {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ tool_id_param: toolId })
        }
    ).catch(() => {
        // Ignore errors for view count
    });
}

// Helper: Update download count
async function updateDownloadCount(supabaseUrl: string, serviceRoleKey: string, toolId: string) {
    await fetch(
        `${supabaseUrl}/rest/v1/rpc/increment_tool_downloads`,
        {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ tool_id_param: toolId })
        }
    ).catch(() => {
        // Ignore errors for download count
    });
}
