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
        const { action, userId, configId, config } = await req.json();

        if (!action || !userId) {
            throw new Error('Missing required parameters');
        }

        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Supabase configuration missing');
        }

        let result;

        switch (action) {
            case 'list':
                // List all integrations for user
                const listResponse = await fetch(
                    `${supabaseUrl}/rest/v1/integration_configs?user_id=eq.${userId}`,
                    {
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey,
                            'Content-Type': 'application/json'
                        }
                    }
                );

                if (!listResponse.ok) {
                    throw new Error('Failed to fetch integrations');
                }

                result = await listResponse.json();
                break;

            case 'get':
                if (!configId) throw new Error('Config ID required');

                const getResponse = await fetch(
                    `${supabaseUrl}/rest/v1/integration_configs?id=eq.${configId}&user_id=eq.${userId}`,
                    {
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey,
                            'Content-Type': 'application/json'
                        }
                    }
                );

                if (!getResponse.ok) {
                    throw new Error('Failed to fetch integration');
                }

                const configs = await getResponse.json();
                result = configs[0] || null;
                break;

            case 'create':
                if (!config) throw new Error('Config data required');

                const createResponse = await fetch(
                    `${supabaseUrl}/rest/v1/integration_configs`,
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
                            ...config
                        })
                    }
                );

                if (!createResponse.ok) {
                    const errorText = await createResponse.text();
                    throw new Error(`Failed to create integration: ${errorText}`);
                }

                result = await createResponse.json();
                
                // Log audit trail
                await logAudit(supabaseUrl, serviceRoleKey, {
                    user_id: userId,
                    action_type: 'integration_created',
                    resource_type: 'integration',
                    resource_id: result[0].id,
                    action_details: { integration_type: config.integration_type }
                });
                
                break;

            case 'update':
                if (!configId || !config) throw new Error('Config ID and data required');

                const updateResponse = await fetch(
                    `${supabaseUrl}/rest/v1/integration_configs?id=eq.${configId}&user_id=eq.${userId}`,
                    {
                        method: 'PATCH',
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey,
                            'Content-Type': 'application/json',
                            'Prefer': 'return=representation'
                        },
                        body: JSON.stringify({
                            ...config,
                            updated_at: new Date().toISOString()
                        })
                    }
                );

                if (!updateResponse.ok) {
                    throw new Error('Failed to update integration');
                }

                result = await updateResponse.json();
                
                // Log audit trail
                await logAudit(supabaseUrl, serviceRoleKey, {
                    user_id: userId,
                    action_type: 'integration_updated',
                    resource_type: 'integration',
                    resource_id: configId,
                    action_details: config
                });
                
                break;

            case 'delete':
                if (!configId) throw new Error('Config ID required');

                const deleteResponse = await fetch(
                    `${supabaseUrl}/rest/v1/integration_configs?id=eq.${configId}&user_id=eq.${userId}`,
                    {
                        method: 'DELETE',
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey
                        }
                    }
                );

                if (!deleteResponse.ok) {
                    throw new Error('Failed to delete integration');
                }

                result = { success: true };
                
                // Log audit trail
                await logAudit(supabaseUrl, serviceRoleKey, {
                    user_id: userId,
                    action_type: 'integration_deleted',
                    resource_type: 'integration',
                    resource_id: configId,
                    action_details: {}
                });
                
                break;

            default:
                throw new Error(`Unknown action: ${action}`);
        }

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Integration management error:', error);

        const errorResponse = {
            error: {
                code: 'INTEGRATION_MANAGEMENT_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});

async function logAudit(supabaseUrl: string, serviceRoleKey: string, auditData: any) {
    try {
        await fetch(`${supabaseUrl}/rest/v1/audit_trails`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(auditData)
        });
    } catch (error) {
        console.error('Failed to log audit:', error);
    }
}
