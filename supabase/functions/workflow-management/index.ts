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
        const { action, workflow, workflowId, userId } = await req.json();

        if (!action || !userId) {
            throw new Error('Action and User ID are required');
        }

        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Supabase configuration missing');
        }

        let result;

        switch (action) {
            case 'create':
                if (!workflow) {
                    throw new Error('Workflow data is required for create action');
                }

                const createResponse = await fetch(`${supabaseUrl}/rest/v1/workflows`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json',
                        'Prefer': 'return=representation'
                    },
                    body: JSON.stringify({
                        user_id: userId,
                        name: workflow.name,
                        description: workflow.description,
                        workflow_schema: workflow.workflow_schema,
                        is_template: workflow.is_template || false
                    })
                });

                if (!createResponse.ok) {
                    const errorText = await createResponse.text();
                    throw new Error(`Failed to create workflow: ${errorText}`);
                }

                result = await createResponse.json();
                break;

            case 'update':
                if (!workflowId || !workflow) {
                    throw new Error('Workflow ID and data are required for update action');
                }

                const updateResponse = await fetch(`${supabaseUrl}/rest/v1/workflows?id=eq.${workflowId}`, {
                    method: 'PATCH',
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json',
                        'Prefer': 'return=representation'
                    },
                    body: JSON.stringify({
                        name: workflow.name,
                        description: workflow.description,
                        workflow_schema: workflow.workflow_schema,
                        updated_at: new Date().toISOString()
                    })
                });

                if (!updateResponse.ok) {
                    const errorText = await updateResponse.text();
                    throw new Error(`Failed to update workflow: ${errorText}`);
                }

                result = await updateResponse.json();
                break;

            case 'delete':
                if (!workflowId) {
                    throw new Error('Workflow ID is required for delete action');
                }

                const deleteResponse = await fetch(`${supabaseUrl}/rest/v1/workflows?id=eq.${workflowId}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json'
                    }
                });

                if (!deleteResponse.ok) {
                    const errorText = await deleteResponse.text();
                    throw new Error(`Failed to delete workflow: ${errorText}`);
                }

                result = { success: true, deleted: workflowId };
                break;

            case 'list':
                const listResponse = await fetch(`${supabaseUrl}/rest/v1/workflows?user_id=eq.${userId}&order=created_at.desc`, {
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json'
                    }
                });

                if (!listResponse.ok) {
                    const errorText = await listResponse.text();
                    throw new Error(`Failed to list workflows: ${errorText}`);
                }

                result = await listResponse.json();
                break;

            case 'get':
                if (!workflowId) {
                    throw new Error('Workflow ID is required for get action');
                }

                const getResponse = await fetch(`${supabaseUrl}/rest/v1/workflows?id=eq.${workflowId}`, {
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json'
                    }
                });

                if (!getResponse.ok) {
                    const errorText = await getResponse.text();
                    throw new Error(`Failed to get workflow: ${errorText}`);
                }

                const workflows = await getResponse.json();
                result = workflows[0] || null;
                break;

            default:
                throw new Error(`Unknown action: ${action}`);
        }

        return new Response(JSON.stringify({ data: result }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Workflow management error:', error);

        const errorResponse = {
            error: {
                code: 'WORKFLOW_MANAGEMENT_FAILED',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});
