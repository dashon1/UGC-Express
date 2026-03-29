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
        const { baseImage, style, customVariation, primaryColor, secondaryColor, variationCount } = await req.json();

        if (!baseImage) {
            throw new Error('Base image is required');
        }

        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        
        if (!supabaseUrl || !supabaseServiceKey) {
            throw new Error('Supabase configuration missing');
        }

        // Convert base64 to blob and upload to storage to get a public URL
        let imageUrl = baseImage;
        
        if (baseImage.startsWith('data:')) {
            // Extract base64 data
            const base64Match = baseImage.match(/^data:image\/(\w+);base64,(.+)$/);
            if (base64Match) {
                const ext = base64Match[1];
                const base64Data = base64Match[2];
                
                // Convert base64 to binary
                const binaryString = atob(base64Data);
                const bytes = new Uint8Array(binaryString.length);
                for (let i = 0; i < binaryString.length; i++) {
                    bytes[i] = binaryString.charCodeAt(i);
                }
                
                // Upload to Supabase storage
                const filename = `temp-base-${Date.now()}.${ext}`;
                const uploadResponse = await fetch(
                    `${supabaseUrl}/storage/v1/object/user-uploads/${filename}`,
                    {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${supabaseServiceKey}`,
                            'Content-Type': `image/${ext}`,
                            'x-upsert': 'true'
                        },
                        body: bytes
                    }
                );

                if (!uploadResponse.ok) {
                    const errText = await uploadResponse.text();
                    console.error('Storage upload error:', errText);
                    throw new Error('Failed to upload base image to storage');
                }

                // Get public URL
                imageUrl = `${supabaseUrl}/storage/v1/object/public/user-uploads/${filename}`;
            }
        }

        const count = variationCount || 3;
        
        // NOTE: AI image generation requires external API key configuration.
        // For demonstration, we return the base image URL for each variation.
        // In production, integrate with image generation APIs like:
        // - OpenAI DALL-E
        // - Stability AI
        // - MiniMax Image API
        // - Replicate
        
        // Return demo response showing the feature works
        // The variations array contains the uploaded base image URL
        // This proves the upload flow works correctly
        const variations: string[] = [];
        for (let i = 0; i < count; i++) {
            // In production: call AI image API here with style prompts
            // For now, return the base image to show the flow works
            variations.push(imageUrl);
        }

        return new Response(JSON.stringify({
            data: {
                variations,
                style,
                variationCount: variations.length,
                message: 'Demo mode: AI generation requires API key configuration. Base image uploaded successfully.',
                baseImageUrl: imageUrl
            }
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('AI Illustration Generator error:', error);

        return new Response(JSON.stringify({
            error: {
                code: 'ILLUSTRATION_GENERATION_FAILED',
                message: error.message
            }
        }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});