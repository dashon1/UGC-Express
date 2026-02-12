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

        const minimaxApiKey = Deno.env.get('MINIMAX_API_KEY');
        if (!minimaxApiKey) {
            throw new Error('MiniMax API key not configured');
        }

        // Build style-specific prompts for image-to-image transformation
        const stylePrompts: Record<string, string> = {
            'Corporate Professional': 'Transform this image into a clean, professional corporate style with polished business aesthetics, sharp edges, professional lighting, and a sleek modern corporate look',
            'Playful & Fun': 'Transform this image into a playful, fun, and energetic style with vibrant colors, whimsical elements, cartoon-like cheerfulness, and a joyful atmosphere',
            'Tech Modern': 'Transform this image into a modern tech style with futuristic digital aesthetics, sleek gradients, neon accents, and a cutting-edge technology feel',
            'Vintage Classic': 'Transform this image into a vintage classic style with retro aesthetics, warm sepia tones, nostalgic film grain texture, and timeless elegance',
            'Minimal Clean': 'Transform this image into a minimalist clean style with simple forms, ample white space, subtle shadows, and a refined elegant simplicity',
            'Creative Art': 'Transform this image into an artistic creative style with bold artistic expression, unique visual elements, creative textures, and an avant-garde aesthetic',
            'Friendly Approachable': 'Transform this image into a friendly approachable style with warm welcoming colors, soft rounded edges, gentle lighting, and an inviting atmosphere',
            'Premium Luxury': 'Transform this image into a premium luxury style with high-end sophisticated aesthetics, rich deep colors, elegant gold accents, and an opulent refined look'
        };

        const baseStylePrompt = stylePrompts[style] || stylePrompts['Corporate Professional'];
        
        // Add color preferences to prompt
        let colorContext = '';
        if (primaryColor || secondaryColor) {
            colorContext = `. Use ${primaryColor || '#3B82F6'} as the dominant color and ${secondaryColor || '#8B5CF6'} as an accent color`;
        }

        // Add custom variation if provided
        let customContext = '';
        if (customVariation && customVariation.trim()) {
            customContext = `. Additional style requirements: ${customVariation}`;
        }

        const count = variationCount || 3;
        const variations: string[] = [];

        // Generate variations using image-to-image with MiniMax API
        for (let i = 0; i < count; i++) {
            // Create variation-specific prompts
            const variationSuffixes = [
                ' with emphasis on composition and layout',
                ' with focus on color harmony and contrast',
                ' with attention to texture and detail'
            ];
            
            const fullPrompt = `${baseStylePrompt}${colorContext}${customContext}${variationSuffixes[i % 3]}. Maintain the original subject and content while applying the style transformation.`;

            // Call MiniMax image-to-image API
            const response = await fetch('https://api.minimax.chat/v1/image_generation', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${minimaxApiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'image-01',
                    prompt: fullPrompt,
                    subject_reference: [{ type: 'image_url', image_url: baseImage }],
                    aspect_ratio: '1:1',
                    response_format: 'url',
                    n: 1
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error(`MiniMax API error for variation ${i + 1}:`, errorText);
                throw new Error(`Image generation failed: ${errorText}`);
            }

            const result = await response.json();
            
            if (result.data && result.data.length > 0 && result.data[0].url) {
                variations.push(result.data[0].url);
            } else {
                console.error('Unexpected response structure:', JSON.stringify(result));
                throw new Error('Invalid response from image generation API');
            }
        }

        return new Response(JSON.stringify({
            data: {
                variations,
                style,
                variationCount: variations.length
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
