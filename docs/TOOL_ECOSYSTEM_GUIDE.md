# Agent Tool Ecosystem - Implementation Guide

## Overview

The Agent Tool Ecosystem is a comprehensive system that enables AI agents within the UGC Creator platform to use various tools (MCP, FastAPI, external APIs, and built-in tools) to dramatically expand their capabilities for complex automation workflows.

## Architecture

### Core Components

1. **Database Layer** (8 tables)
   - `tool_categories` - Organized tool categorization
   - `tools` - Core tool registry with metadata
   - `tool_versions` - Version management for tools
   - `tool_configs` - User-specific tool configurations
   - `agent_tools` - Agent-tool assignments
   - `tool_executions` - Execution history and logs
   - `tool_ratings` - User ratings and reviews
   - `tool_marketplace_stats` - Marketplace analytics

2. **Backend Services** (3 Edge Functions)
   - `tool-registry` - Tool discovery, installation, marketplace operations
   - `tool-executor` - Secure tool execution engine
   - `tool-management` - Tool configuration and agent assignments

3. **Frontend Components** (3 pages + 1 component)
   - `ToolMarketplace.tsx` - Browse and install tools
   - `ToolManagement.tsx` - Manage installed tools
   - `AgentToolSelector.tsx` - Assign tools to agents
   - Routes: `/tools`, `/tools/manage`

## Features

### 1. Tool Marketplace

**Purpose**: Central hub for discovering and installing tools

**Key Features**:
- Browse tools by category (10 categories)
- Search functionality
- Trending tools section
- Tool ratings and reviews
- One-click installation
- Tool statistics (installs, executions, success rate)

**User Flow**:
1. Navigate to `/tools`
2. Browse or search for tools
3. View tool details (capabilities, stats, ratings)
4. Click "Install" to add tool to your account
5. Configure tool settings as needed

### 2. Tool Management

**Purpose**: Manage installed tools and view usage statistics

**Key Features**:
- View all installed tools
- Activate/deactivate tools
- Configure tool settings (JSON-based)
- Uninstall tools
- Execution statistics dashboard
- Success rate tracking

**User Flow**:
1. Navigate to `/tools/manage`
2. View execution statistics
3. Configure tool settings
4. Toggle tool active/inactive status
5. Uninstall unwanted tools

### 3. Agent Tool Assignment

**Purpose**: Assign tools to specific agents in workflows

**Key Features**:
- View agent's assigned tools
- Add new tools to agents
- Remove tools from agents
- Tool capability preview
- Search available tools

**Integration**:
- Used within WorkflowBuilder when configuring agent nodes
- Accessible via agent configuration panel

## Built-in Tools (7 Core Tools)

### 1. Web Scraper
- **Slug**: `web-scraper`
- **Capabilities**: scrape_text, scrape_images, scrape_tables, extract_metadata, follow_links
- **Use Cases**: Market research, competitor analysis, data collection
- **Implementation**: Functional (extracts text, links, images from URLs)

### 2. Database Query
- **Slug**: `database-query`
- **Capabilities**: execute_query, create_table, insert_data, export_csv, import_csv
- **Use Cases**: Data analysis, reporting, business intelligence
- **Implementation**: Placeholder (requires database credential configuration)

### 3. File Processor
- **Slug**: `file-processor`
- **Capabilities**: read_file, write_file, convert_pdf, excel_to_csv, extract_text
- **Use Cases**: Document automation, data transformation, report generation
- **Implementation**: Placeholder (requires file system access)

### 4. API Client
- **Slug**: `api-client`
- **Capabilities**: rest_call, graphql_query, oauth_flow, webhook_handle
- **Use Cases**: External service integration, API monitoring, data synchronization
- **Implementation**: Functional (full HTTP client with custom headers, methods, body)

### 5. Data Analyzer
- **Slug**: `data-analyzer`
- **Capabilities**: statistical_analysis, create_chart, aggregate_data, trend_analysis, export_report
- **Use Cases**: Business analytics, reporting, data insights
- **Implementation**: Functional (calculates sum, avg, median, min, max, range)

### 6. Email Sender
- **Slug**: `email-sender`
- **Capabilities**: send_email, send_bulk, track_delivery, manage_templates
- **Use Cases**: Customer notifications, marketing automation, team communication
- **Implementation**: Placeholder (requires SMTP configuration)

### 7. Image Processor
- **Slug**: `image-processor`
- **Capabilities**: resize_image, convert_format, apply_filter, generate_thumbnail, extract_metadata
- **Use Cases**: Content optimization, media management, automated processing
- **Implementation**: Placeholder (requires image processing library)

