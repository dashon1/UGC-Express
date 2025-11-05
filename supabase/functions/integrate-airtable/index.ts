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
        const airtableApiKey = credentials.apiKey;
        const baseId = integrationConfig.baseId;

        let result;

        switch (action) {
            case 'test_connection':
                // Test connection to Airtable
                result = await testAirtableConnection(airtableApiKey, baseId);
                break;

            case 'send_data':
                // Send workflow data to Airtable
                const tableId = integrationConfig.tableId;
                const fieldMapping = integrationConfig.fieldMapping || {};
                result = await sendToAirtable(airtableApiKey, baseId, tableId, data, fieldMapping);
                break;

            case 'get_tables':
                // Get list of tables in base
                result = await getAirtableTables(airtableApiKey, baseId);
                break;

            case 'get_fields':
                // Get fields for a specific table
                const targetTable = integrationConfig.tableId;
                result = await getAirtableFields(airtableApiKey, baseId, targetTable);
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
        console.error('Airtable integration error:', error);

        const errorResponse = {
            error: {
                code: 'AIRTABLE_INTEGRATION_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});

async function testAirtableConnection(apiKey: string, baseId: string) {
    try {
        const response = await fetch(`https://api.airtable.com/v0/meta/bases/${baseId}/tables`, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`Airtable API error: ${response.status}`);
        }

        return { success: true, message: 'Connection successful' };
    } catch (error) {
        return { success: false, message: error.message };
    }
}

async function sendToAirtable(apiKey: string, baseId: string, tableId: string, data: any, fieldMapping: Record<string, string>) {
    try {
        // Map data fields according to field mapping
        const fields: Record<string, any> = {};
        for (const [sourceField, targetField] of Object.entries(fieldMapping)) {
            if (data[sourceField] !== undefined) {
                fields[targetField] = data[sourceField];
            }
        }

        const response = await fetch(`https://api.airtable.com/v0/${baseId}/${tableId}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ fields })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Airtable API error: ${response.status} - ${errorText}`);
        }

        const result = await response.json();
        return { success: true, recordId: result.id, data: result };
    } catch (error) {
        throw new Error(`Failed to send data to Airtable: ${error.message}`);
    }
}

async function getAirtableTables(apiKey: string, baseId: string) {
    try {
        const response = await fetch(`https://api.airtable.com/v0/meta/bases/${baseId}/tables`, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`Airtable API error: ${response.status}`);
        }

        const result = await response.json();
        return { success: true, tables: result.tables };
    } catch (error) {
        throw new Error(`Failed to get tables: ${error.message}`);
    }
}

async function getAirtableFields(apiKey: string, baseId: string, tableId: string) {
    try {
        const response = await fetch(`https://api.airtable.com/v0/meta/bases/${baseId}/tables`, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`Airtable API error: ${response.status}`);
        }

        const result = await response.json();
        const table = result.tables.find((t: any) => t.id === tableId || t.name === tableId);
        
        if (!table) {
            throw new Error('Table not found');
        }

        return { success: true, fields: table.fields };
    } catch (error) {
        throw new Error(`Failed to get fields: ${error.message}`);
    }
}
