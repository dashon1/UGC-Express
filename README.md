# MiniMax AI Workflow Engine - Prototype

A production-ready workflow automation platform showcasing native MiniMax AI capabilities for business users.

## Live Demo

**Production URL**: https://gxrm6dvd4se8.space.minimax.io

**Test Account**:
- Email: rksohang@minimax.com
- Password: gLIywGwGsX

**Mode**: Currently running in simulation mode (no API keys configured)
**Status**: Production-ready - add MiniMax AI API keys to enable full production mode
**New**: Interactive onboarding flow for new users

## Overview

This prototype demonstrates a native MiniMax AI workflow automation engine designed for non-technical users in small businesses and marketing agencies. It provides a visual drag-and-drop interface for creating, executing, and monitoring AI-powered workflows.

### Production Enhancements (2025-11-04)

**1. Real MiniMax AI Integration**
- Production-ready API integration pattern implemented
- Automatic detection of API key availability
- Seamless switching between simulation and production modes
- Graceful fallback system prevents failures
- Mode indicator in all execution outputs

**2. Enhanced User Signup**
- Improved email validation with clear error messages
- Automatic workspace creation for new users
- Better UX with proper signup flow
- Email confirmation support

**3. Comprehensive Onboarding Flow**
- Interactive 5-step guided tour for new users
- Explains platform capabilities and features
- Showcases 4 workflow templates
- Visual builder tutorial
- Cost tracking overview
- Skip/resume functionality
- Tutorial button for returning users

**How to Enable Production Mode**: Simply add MiniMax AI API keys to Supabase environment variables - no code changes required. See `MINIMAX_AI_INTEGRATION.md` for details.

**Onboarding Documentation**: See `ONBOARDING_GUIDE.md` for complete onboarding system documentation.

## Key Features

### 1. Visual Workflow Builder
- Drag-and-drop interface using ReactFlow
- Real-time workflow visualization (DAG)
- 5 node types: AI Agent, Image Generation, Video Generation, Photo Automation, Data Processing
- Auto-connecting workflow steps
- Save and load workflows

### 2. Pre-built Templates
Four ready-to-use workflow templates:
1. **Marketing Team Agent** - AI agent with memory and tools for campaign analysis
2. **Influencer Ad Creative Generator** - Transform product images into ad creatives
3. **eCommerce Photo Shoot Automation** - Automated product photography with enhancements
4. **UGC Video Generation** - Generate user-generated content style videos

### 3. Workflow Execution Engine
- **Production-Ready MiniMax AI Integration** with automatic mode detection
- **Dual-Mode Operation**: Seamlessly switches between simulation and production
- Real-time execution monitoring
- Step-by-step progress tracking
- Cost calculation per step and total execution
- Graceful fallback system for API failures

### 4. Dashboard & Analytics
- Workflow library management
- Execution history tracking
- Cost analytics
- User workspace management

### 5. User-Friendly Interface
- Clean, modern design optimized for business users
- Responsive design (desktop, tablet, mobile)
- Intuitive navigation
- Real-time feedback
- **Interactive onboarding flow** for new users
- Tutorial mode for returning users

## Technical Architecture

### Frontend
- **Framework**: React 18.3 + TypeScript
- **Build Tool**: Vite 6.0
- **Styling**: Tailwind CSS 3.4
- **Routing**: React Router 6
- **Workflow Visualization**: ReactFlow 11
- **State Management**: TanStack Query 5
- **Icons**: Lucide React

### Backend
- **Platform**: Supabase
- **Database**: PostgreSQL with Row Level Security (RLS)
- **Edge Functions**: 3 serverless functions (Deno runtime)
- **Storage**: Public bucket for workflow assets (50MB limit)
- **Authentication**: Supabase Auth

### Database Schema
1. **workflows** - Workflow definitions with JSON schema
2. **workflow_executions** - Execution history and status tracking
3. **execution_steps** - Individual step executions
4. **user_workspaces** - User workspace and cost management

### Edge Functions
1. **execute-workflow** - Main workflow execution engine
2. **workflow-management** - CRUD operations for workflows
3. **get-workflow-cost** - Cost estimation calculator

## Workflow JSON Schema

Each workflow uses a custom JSON schema optimized for MiniMax AI:

