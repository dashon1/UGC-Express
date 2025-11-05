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
        const { action, assetData, assetId } = await req.json();

        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Supabase configuration missing');
        }

        // Get user from auth header
        const authHeader = req.headers.get('authorization');
        if (!authHeader) {
            throw new Error('No authorization header');
        }

        const token = authHeader.replace('Bearer ', '');

        // Verify token and get user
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
        const userId = userData.id;

        let result;

        switch (action) {
            case 'list':
                // List user's assets
                const listResponse = await fetch(
                    `${supabaseUrl}/rest/v1/generated_assets?user_id=eq.${userId}&order=created_at.desc`,
                    {
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey,
                            'Content-Type': 'application/json'
                        }
                    }
                );

                if (!listResponse.ok) {
                    const errorText = await listResponse.text();
                    throw new Error(`Failed to list assets: ${errorText}`);
                }

                result = await listResponse.json();
                break;

            case 'save':
                // Save new generated asset
                if (!assetData) {
                    throw new Error('Asset data required');
                }

                const saveResponse = await fetch(`${supabaseUrl}/rest/v1/generated_assets`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json',
                        'Prefer': 'return=representation'
                    },
                    body: JSON.stringify({
                        ...assetData,
                        user_id: userId
                    })
                });

                if (!saveResponse.ok) {
                    const errorText = await saveResponse.text();
                    throw new Error(`Failed to save asset: ${errorText}`);
                }

                result = await saveResponse.json();
                break;

            case 'delete':
                // Delete asset
                if (!assetId) {
                    throw new Error('Asset ID required');
                }

                // Get asset details first
                const getResponse = await fetch(
                    `${supabaseUrl}/rest/v1/generated_assets?id=eq.${assetId}&user_id=eq.${userId}`,
                    {
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey,
                            'Content-Type': 'application/json'
                        }
                    }
                );

                const assets = await getResponse.json();
                if (!assets || assets.length === 0) {
                    throw new Error('Asset not found or unauthorized');
                }

                const asset = assets[0];

                // Delete from storage if exists
                if (asset.storage_path) {
                    await fetch(`${supabaseUrl}/storage/v1/object/generated-assets/${asset.storage_path}`, {
                        method: 'DELETE',
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`
                        }
                    });
                }

                // Delete from database
                const deleteResponse = await fetch(
                    `${supabaseUrl}/rest/v1/generated_assets?id=eq.${assetId}`,
                    {
                        method: 'DELETE',
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey,
                            'Content-Type': 'application/json'
                        }
                    }
                );

                if (!deleteResponse.ok) {
                    const errorText = await deleteResponse.text();
                    throw new Error(`Failed to delete asset: ${errorText}`);
                }

                result = { success: true };
                break;

            default:
                throw new Error('Invalid action');
        }

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Asset manager error:', error);

        const errorResponse = {
            error: {
                code: 'ASSET_MANAGER_FAILED',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});