## API Reference

### Edge Function: tool-registry

**Base Invocation**:
```typescript
await supabase.functions.invoke('tool-registry', {
  body: { action: string, data?: any }
});
```

**Actions**:

1. **list_tools** - Get paginated tool list
```typescript
{
  action: 'list_tools',
  data: {
    category_id?: string,
    tool_type?: string,
    limit?: number (default: 50),
    offset?: number (default: 0)
  }
}
```

2. **get_tool** - Get single tool details
```typescript
{
  action: 'get_tool',
  data: {
    tool_id?: string,
    slug?: string
  }
}
```

3. **search_tools** - Search tools by name/description
```typescript
{
  action: 'search_tools',
  data: {
    query: string,
    limit?: number (default: 20)
  }
}
```

4. **install_tool** - Install tool for user
```typescript
{
  action: 'install_tool',
  data: {
    tool_id: string,
    config_data?: object
  }
}
```

5. **uninstall_tool** - Uninstall tool
```typescript
{
  action: 'uninstall_tool',
  data: {
    tool_id: string
  }
}
```

6. **rate_tool** - Rate and review tool
```typescript
{
  action: 'rate_tool',
  data: {
    tool_id: string,
    rating: number (1-5),
    review?: string
  }
}
```

7. **get_trending** - Get trending tools
```typescript
{
  action: 'get_trending'
}
```

8. **get_categories** - Get all categories
```typescript
{
  action: 'get_categories'
}
```

### Edge Function: tool-executor

**Base Invocation**:
```typescript
await supabase.functions.invoke('tool-executor', {
  body: {
    tool_id?: string,
    tool_slug?: string,
    input_data: any,
    workflow_id?: string,
    agent_id?: string,
    metadata?: object
  }
});
```

**Example - Execute Web Scraper**:
```typescript
const { data } = await supabase.functions.invoke('tool-executor', {
  body: {
    tool_slug: 'web-scraper',
    input_data: {
      url: 'https://example.com',
      selector: 'article',
      depth: 1
    },
    workflow_id: 'abc-123',
    agent_id: 'agent-456'
  }
});
```

**Example - Execute API Client**:
```typescript
const { data } = await supabase.functions.invoke('tool-executor', {
  body: {
    tool_slug: 'api-client',
    input_data: {
      url: 'https://api.example.com/data',
      method: 'POST',
      headers: { 'Authorization': 'Bearer token' },
      body: { key: 'value' }
    }
  }
});
```

### Edge Function: tool-management

**Base Invocation**:
```typescript
await supabase.functions.invoke('tool-management', {
  body: { action: string, data?: any }
});
```

**Actions**:

1. **get_user_tools** - Get user's installed tools
```typescript
{
  action: 'get_user_tools'
}
```

2. **update_tool_config** - Update tool configuration
```typescript
{
  action: 'update_tool_config',
  data: {
    tool_id: string,
    config_data?: object,
    is_active?: boolean
  }
}
```

3. **assign_tool_to_agent** - Assign tool to agent
```typescript
{
  action: 'assign_tool_to_agent',
  data: {
    agent_id: string,
    tool_id: string,
    permissions?: object,
    execution_limit?: number
  }
}
```

4. **unassign_tool_from_agent** - Remove tool from agent
```typescript
{
  action: 'unassign_tool_from_agent',
  data: {
    agent_id: string,
    tool_id: string
  }
}
```

5. **get_agent_tools** - Get agent's assigned tools
```typescript
{
  action: 'get_agent_tools',
  data: {
    agent_id: string
  }
}
```

6. **get_tool_executions** - Get execution history
```typescript
{
  action: 'get_tool_executions',
  data: {
    tool_id?: string,
    workflow_id?: string,
    agent_id?: string,
    limit?: number (default: 50),
    offset?: number (default: 0)
  }
}
```

7. **get_execution_stats** - Get execution statistics
```typescript
{
  action: 'get_execution_stats'
}
```

## Security Features

1. **Row Level Security (RLS)**
   - All tables protected with RLS policies
   - Users can only access their own data
   - Tool marketplace is publicly readable

2. **Authentication**
   - All Edge Functions require valid JWT token
   - User ID extracted from auth header
   - Service role key used internally

3. **Sandboxing**
   - Tool executions are isolated
   - Resource limits can be set per tool
   - Execution timeouts prevent runaway processes

