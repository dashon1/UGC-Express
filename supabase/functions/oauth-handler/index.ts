Deno.serve(async (req) => {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
        'Access-Control-Max-Age': '86400',
        'Access-Control-Allow-Credentials': 'false'
    };

    if (req.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers: corsHeaders });
    }

    try {
        const url = new URL(req.url);
        const provider = url.searchParams.get('provider'); // 'google' or 'slack'
        const action = url.searchParams.get('action'); // 'authorize' or 'callback'
        const code = url.searchParams.get('code');
        const userId = url.searchParams.get('state'); // User ID passed in state parameter

        if (!provider || !action) {
            throw new Error('Missing provider or action parameter');
        }

        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Supabase configuration missing');
        }

        let result;

        switch (action) {
            case 'authorize':
                // Generate OAuth authorization URL
                result = generateAuthUrl(provider, userId);
                
                // Redirect to OAuth provider
                return new Response(null, {
                    status: 302,
                    headers: {
                        ...corsHeaders,
                        'Location': result.authUrl
                    }
                });

            case 'callback':
                // Handle OAuth callback
                if (!code || !userId) {
                    throw new Error('Missing authorization code or user ID');
                }

                result = await handleOAuthCallback(provider, code, userId, supabaseUrl, serviceRoleKey);
                
                // Redirect back to app with success/error
                const redirectUrl = `${supabaseUrl.replace('.supabase.co', '.space.minimax.io')}/integrations?oauth=${result.success ? 'success' : 'error'}`;
                
                return new Response(null, {
                    status: 302,
                    headers: {
                        ...corsHeaders,
                        'Location': redirectUrl
                    }
                });

            default:
                throw new Error(`Unknown action: ${action}`);
        }

    } catch (error) {
        console.error('OAuth handler error:', error);

        const errorResponse = {
            error: {
                code: 'OAUTH_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});

function generateAuthUrl(provider: string, userId: string) {
    const baseUrl = Deno.env.get('SUPABASE_URL');
    const redirectUri = `${baseUrl}/functions/v1/oauth-handler?action=callback&provider=${provider}`;

    switch (provider) {
        case 'google':
            const googleClientId = Deno.env.get('GOOGLE_CLIENT_ID');
            if (!googleClientId) {
                throw new Error('Google OAuth not configured');
            }

            const googleScopes = [
                'https://www.googleapis.com/auth/spreadsheets',
                'https://www.googleapis.com/auth/drive.file'
            ].join(' ');

            const googleAuthUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
            googleAuthUrl.searchParams.set('client_id', googleClientId);
            googleAuthUrl.searchParams.set('redirect_uri', redirectUri);
            googleAuthUrl.searchParams.set('response_type', 'code');
            googleAuthUrl.searchParams.set('scope', googleScopes);
            googleAuthUrl.searchParams.set('access_type', 'offline');
            googleAuthUrl.searchParams.set('prompt', 'consent');
            googleAuthUrl.searchParams.set('state', userId);

            return { authUrl: googleAuthUrl.toString() };

        case 'slack':
            const slackClientId = Deno.env.get('SLACK_CLIENT_ID');
            if (!slackClientId) {
                throw new Error('Slack OAuth not configured');
            }

            const slackScopes = [
                'chat:write',
                'channels:read',
                'groups:read'
            ].join(',');

            const slackAuthUrl = new URL('https://slack.com/oauth/v2/authorize');
            slackAuthUrl.searchParams.set('client_id', slackClientId);
            slackAuthUrl.searchParams.set('redirect_uri', redirectUri);
            slackAuthUrl.searchParams.set('scope', slackScopes);
            slackAuthUrl.searchParams.set('state', userId);

            return { authUrl: slackAuthUrl.toString() };

        default:
            throw new Error(`Unsupported provider: ${provider}`);
    }
}

async function handleOAuthCallback(
    provider: string, 
    code: string, 
    userId: string, 
    supabaseUrl: string, 
    serviceRoleKey: string
) {
    try {
        const baseUrl = Deno.env.get('SUPABASE_URL');
        const redirectUri = `${baseUrl}/functions/v1/oauth-handler?action=callback&provider=${provider}`;

        let tokenData;

        switch (provider) {
            case 'google':
                tokenData = await exchangeGoogleCode(code, redirectUri);
                break;

            case 'slack':
                tokenData = await exchangeSlackCode(code, redirectUri);
                break;

            default:
                throw new Error(`Unsupported provider: ${provider}`);
        }

        // Store tokens in integration_configs
        const integrationName = `${provider.charAt(0).toUpperCase() + provider.slice(1)} OAuth`;
        
        await fetch(`${supabaseUrl}/rest/v1/integration_configs`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify({
                user_id: userId,
                integration_type: provider === 'google' ? 'google_sheets' : 'slack',
                integration_name: integrationName,
                credentials: {
                    accessToken: tokenData.access_token,
                    refreshToken: tokenData.refresh_token,
                    expiresAt: tokenData.expires_in ? new Date(Date.now() + tokenData.expires_in * 1000).toISOString() : null
                },
                config: provider === 'slack' ? { channelId: tokenData.team?.id } : {},
                status: 'active'
            })
        });

        return { success: true, provider };

    } catch (error) {
        console.error(`OAuth callback error for ${provider}:`, error);
        return { success: false, provider, error: error.message };
    }
}

async function exchangeGoogleCode(code: string, redirectUri: string) {
    const googleClientId = Deno.env.get('GOOGLE_CLIENT_ID');
    const googleClientSecret = Deno.env.get('GOOGLE_CLIENT_SECRET');

    if (!googleClientId || !googleClientSecret) {
        throw new Error('Google OAuth credentials not configured');
    }

    const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
            code,
            client_id: googleClientId,
            client_secret: googleClientSecret,
            redirect_uri: redirectUri,
            grant_type: 'authorization_code'
        })
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Google token exchange failed: ${errorText}`);
    }

    return await response.json();
}

async function exchangeSlackCode(code: string, redirectUri: string) {
    const slackClientId = Deno.env.get('SLACK_CLIENT_ID');
    const slackClientSecret = Deno.env.get('SLACK_CLIENT_SECRET');

    if (!slackClientId || !slackClientSecret) {
        throw new Error('Slack OAuth credentials not configured');
    }

    const response = await fetch('https://slack.com/api/oauth.v2.access', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
            code,
            client_id: slackClientId,
            client_secret: slackClientSecret,
            redirect_uri: redirectUri
        })
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Slack token exchange failed: ${errorText}`);
    }

    const data = await response.json();

    if (!data.ok) {
        throw new Error(`Slack OAuth error: ${data.error}`);
    }

    return {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        team: data.team,
        expires_in: null // Slack tokens don't expire
    };
}
