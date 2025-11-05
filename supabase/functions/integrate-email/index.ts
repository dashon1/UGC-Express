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
        const { action, configId, emailData, userId } = await req.json();

        if (!action || !configId || !userId) {
            throw new Error('Missing required parameters');
        }

        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const sendgridApiKey = Deno.env.get('SENDGRID_API_KEY');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Supabase configuration missing');
        }

        if (!sendgridApiKey) {
            throw new Error('SendGrid API key not configured');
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

        const { config: integrationConfig } = config;
        const fromEmail = integrationConfig.fromEmail;
        const toEmail = integrationConfig.toEmail;
        const template = integrationConfig.template || 'default';

        let result;

        switch (action) {
            case 'test_connection':
                result = await testEmailConnection(sendgridApiKey);
                break;

            case 'send_email':
                result = await sendEmail(sendgridApiKey, fromEmail, toEmail, emailData, template);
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
        console.error('Email integration error:', error);

        const errorResponse = {
            error: {
                code: 'EMAIL_INTEGRATION_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});

async function testEmailConnection(apiKey: string) {
    try {
        // Test by verifying API key
        const response = await fetch('https://api.sendgrid.com/v3/user/profile', {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`SendGrid API error: ${response.status}`);
        }

        return { success: true, message: 'Connection successful' };
    } catch (error) {
        return { success: false, message: error.message };
    }
}

async function sendEmail(apiKey: string, fromEmail: string, toEmail: string, emailData: any, template: string) {
    try {
        const { subject, body, html, attachments } = emailData;

        const emailPayload: any = {
            personalizations: [
                {
                    to: Array.isArray(toEmail) ? toEmail.map((email: string) => ({ email })) : [{ email: toEmail }]
                }
            ],
            from: { email: fromEmail },
            subject: subject || 'Workflow Result',
            content: [
                {
                    type: html ? 'text/html' : 'text/plain',
                    value: html || body || 'Workflow completed successfully.'
                }
            ]
        };

        // Add attachments if provided
        if (attachments && Array.isArray(attachments)) {
            emailPayload.attachments = attachments.map((att: any) => ({
                content: att.content, // Base64 encoded
                filename: att.filename,
                type: att.type || 'application/octet-stream',
                disposition: att.disposition || 'attachment'
            }));
        }

        const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(emailPayload)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`SendGrid API error: ${response.status} - ${errorText}`);
        }

        return { success: true, message: 'Email sent successfully' };
    } catch (error) {
        throw new Error(`Failed to send email: ${error.message}`);
    }
}
