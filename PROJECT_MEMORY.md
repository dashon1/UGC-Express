# UGC Express - Project Memory

## Project Identity
**Name:** UGC Express  
**Tagline:** "Express Your Creativity, Automate Your Success"  
**Project ID:** qomenpnbsmauhnedkydg  
**Deployed URL:** https://hxb5c4voq07d.space.minimax.io  

## Platform Overview
UGC Express is an AI-powered workflow automation platform designed for content creators, marketing agencies, and small businesses. The platform enables users to create, automate, and scale UGC (User Generated Content) production through an intuitive visual workflow builder.

## Key Features

### Phase 1: Core Platform
- Visual workflow builder with drag-and-drop interface
- AI agent integration for content generation
- Image and video generation capabilities
- Photo automation tools
- Data processing workflows

### Phase 2: Enhanced Features
- Workflow execution monitoring
- Result gallery for content management
- Light/dark theme support
- User account management
- Admin dashboard and CRM

### Phase 3: Integrations & Tools
- **External Integrations:**
  - Airtable for database operations
  - Slack for messaging and notifications
  - Google Sheets for spreadsheet workflows
  - Email for automated communications
  - Webhook for external service connections

- **Agent Tool Ecosystem:**
  - Web Scraper (extract content from websites)
  - Database Query (SQL operations)
  - File Processor (document conversion and processing)
  - API Client (REST API calls and integrations)
  - Data Analyzer (statistical analysis and visualization)
  - Email Sender (template-based email campaigns)
  - Image Processor (image editing and optimization)

### Phase 4: Human-in-the-Loop
- Approval workflows for content review
- Human review system with feedback
- Version control for workflow iterations
- Audit trail for all user actions
- User profile management with preferences

## Technical Architecture

### Frontend
- **Framework:** React 18 with TypeScript
- **Styling:** Tailwind CSS with custom components
- **State Management:** Zustand
- **Routing:** React Router v6
- **UI Components:** Radix UI primitives
- **Build Tool:** Vite
- **Deployment:** MiniMax hosting platform

### Backend
- **Database:** Supabase PostgreSQL
- **Authentication:** Supabase Auth
- **File Storage:** Supabase Storage
- **Edge Functions:** 7 integration services + 3 tool management services
- **Real-time:** Supabase real-time subscriptions

### AI Integration
- **Primary AI:** MiniMax AI API
- **Image Generation:** MiniMax Image API
- **Video Generation:** MiniMax Video API
- **Workflow Execution:** AI-powered content processing

## Database Schema

### Core Tables
- `workflows` - User workflows and templates
- `workflow_executions` - Execution history and results
- `workflow_assets` - Generated content storage
- `users` - User account information

### Integration Tables
- `integration_configs` - External service configurations
- `integration_executions` - Integration usage tracking
- `user_profiles` - Extended user information and preferences

### Tool Ecosystem Tables
- `tools` - Available agent tools marketplace
- `tool_categories` - Tool organization
- `tool_configs` - User-specific tool configurations
- `agent_tools` - Tools assigned to AI agents
- `tool_executions` - Tool usage history and statistics
- `tool_ratings` - Community feedback system
- `tool_marketplace_stats` - Performance metrics

### Human-in-the-Loop Tables
- `approval_workflows` - Content approval processes
- `human_reviews` - Review feedback and changes
- `workflow_versions` - Version control system
- `audit_trails` - Activity logging

## Edge Functions

### Integration Services
- `integrate-airtable` - Airtable API operations
- `integrate-slack` - Slack messaging integration
- `integrate-sheets` - Google Sheets integration
- `integrate-email` - Email service integration
- `integrate-webhook` - Webhook connection handling
- `integration-management` - CRUD operations for integrations
- `oauth-handler` - OAuth authentication flows

### Tool Management Services
- `tool-registry` - Tool marketplace and discovery
- `tool-executor` - Secure tool execution engine
- `tool-management` - User tool configurations

### Core Platform Services
- `workflow-management` - Workflow CRUD operations
- `execute-workflow` - Workflow execution engine
- `asset-manager` - Generated content management
- `admin-analytics` - Platform analytics and reporting

## Development Timeline

### November 4, 2025 - Reference Point Established
- Core platform functionality verified
- Application accessible at deployment URL
- Test account: yhnkkerk@minimax.com / M9uDQcgWCx

### November 5, 2025 - Major Enhancements
- Integration system deployment (database + 6 edge functions)
- Tool ecosystem implementation (8 tables + 3 edge functions)
- Human-in-the-loop features activation
- Frontend deployed to enhanced URL

### November 7, 2025 - Brand Rebrand
- Renamed from "UGC Creator" to "UGC Express"
- New tagline: "Express Your Creativity, Automate Your Success"
- Updated all interface elements and documentation
- Enhanced brand positioning for speed and efficiency

## Current Status
**Production Ready:** ✅ Fully deployed and operational  
**Integration System:** ✅ All 6 external integrations active  
**Tool Ecosystem:** ✅ 7 built-in tools with marketplace  
**Human-in-Loop:** ✅ Approval workflows and review system  
**Brand Identity:** ✅ UGC Express with professional positioning  

## User Documentation
- **Beginner Guide:** `/docs/beginner_guide_ugc_express.md` - Complete walkthrough with coffee shop example
- **Quick Reference:** `/docs/quick_start_reference.md` - 5-minute setup guide
- **Brand Guidelines:** `/docs/rebrand_ugc_express.md` - Complete branding documentation

## Access Information
- **Current URL:** https://z6d22m0p0m1t.space.minimax.io (Latest with updated branding)
- **Legacy URL:** https://hxb5c4voq07d.space.minimax.io
- **Supabase Project:** qomenpnbsmauhnedkydg
- **Test Account:** yhnkkerk@minimax.com
- **Environment:** Production

## Next Development Phase
Focus areas for future enhancement:
1. Advanced AI model integrations
2. Enterprise-grade security features
3. Advanced analytics dashboard
4. Mobile application development
5. White-label solutions for agencies
