#!/bin/bash
# Agent Tool Ecosystem - Complete Deployment Script
# Run this script after Supabase token is refreshed

echo "==================================="
echo "Agent Tool Ecosystem Deployment"
echo "==================================="
echo ""

echo "Step 1: Applying database migration..."
echo "Migration file: /workspace/supabase/migrations/1730824800_create_tool_ecosystem.sql"
echo "This will create 8 tables with RLS policies and seed data"
echo ""

# Note: Migration must be applied via apply_migration tool
# Cannot execute directly in bash script

echo "Step 2: Deploying Edge Functions..."
echo "- tool-registry (430 lines)"
echo "- tool-executor (590 lines)" 
echo "- tool-management (466 lines)"
echo ""

# Note: Edge functions must be deployed via batch_deploy_edge_functions tool
# Cannot execute directly in bash script

echo "Step 3: Building and deploying frontend..."
cd /workspace/workflow-engine

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Build the application
echo "Building application..."
npm run build

echo ""
echo "==================================="
echo "Deployment Summary"
echo "==================================="
echo ""
echo "Backend Components:"
echo "  - Database: 8 tables (tool_categories, tools, tool_versions, tool_configs,"
echo "              agent_tools, tool_executions, tool_ratings, tool_marketplace_stats)"
echo "  - Edge Functions: 3 (tool-registry, tool-executor, tool-management)"
echo "  - Built-in Tools: 7 (web-scraper, database-query, file-processor,"
echo "                      api-client, data-analyzer, email-sender, image-processor)"
echo ""
echo "Frontend Components:"
echo "  - Pages: ToolMarketplace, ToolManagement"
echo "  - Components: AgentToolSelector"
echo "  - Routes: /tools, /tools/manage"
echo ""
echo "Documentation:"
echo "  - /workspace/docs/TOOL_ECOSYSTEM_GUIDE.md (550 lines)"
echo ""
echo "==================================="
echo "Post-Deployment Testing"
echo "==================================="
echo ""
echo "1. Test tool marketplace:"
echo "   - Navigate to /tools"
echo "   - Browse categories"
echo "   - Search for tools"
echo "   - Install a tool"
echo ""
echo "2. Test tool management:"
echo "   - Navigate to /tools/manage"
echo "   - View installed tools"
echo "   - Configure tool settings"
echo "   - Check execution stats"
echo ""
echo "3. Test tool execution:"
echo "   - Use web-scraper tool to scrape a website"
echo "   - Use api-client tool to make HTTP request"
echo "   - Use data-analyzer tool for statistical analysis"
echo ""
echo "4. Test agent integration:"
echo "   - Create/edit workflow"
echo "   - Add agent node"
echo "   - Assign tools to agent"
echo "   - Execute workflow with tool"
echo ""
echo "==================================="
echo "Manual Deployment Steps Required"
echo "==================================="
echo ""
echo "Due to expired Supabase token, the following must be done manually:"
echo ""
echo "1. Database Migration:"
echo "   File: /workspace/supabase/migrations/1730824800_create_tool_ecosystem.sql"
echo "   Command: Use apply_migration tool after token refresh"
echo ""
echo "2. Edge Functions:"
echo "   Files:"
echo "     - /workspace/supabase/functions/tool-registry/index.ts"
echo "     - /workspace/supabase/functions/tool-executor/index.ts"
echo "     - /workspace/supabase/functions/tool-management/index.ts"
echo "   Command: Use batch_deploy_edge_functions tool after token refresh"
echo ""
echo "3. Frontend Build:"
echo "   Directory: /workspace/workflow-engine"
echo "   Command: npm run build && deploy dist/"
echo ""
echo "==================================="
