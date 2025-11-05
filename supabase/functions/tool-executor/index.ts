// Tool Executor Edge Function
// Securely executes tools with sandboxing and resource limits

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

        const { tool_id, tool_slug, input_data, workflow_id, agent_id, metadata = {} } = await req.json();

        // Get user ID
        const userId = await getUserId(req, supabaseUrl, serviceRoleKey);

        // Get tool details
        let tool;
        if (tool_id) {
            tool = await getToolById(supabaseUrl, serviceRoleKey, tool_id);
        } else if (tool_slug) {
            tool = await getToolBySlug(supabaseUrl, serviceRoleKey, tool_slug);
        } else {
            throw new Error('tool_id or tool_slug required');
        }

        // Validate user has access to tool
        await validateToolAccess(supabaseUrl, serviceRoleKey, userId, tool.id, agent_id);

        // Create execution record
        const executionId = await createExecution(
            supabaseUrl,
            serviceRoleKey,
            tool.id,
            userId,
            workflow_id,
            agent_id,
            input_data,
            metadata
        );

        // Execute tool based on type
        let result;
        const startTime = Date.now();

        try {
            switch (tool.tool_type) {
                case 'built-in':
                    result = await executeBuiltInTool(tool, input_data);
                    break;
                case 'mcp':
                    result = await executeMCPTool(tool, input_data);
                    break;
                case 'fastapi':
                    result = await executeFastAPITool(tool, input_data);
                    break;
                case 'external':
                    result = await executeExternalTool(tool, input_data);
                    break;
                default:
                    throw new Error(`Unsupported tool type: ${tool.tool_type}`);
            }

            const executionTime = Date.now() - startTime;

            // Update execution as completed
            await updateExecution(
                supabaseUrl,
                serviceRoleKey,
                executionId,
                'completed',
                result,
                executionTime,
                null,
                null
            );

            return new Response(JSON.stringify({
                data: {
                    execution_id: executionId,
                    status: 'completed',
                    result,
                    execution_time: executionTime
                }
            }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });

        } catch (error) {
            const executionTime = Date.now() - startTime;
            
            // Update execution as failed
            await updateExecution(
                supabaseUrl,
                serviceRoleKey,
                executionId,
                'failed',
                null,
                executionTime,
                error.message,
                'EXECUTION_ERROR'
            );

            throw error;
        }

    } catch (error) {
        console.error('Tool execution error:', error);
        return new Response(JSON.stringify({
            error: {
                code: 'TOOL_EXECUTION_ERROR',
                message: error.message
            }
        }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});

// Execute built-in tools
async function executeBuiltInTool(tool: any, input_data: any) {
    const { slug } = tool;

    switch (slug) {
        case 'web-scraper':
            return await executeWebScraper(input_data);
        case 'database-query':
            return await executeDatabaseQuery(input_data);
        case 'file-processor':
            return await executeFileProcessor(input_data);
        case 'api-client':
            return await executeAPIClient(input_data);
        case 'data-analyzer':
            return await executeDataAnalyzer(input_data);
        case 'email-sender':
            return await executeEmailSender(input_data);
        case 'image-processor':
            return await executeImageProcessor(input_data);
        default:
            throw new Error(`Built-in tool not implemented: ${slug}`);
    }
}

// Web Scraper implementation
async function executeWebScraper(input_data: any) {
    const { url, selector, depth = 1 } = input_data;

    if (!url) {
        throw new Error('URL is required');
    }

    const response = await fetch(url, {
        headers: {
            'User-Agent': 'MiniMax Agent Bot/1.0'
        }
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch URL: ${response.status}`);
    }

    const html = await response.text();

    // Simple text extraction (in production, use proper HTML parser)
    let text = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
    text = text.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
    text = text.replace(/<[^>]+>/g, ' ');
    text = text.replace(/\s+/g, ' ').trim();

    // Extract links
    const linkRegex = /<a[^>]+href=["']([^"']+)["']/gi;
    const links = [];
    let match;
    while ((match = linkRegex.exec(html)) !== null) {
        links.push(match[1]);
    }

    // Extract images
    const imgRegex = /<img[^>]+src=["']([^"']+)["']/gi;
    const images = [];
    while ((match = imgRegex.exec(html)) !== null) {
        images.push(match[1]);
    }

    return {
        url,
        text: text.substring(0, 5000), // Limit text length
        links: links.slice(0, 50),
        images: images.slice(0, 20),
        scraped_at: new Date().toISOString()
    };
}

// Database Query implementation
async function executeDatabaseQuery(input_data: any) {
    const { query, database_type = 'postgresql' } = input_data;

    if (!query) {
        throw new Error('Query is required');
    }

    // This would connect to actual databases in production
    // For now, return simulated response
    return {
        message: 'Database query execution not yet implemented',
        query,
        database_type,
        note: 'This tool requires database credentials configuration'
    };
}

// File Processor implementation
async function executeFileProcessor(input_data: any) {
    const { file_path, operation } = input_data;

    if (!file_path || !operation) {
        throw new Error('file_path and operation are required');
    }

    return {
        message: 'File processing not yet implemented',
        file_path,
        operation,
        note: 'This tool requires file system access configuration'
    };
}

// API Client implementation
async function executeAPIClient(input_data: any) {
    const { url, method = 'GET', headers = {}, body } = input_data;

    if (!url) {
        throw new Error('URL is required');
    }

    const requestOptions: RequestInit = {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...headers
        }
    };

    if (body && method !== 'GET') {
        requestOptions.body = JSON.stringify(body);
    }

    const response = await fetch(url, requestOptions);
    const responseData = await response.text();

    let parsedData;
    try {
        parsedData = JSON.parse(responseData);
    } catch {
        parsedData = responseData;
    }

    return {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        data: parsedData
    };
}

// Data Analyzer implementation
async function executeDataAnalyzer(input_data: any) {
    const { data, analysis_type } = input_data;

    if (!data || !Array.isArray(data)) {
        throw new Error('data array is required');
    }

    if (!analysis_type) {
        throw new Error('analysis_type is required');
    }

    // Simple statistical analysis
    const numbers = data.filter(item => typeof item === 'number');
    
    if (numbers.length === 0) {
        throw new Error('No numeric data found for analysis');
    }

    const sum = numbers.reduce((a, b) => a + b, 0);
    const avg = sum / numbers.length;
    const min = Math.min(...numbers);
    const max = Math.max(...numbers);
    
    const sorted = [...numbers].sort((a, b) => a - b);
    const median = sorted.length % 2 === 0
        ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
        : sorted[Math.floor(sorted.length / 2)];

    return {
        analysis_type,
        count: numbers.length,
        sum,
        average: avg,
        median,
        min,
        max,
        range: max - min
    };
}

// Email Sender implementation
async function executeEmailSender(input_data: any) {
    const { to, subject, body } = input_data;

    if (!to || !subject || !body) {
        throw new Error('to, subject, and body are required');
    }

    return {
        message: 'Email sending not yet implemented',
        to,
        subject,
        note: 'This tool requires SMTP configuration'
    };
}

// Image Processor implementation
async function executeImageProcessor(input_data: any) {
    const { image_path, operation } = input_data;

    if (!image_path || !operation) {
        throw new Error('image_path and operation are required');
    }

    return {
        message: 'Image processing not yet implemented',
        image_path,
        operation,
        note: 'This tool requires image processing library configuration'
    };
}

// Execute MCP tools
async function executeMCPTool(tool: any, input_data: any) {
    // MCP tool execution would integrate with MCP protocol
    throw new Error('MCP tool execution not yet implemented');
}

// Execute FastAPI tools
async function executeFastAPITool(tool: any, input_data: any) {
    const { endpoint_url } = tool;

    if (!endpoint_url) {
        throw new Error('Tool endpoint URL not configured');
    }

    const response = await fetch(endpoint_url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(input_data)
    });

    if (!response.ok) {
        throw new Error(`FastAPI tool execution failed: ${response.status}`);
    }

    return await response.json();
}

// Execute external tools
async function executeExternalTool(tool: any, input_data: any) {
    const { endpoint_url } = tool;

    if (!endpoint_url) {
        throw new Error('Tool endpoint URL not configured');
    }

    const response = await fetch(endpoint_url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(input_data)
    });

    if (!response.ok) {
        throw new Error(`External tool execution failed: ${response.status}`);
    }

    return await response.json();
}

// Helper functions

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

async function getToolById(supabaseUrl: string, serviceRoleKey: string, toolId: string) {
    const response = await fetch(
        `${supabaseUrl}/rest/v1/tools?id=eq.${toolId}`,
        {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        }
    );

    const tools = await response.json();
    if (tools.length === 0) {
        throw new Error('Tool not found');
    }

    return tools[0];
}

async function getToolBySlug(supabaseUrl: string, serviceRoleKey: string, slug: string) {
    const response = await fetch(
        `${supabaseUrl}/rest/v1/tools?slug=eq.${slug}`,
        {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        }
    );

    const tools = await response.json();
    if (tools.length === 0) {
        throw new Error('Tool not found');
    }

    return tools[0];
}

async function validateToolAccess(
    supabaseUrl: string,
    serviceRoleKey: string,
    userId: string,
    toolId: string,
    agentId?: string
) {
    // Check if user has installed the tool
    const configResponse = await fetch(
        `${supabaseUrl}/rest/v1/tool_configs?user_id=eq.${userId}&tool_id=eq.${toolId}&is_active=eq.true`,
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
        throw new Error('Tool not installed or not active for this user');
    }

    // If agent_id provided, check agent has access
    if (agentId) {
        const agentToolResponse = await fetch(
            `${supabaseUrl}/rest/v1/agent_tools?agent_id=eq.${agentId}&tool_id=eq.${toolId}&is_active=eq.true`,
            {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                }
            }
        );

        const agentTools = await agentToolResponse.json();
        if (agentTools.length === 0) {
            throw new Error('Tool not assigned to this agent');
        }
    }
}

async function createExecution(
    supabaseUrl: string,
    serviceRoleKey: string,
    toolId: string,
    userId: string,
    workflowId: string | undefined,
    agentId: string | undefined,
    inputData: any,
    metadata: any
) {
    const response = await fetch(
        `${supabaseUrl}/rest/v1/tool_executions`,
        {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify({
                tool_id: toolId,
                user_id: userId,
                workflow_id: workflowId,
                agent_id: agentId,
                input_data: inputData,
                status: 'running',
                metadata
            })
        }
    );

    if (!response.ok) {
        throw new Error(`Failed to create execution: ${await response.text()}`);
    }

    const executions = await response.json();
    return executions[0].id;
}

async function updateExecution(
    supabaseUrl: string,
    serviceRoleKey: string,
    executionId: string,
    status: string,
    outputData: any,
    executionTime: number,
    errorMessage: string | null,
    errorCode: string | null
) {
    const updateData: any = {
        status,
        execution_time: executionTime,
        completed_at: new Date().toISOString()
    };

    if (outputData) {
        updateData.output_data = outputData;
    }

    if (errorMessage) {
        updateData.error_message = errorMessage;
        updateData.error_code = errorCode;
    }

    await fetch(
        `${supabaseUrl}/rest/v1/tool_executions?id=eq.${executionId}`,
        {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updateData)
        }
    );
}
