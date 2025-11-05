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
        const accessToken = credentials.accessToken;
        const spreadsheetId = integrationConfig.spreadsheetId;
        const sheetName = integrationConfig.sheetName || 'Sheet1';

        let result;

        switch (action) {
            case 'test_connection':
                result = await testGoogleSheetsConnection(accessToken, spreadsheetId);
                break;

            case 'send_data':
                result = await appendToGoogleSheets(accessToken, spreadsheetId, sheetName, data);
                break;

            case 'create_sheet':
                result = await createGoogleSheet(accessToken, integrationConfig.title || 'Workflow Data');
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
        console.error('Google Sheets integration error:', error);

        const errorResponse = {
            error: {
                code: 'SHEETS_INTEGRATION_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});

async function testGoogleSheetsConnection(accessToken: string, spreadsheetId: string) {
    try {
        const response = await fetch(
            `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`,
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        if (!response.ok) {
            throw new Error(`Google Sheets API error: ${response.status}`);
        }

        const result = await response.json();
        return { success: true, message: 'Connection successful', title: result.properties.title };
    } catch (error) {
        return { success: false, message: error.message };
    }
}

async function appendToGoogleSheets(accessToken: string, spreadsheetId: string, sheetName: string, data: any) {
    try {
        // Convert data object to array of values
        let values: any[][] = [];
        
        if (Array.isArray(data)) {
            // Data is already an array
            values = data.map(item => {
                if (Array.isArray(item)) return item;
                if (typeof item === 'object') return Object.values(item);
                return [item];
            });
        } else if (typeof data === 'object') {
            // Single object - convert to row
            values = [Object.values(data)];
        } else {
            values = [[data]];
        }

        const response = await fetch(
            `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${sheetName}!A1:append?valueInputOption=USER_ENTERED`,
            {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ values })
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Google Sheets API error: ${response.status} - ${errorText}`);
        }

        const result = await response.json();
        return { success: true, updatedRange: result.updates.updatedRange, data: result };
    } catch (error) {
        throw new Error(`Failed to append data to Google Sheets: ${error.message}`);
    }
}

async function createGoogleSheet(accessToken: string, title: string) {
    try {
        const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                properties: { title }
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Google Sheets API error: ${response.status} - ${errorText}`);
        }

        const result = await response.json();
        return { success: true, spreadsheetId: result.spreadsheetId, url: result.spreadsheetUrl };
    } catch (error) {
        throw new Error(`Failed to create Google Sheet: ${error.message}`);
    }
}