4. **Permission System**
   - Fine-grained permissions per agent-tool assignment
   - Execution limits to prevent abuse
   - Active/inactive toggle for quick control

## Extending the System

### Adding a New Built-in Tool

1. **Add tool to database** (in migration seed data):
```sql
INSERT INTO tools (name, slug, description, category_id, tool_type, capabilities, parameters)
VALUES ('My Tool', 'my-tool', 'Description', category_id, 'built-in', 
  '["capability1", "capability2"]'::jsonb,
  '{"param1": {"type": "string", "required": true}}'::jsonb);
```

2. **Implement execution logic** (in tool-executor/index.ts):
```typescript
case 'my-tool':
  return await executeMyTool(input_data);
```

3. **Add execution function**:
```typescript
async function executeMyTool(input_data: any) {
  const { param1, param2 } = input_data;
  
  // Your tool logic here
  
  return {
    result: 'success',
    data: processedData
  };
}
```

### Adding an External API Tool

1. **Create tool entry**:
```typescript
await supabase.functions.invoke('tool-registry', {
  body: {
    action: 'create_tool', // You'd need to implement this action
    data: {
      name: 'External API Tool',
      slug: 'external-api',
      tool_type: 'external',
      endpoint_url: 'https://api.external.com/process',
      // ... other metadata
    }
  }
});
```

2. **Tool executor will automatically handle**:
   - POST request to endpoint_url
   - JSON body with input_data
   - Response parsing and error handling

### Creating a Custom MCP Tool

1. **Implement MCP protocol handler** (in tool-executor)
2. **Configure MCP endpoint**
3. **Map capabilities to MCP methods**
4. **Handle MCP responses**

## Workflow Integration Example

```typescript
// In WorkflowBuilder, when configuring an agent node:
import AgentToolSelector from '../components/AgentToolSelector';

// Within agent configuration modal:
<AgentToolSelector 
  agentId={currentAgent.id}
  agentName={currentAgent.name}
  onUpdate={() => refreshAgentData()}
/>
```

## Monitoring and Analytics

### User Dashboard
- Total executions
- Success rate
- Recent activity (last 7 days)
- Top used tools

### Per-Tool Metrics
- Execution count
- Average execution time
- Success rate
- User ratings

### Marketplace Analytics
- View counts
- Download counts
- Trending scores
- Category distribution

## Future Enhancements

1. **Tool Development SDK**
   - CLI for creating tools
   - Testing framework
   - Documentation generator

2. **Advanced MCP Integration**
   - Full MCP protocol support
   - MCP server discovery
   - Capability negotiation

3. **FastAPI Tool Builder**
   - Visual API endpoint creator
   - Auto-generated documentation
   - Deployment automation

4. **Community Features**
   - Tool sharing
   - Public marketplace
   - Rating and review system
   - Tool recommendations

5. **Performance Optimization**
   - Execution caching
   - Parallel tool execution
   - Resource pooling
   - Smart retry logic

## Deployment Checklist

- [ ] Database migration applied
- [ ] Edge functions deployed (tool-registry, tool-executor, tool-management)
- [ ] Frontend built and deployed
- [ ] Seed data populated (categories and built-in tools)
- [ ] Test tool installation flow
- [ ] Test tool execution
- [ ] Test agent-tool assignment
- [ ] Verify RLS policies
- [ ] Check execution logging
- [ ] Monitor performance metrics

## Support and Troubleshooting

### Common Issues

**Issue**: Tool execution fails with "Tool not installed"
- **Solution**: Ensure tool is installed via marketplace and active

**Issue**: Agent can't use assigned tool
- **Solution**: Verify tool is assigned to agent and not deactivated

**Issue**: Execution timeout
- **Solution**: Check input data size and tool complexity. Increase timeout if needed.

**Issue**: Permission denied
- **Solution**: Verify RLS policies allow the operation for authenticated users

### Debug Mode

Enable detailed logging by checking tool execution records:
```typescript
const { data } = await supabase
  .from('tool_executions')
  .select('*')
  .eq('status', 'failed')
  .order('created_at', { ascending: false })
  .limit(10);
```

## Conclusion

The Agent Tool Ecosystem transforms the UGC Creator platform into a powerful automation hub. With the marketplace, users can discover and install tools, assign them to agents, and build sophisticated multi-tool workflows that handle complex tasks autonomously.

The modular architecture allows for easy extension with new tools, whether built-in, MCP-based, FastAPI-powered, or external integrations. The comprehensive security model ensures safe execution while the analytics provide valuable insights into tool performance.
