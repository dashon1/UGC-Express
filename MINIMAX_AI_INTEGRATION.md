# MiniMax AI API Integration Guide

## Required API Credentials

To enable real MiniMax AI workflow execution, the following API credentials are needed:

### 1. MiniMax AI API Key
- **Purpose**: Authenticate with MiniMax AI services
- **Used for**: AI Agent execution, text generation, analysis
- **Environment variable**: `MINIMAX_AI_API_KEY`

### 2. MiniMax Image Generation API Key (if different)
- **Purpose**: Image generation services
- **Used for**: Creating images from text prompts
- **Environment variable**: `MINIMAX_IMAGE_API_KEY`

### 3. MiniMax Video Generation API Key (if different)
- **Purpose**: Video generation services
- **Used for**: Creating videos from prompts
- **Environment variable**: `MINIMAX_VIDEO_API_KEY`

## API Endpoints

Please provide the following endpoint information:

1. **AI Agent/Text API**: 
   - Endpoint: `https://api.minimax.com/v1/ai/chat` (example)
   - Method: POST
   - Request format: JSON

2. **Image Generation API**:
   - Endpoint: `https://api.minimax.com/v1/image/generate` (example)
   - Method: POST
   - Request format: JSON

3. **Video Generation API**:
   - Endpoint: `https://api.minimax.com/v1/video/generate` (example)
   - Method: POST
   - Request format: JSON

## Request/Response Formats

### AI Agent Request
```json
{
  "model": "minimax-ai",
  "messages": [{"role": "user", "content": "..."}],
  "tools": ["web_search", "data_analysis"],
  "memory": true
}
```

### Image Generation Request
```json
{
  "prompt": "...",
  "style": "modern",
  "dimensions": {"width": 1080, "height": 1080}
}
```

### Video Generation Request
```json
{
  "prompt": "...",
  "duration": 30,
  "format": "mp4",
  "resolution": "1080p"
}
```

## Next Steps

Once API credentials are provided:
1. Store in Supabase secrets
2. Update edge functions to use real API calls
3. Test with actual MiniMax AI services
4. Update cost calculations based on real pricing
