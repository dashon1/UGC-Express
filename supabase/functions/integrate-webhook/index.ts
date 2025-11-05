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
        const { action, configId, data, userId } = await req.json();

        if (!action || !configId || !userId) {
            throw new Error('Missing required parameters');
        }

        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Supabase configuration missing');
        }

        // Get integration config
        const configResponse = await fetch(
            `${supabaseUrl}/rest/v1/integration_configs?id=eq.${configId}&user_id=eq.${userId}`,
            {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                }
            }
        );

        if (!configResponse.ok) {
            throw new Error('Integration config not found');
        }

        const configs = await configResponse.json();
        const config = configs[0];

        if (!config) {
            throw new Error('Integration config not found');
        }

        const { credentials, config: integrationConfig } = config;
        const webhookUrl = credentials.url;
        const method = integrationConfig.method || 'POST';
        const headers = integrationConfig.headers || {};
        const secret = credentials.secret;

        let result;

        switch (action) {
            case 'test_connection':
                result = await testWebhook(webhookUrl, method, headers, secret);
                break;

            case 'send_data':
                result = await sendToWebhook(webhookUrl, method, headers, data, secret);
                break;

            default:
                throw new Error(`Unknown action: ${action}`);
        }

        // Update last tested timestamp
        if (action === 'test_connection') {
            await fetch(`${supabaseUrl}/rest/v1/integration_configs?id=eq.${configId}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    last_tested_at: new Date().toISOString(),
                    status: result.success ? 'active' : 'error'
                })
            });
        }

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Webhook integration error:', error);

        const errorResponse = {
            error: {
                code: 'WEBHOOK_INTEGRATION_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});

async function testWebhook(url: string, method: string, headers: Record<string, string>, secret?: string) {
    try {
        const testPayload = {
            test: true,
            message: 'Connection test from MiniMax Workflow Platform',
            timestamp: new Date().toISOString()
        };

        const requestHeaders: Record<string, string> = {
            'Content-Type': 'application/json',
            ...headers
        };

        // Add signature if secret is provided
        if (secret) {
            const signature = await generateSignature(JSON.stringify(testPayload), secret);
            requestHeaders['X-Webhook-Signature'] = signature;
        }

        const response = await fetch(url, {
            method,
            headers: requestHeaders,
            body: JSON.stringify(testPayload)
        });

        if (!response.ok) {
            throw new Error(`Webhook returned status ${response.status}`);
        }

        return { success: true, message: 'Connection successful', status: response.status };
    } catch (error) {
        return { success: false, message: error.message };
    }
}

async function sendToWebhook(url: string, method: string, headers: Record<string, string>, data: any, secret?: string) {
    try {
        const payload = {
            ...data,
            timestamp: new Date().toISOString(),
            source: 'minimax_workflow_platform'
        };

        const requestHeaders: Record<string, string> = {
            'Content-Type': 'application/json',
            ...headers
        };

        // Add signature if secret is provided
        if (secret) {
            const signature = await generateSignature(JSON.stringify(payload), secret);
            requestHeaders['X-Webhook-Signature'] = signature;
        }

        const response = await fetch(url, {
            method,
            headers: requestHeaders,
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Webhook error: ${response.status} - ${errorText}`);
        }

        const result = await response.text();
        
        return { 
            success: true, 
            message: 'Data sent successfully', 
            status: response.status,
            response: result
        };
    } catch (error) {
        throw new Error(`Failed to send to webhook: ${error.message}`);
    }
}

async function generateSignature(payload: string, secret: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(payload);
    const key = encoder.encode(secret);
    
    const cryptoKey = await crypto.subtle.importKey(
        'raw',
        key,
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
    );
    
    const signature = await crypto.subtle.sign('HMAC', cryptoKey, data);
    
    // Convert to hex string
    return Array.from(new Uint8Array(signature))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
}