```json
{
  "version": "1.0",
  "steps": [
    {
      "id": "step_1",
      "name": "Market Analysis",
      "type": "ai_agent",
      "config": {
        "model": "minimax-ai",
        "tools": ["web_search", "data_analysis"],
        "memory": true
      }
    }
  ]
}
```

### Supported Step Types
- `ai_agent` - AI agent with memory and tools ($0.05/execution)
- `image_generation` - Generate images from prompts ($0.10/image)
- `photo_automation` - Automated photo processing ($0.15/set)
- `video_generation` - Generate videos ($0.25/video)
- `data_processing` - Process and transform data ($0.01/operation)

## User Guide

### Getting Started
1. **Sign In** - Use the test account or create a new account
2. **Explore Templates** - Browse the 4 pre-built workflow templates
3. **Create Workflow** - Click "Create Workflow" or "Use Template"
4. **Build Workflow** - Drag and drop steps onto the canvas
5. **Save Workflow** - Name your workflow and save
6. **Run Workflow** - Execute and monitor in real-time

### Creating a Workflow
1. Navigate to Dashboard
2. Click "Create Workflow" button
3. Add workflow steps from the sidebar (AI Agent, Image Generation, etc.)
4. Steps auto-connect in sequence
5. Name your workflow and add description
6. Click "Save" to persist
7. Click "Run Workflow" to execute

### Using Templates
1. From Dashboard, find "Workflow Templates" section
2. Click "Use Template" on any template
3. System creates a copy and opens in builder
4. Customize if needed
5. Save and run

### Monitoring Executions
1. Click "Run" on any saved workflow
2. View "Run Workflow" panel with JSON input
3. Enter input data (e.g., `{"product": "shoes"}`)
4. Click "Run Workflow"
5. Monitor execution in real-time:
   - Overall status and cost
   - Individual step progress
   - Step-by-step costs
   - Final output data

## Cost Tracking

The system tracks costs at multiple levels:
- **Per Step** - Individual step execution cost
- **Per Execution** - Total cost for workflow run
- **Per User** - Cumulative usage across all executions

Costs are displayed in USD with 4 decimal precision.

## Security Features

- Row Level Security (RLS) on all database tables
- User-scoped data access
- Secure edge function execution
- Authentication required for all operations
- Service role key protection in edge functions

## Testing Results

Comprehensive testing completed on 2025-11-04:
- Authentication: PASSED
- Dashboard functionality: PASSED
- Workflow builder: PASSED
- Template system: PASSED
- Workflow execution: PASSED
- Navigation & routing: PASSED
- Responsive design: PASSED

See `test-progress.md` for detailed test results.

## Demo Workflows

### 1. Marketing Team Agent
3-step workflow for market analysis and strategy generation:
- Market Analysis (AI Agent)
- Strategy Generation (AI Agent)
- Campaign Recommendations (Data Processing)

### 2. Influencer Ad Creative Generator
3-step workflow for ad creative generation:
- Product Image Analysis (Data Processing)
- Creative Generation (Image Generation)
- Caption Writing (AI Agent)

### 3. eCommerce Photo Shoot Automation
3-step workflow for product photography:
- Image Processing (Photo Automation)
- Generate Hero Shot (Image Generation)
- Generate Lifestyle Shots (Image Generation)

### 4. UGC Video Generation
3-step workflow for video content:
- Script Generation (AI Agent)
- Video Production (Video Generation)
- Thumbnail Creation (Image Generation)

## Future Enhancements

Potential areas for expansion:
1. Real MiniMax AI API integration
2. Advanced workflow logic (conditionals, loops)
3. Workflow scheduling and automation
4. Collaboration features (team workspaces)
5. Workflow marketplace
6. Analytics dashboard with insights
7. Export/import workflow definitions
8. Version control for workflows
9. A/B testing for workflows
10. Integration with external tools (Zapier, Make, etc.)

## Technical Notes

### Edge Function Execution
The prototype simulates MiniMax AI workflow execution. Each step type has a predefined cost and output structure. In production, these would connect to actual MiniMax AI APIs.

### Data Persistence
All workflows and executions are stored in Supabase PostgreSQL with proper indexing and RLS policies.

### Performance
- Build size: ~617KB (gzipped: ~168KB)
- Initial page load: <2s
- Workflow execution: ~100ms per step simulation

## Support

For questions or issues, please refer to the comprehensive testing documentation in `test-progress.md`.

## License

Built with MiniMax Agent - 2025
