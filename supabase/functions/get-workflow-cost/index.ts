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
        const { workflowSchema } = await req.json();

        if (!workflowSchema) {
            throw new Error('Workflow schema is required');
        }

        // Calculate estimated cost based on workflow steps
        const steps = workflowSchema.steps || [];
        let totalEstimatedCost = 0;

        const costBreakdown = steps.map((step: any) => {
            let stepCost = 0;

            switch (step.type) {
                case 'ai_agent':
                    stepCost = 0.05;
                    break;
                case 'image_generation':
                    stepCost = 0.10;
                    break;
                case 'photo_automation':
                    stepCost = 0.15;
                    break;
                case 'video_generation':
                    stepCost = 0.25;
                    break;
                case 'data_processing':
                    stepCost = 0.01;
                    break;
                default:
                    stepCost = 0.02;
            }

            totalEstimatedCost += stepCost;

            return {
                step_name: step.name,
                step_type: step.type,
                estimated_cost: stepCost
            };
        });

        return new Response(JSON.stringify({
            data: {
                total_estimated_cost: totalEstimatedCost,
                cost_breakdown: costBreakdown,
                currency: 'USD'
            }
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Cost estimation error:', error);

        const errorResponse = {
            error: {
                code: 'COST_ESTIMATION_FAILED',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});
