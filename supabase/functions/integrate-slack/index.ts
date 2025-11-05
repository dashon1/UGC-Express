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
        const { action, configId, message, userId } = await req.json();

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
        const slackToken = credentials.token;
        const channelId = integrationConfig.channelId;

        let result;

        switch (action) {
            case 'test_connection':
                result = await testSlackConnection(slackToken);
                break;

            case 'send_message':
                result = await sendSlackMessage(slackToken, channelId, message);
                break;

            case 'get_channels':
                result = await getSlackChannels(slackToken);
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
        console.error('Slack integration error:', error);

        const errorResponse = {
            error: {
                code: 'SLACK_INTEGRATION_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});

async function testSlackConnection(token: string) {
    try {
        const response = await fetch('https://slack.com/api/auth.test', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();

        if (!result.ok) {
            throw new Error(result.error || 'Authentication failed');
        }

        return { success: true, message: 'Connection successful', team: result.team };
    } catch (error) {
        return { success: false, message: error.message };
    }
}

async function sendSlackMessage(token: string, channelId: string, message: any) {
    try {
        const payload = {
            channel: channelId,
            ...message
        };

        const response = await fetch('https://slack.com/api/chat.postMessage', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (!result.ok) {
            throw new Error(result.error || 'Failed to send message');
        }

        return { success: true, messageId: result.ts, data: result };
    } catch (error) {
        throw new Error(`Failed to send Slack message: ${error.message}`);
    }
}

async function getSlackChannels(token: string) {
    try {
        const response = await fetch('https://slack.com/api/conversations.list', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();

        if (!result.ok) {
            throw new Error(result.error || 'Failed to get channels');
        }

        return { success: true, channels: result.channels };
    } catch (error) {
        throw new Error(`Failed to get channels: ${error.message}`);
    }
}
