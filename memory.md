# Project Memory

## Key Project Details
- **Project Type**: Cross-platform workflow automation app with embedded AI agents
- **Target Users**: Small businesses and marketing agencies
- **Architecture Decision**: Native MiniMax AI implementation (NOT n8n-based)
- **Platform**: Web (Next.js/React) + Mobile (React Native)
- **Backend**: TypeScript, PostgreSQL, Redis, S3/R2, Stripe
- **AI Engine**: MiniMax AI as primary automation engine

## Critical Changes Made
- 2025-11-04: User clarified to build everything natively on MiniMax AI instead of using n8n
- Updated workflow engine plan to use native MiniMax AI capabilities
- Removed n8n integration dependencies
- Enhanced MiniMax AI integration as core platform feature

## Workflow Types to Support
1. Marketing Team Agent (AI agent with memory and tools)
2. Influencer Ad Creative Generation (product image → ad creative)
3. eCommerce Photo Shoot Automation (fashion/product photography)
4. UGC Video Generation (product → user-generated content videos)

## Technical Stack Confirmed
- Frontend: Next.js/React (web), React Native (mobile)
- Backend: TypeScript Node.js, PostgreSQL, Redis
- Storage: S3/R2 for files
- AI: MiniMax AI as primary engine
- Billing: Stripe subscriptions
- Security: KMS for credential management