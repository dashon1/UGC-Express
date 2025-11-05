# Deployment Guide - Enterprise Integration & CRM Enhancement

## Prerequisites
- Supabase project access
- Current deployment: https://jwwnpe0f2s36.space.minimax.io
- Supabase credentials available

---

## Phase 1: Database Migration (Required First)

### Step 1: Refresh Supabase Token
The current Supabase access token has expired. Request a token refresh from the coordinator.

### Step 2: Apply Database Migration
Once token is refreshed, run the following migration:

```bash
# This will create all 7 new tables with RLS policies
apply_migration --name "add_integration_and_crm_tables" --file /workspace/supabase/migrations/integration_tables.sql
```

Tables to be created:
1. integration_configs
2. user_profiles
3. approval_workflows
4. human_reviews
5. workflow_versions
6. audit_trails
7. integration_executions

### Step 3: Verify Database Setup
Check that all tables are created and RLS policies are active:
```sql
SELECT tablename FROM pg_tables WHERE schemaname = 'public';
```

---

## Phase 2: Edge Function Deployment

### Deploy All Integration Functions
Deploy the 6 new edge functions:

```bash
batch_deploy_edge_functions([
  {
    "slug": "integrate-airtable",
    "file_path": "/workspace/supabase/functions/integrate-airtable/index.ts",
    "type": "normal",
    "description": "Airtable integration handler"
  },
  {
    "slug": "integrate-slack",
    "file_path": "/workspace/supabase/functions/integrate-slack/index.ts",
    "type": "normal",
    "description": "Slack integration handler"
  },
  {
    "slug": "integrate-sheets",
    "file_path": "/workspace/supabase/functions/integrate-sheets/index.ts",
    "type": "normal",
    "description": "Google Sheets integration handler"
  }
])
```

Second batch:
```bash
batch_deploy_edge_functions([
  {
    "slug": "integrate-email",
    "file_path": "/workspace/supabase/functions/integrate-email/index.ts",
    "type": "normal",
    "description": "Email integration handler"
  },
  {
    "slug": "integrate-webhook",
    "file_path": "/workspace/supabase/functions/integrate-webhook/index.ts",
    "type": "normal",
    "description": "Webhook integration handler"
  },
  {
    "slug": "integration-management",
    "file_path": "/workspace/supabase/functions/integration-management/index.ts",
    "type": "normal",
    "description": "Integration CRUD management"
  }
])
```

### Redeploy Modified Edge Function
The execute-workflow function has been updated to support integrations:

```bash
batch_deploy_edge_functions([
  {
    "slug": "execute-workflow",
    "file_path": "/workspace/supabase/functions/execute-workflow/index.ts",
    "type": "normal",
    "description": "Workflow execution engine with integration support"
  }
])
```

---

## Phase 3: Environment Variables

### Required API Keys
Add to Supabase secrets:

```bash
# For Email Integration (SendGrid)
SENDGRID_API_KEY=<your-sendgrid-api-key>

# Optional: For future OAuth enhancements
GOOGLE_CLIENT_ID=<your-google-client-id>
GOOGLE_CLIENT_SECRET=<your-google-client-secret>
SLACK_CLIENT_ID=<your-slack-client-id>
SLACK_CLIENT_SECRET=<your-slack-client-secret>
```

Note: SendGrid API key is required for email integrations. Others are optional for now.

---

## Phase 4: Frontend Build & Deployment

### Step 1: Install Dependencies (if needed)
```bash
cd /workspace/workflow-engine
pnpm install
```

### Step 2: Build Frontend
```bash
cd /workspace/workflow-engine
pnpm build
```

### Step 3: Deploy to Production
```bash
deploy --project_name "MiniMax AI Workflow Platform" --dist_dir "/workspace/workflow-engine/dist" --project_type "WebApps"
```

---

## Phase 5: Testing

### 1. Database Testing
- Verify all tables exist
- Check RLS policies are working
- Test insert/select operations

### 2. Edge Function Testing
Test each integration function:

```bash
# Test Airtable
test_edge_function(
  function_url="<supabase-url>/functions/v1/integrate-airtable",
  test_data={"action": "test_connection", "configId": "test", "userId": "test"}
)

# Repeat for other functions
```

### 3. Frontend Testing
1. Navigate to deployed URL
2. Log in with test account
3. Go to Integrations page
4. Add a test integration
5. Test connection
6. Create workflow with integration node
7. Configure integration in workflow
8. Execute workflow
9. Verify integration execution

### 4. Integration Testing Scenarios

#### Airtable
- Add Airtable integration
- Test connection
- Add to workflow
- Configure field mapping
- Execute and verify data in Airtable

#### Slack
- Add Slack integration
- Test connection
- Add to workflow
- Configure message template
- Execute and verify message in Slack

#### Google Sheets
- Add Google Sheets integration
- Test connection
- Add to workflow
- Configure sheet name
- Execute and verify data in sheet

#### Email
- Add Email integration
- Test connection (requires SendGrid API key)
- Add to workflow
- Configure email template
- Execute and verify email received

#### Webhook
- Add Webhook integration
- Test connection
- Add to workflow
- Configure payload mapping
- Execute and verify webhook called

---

## Phase 6: User Documentation

### Create User Guide
Document for end users:
1. How to add integrations
2. How to use integrations in workflows
3. Troubleshooting common issues
4. API key procurement guides

### Admin Documentation
Document for administrators:
1. Integration monitoring
2. Security best practices
3. Troubleshooting failed integrations
4. Rate limiting recommendations

---

## Rollback Plan

If issues arise during deployment:

### Database Rollback
```sql
-- Drop all new tables if needed
DROP TABLE IF EXISTS integration_executions;
DROP TABLE IF EXISTS audit_trails;
DROP TABLE IF EXISTS workflow_versions;
DROP TABLE IF EXISTS human_reviews;
DROP TABLE IF EXISTS approval_workflows;
DROP TABLE IF EXISTS user_profiles;
DROP TABLE IF EXISTS integration_configs;
```

### Edge Function Rollback
- Redeploy previous version of execute-workflow
- Disable integration function endpoints

### Frontend Rollback
- Redeploy previous build from backup
- Route /integrations to 404 or redirect

---

## Post-Deployment Monitoring

### Monitor These Metrics
1. Integration execution success rate
2. API call latency to external services
3. Error rates per integration type
4. User adoption of integration features
5. Database growth rate

### Health Checks
- Daily connection tests for all integrations
- Edge function performance monitoring
- Database query performance
- Storage usage

---

## Common Issues & Solutions

### Issue: Integration connection fails
**Solution**: 
- Verify API credentials are correct
- Check network connectivity
- Verify external service status
- Check error logs in integration_executions table

### Issue: Edge function timeout
**Solution**:
- Check external API response time
- Implement retry logic
- Consider async processing for large data

### Issue: RLS policy blocking access
**Solution**:
- Verify user authentication
- Check RLS policy conditions
- Use service role for edge functions

### Issue: Missing environment variables
**Solution**:
- Verify all required secrets are set
- Restart edge functions after adding secrets
- Check secret names match code references

---

## Support Resources

### Documentation
- Airtable API: https://airtable.com/developers/web/api/introduction
- Slack API: https://api.slack.com/
- Google Sheets API: https://developers.google.com/sheets/api
- SendGrid API: https://docs.sendgrid.com/

### Internal Resources
- Implementation Summary: /workspace/INTEGRATION_IMPLEMENTATION_SUMMARY.md
- Edge Function Code: /workspace/supabase/functions/
- Frontend Components: /workspace/workflow-engine/src/

---

## Deployment Checklist

- [ ] Supabase token refreshed
- [ ] Database migration applied successfully
- [ ] All 7 tables created
- [ ] RLS policies active
- [ ] 6 integration edge functions deployed
- [ ] execute-workflow function updated
- [ ] Environment variables set (SENDGRID_API_KEY)
- [ ] Frontend built successfully
- [ ] Frontend deployed to production
- [ ] Integrations page accessible
- [ ] Can add new integrations
- [ ] Can test connections
- [ ] Can use integrations in workflows
- [ ] Integration nodes visible in builder
- [ ] Workflow execution with integrations works
- [ ] All 5 integration types tested
- [ ] Error handling verified
- [ ] Audit trails logging correctly
- [ ] Documentation updated
- [ ] Team notified of new features

---

## Estimated Timeline

- Phase 1 (Database): 5-10 minutes
- Phase 2 (Edge Functions): 10-15 minutes
- Phase 3 (Environment): 2-3 minutes
- Phase 4 (Frontend): 5-10 minutes
- Phase 5 (Testing): 15-20 minutes

**Total Estimated Time**: 40-60 minutes

---

## Success Criteria

Deployment is successful when:
1. All database tables exist with proper RLS
2. All edge functions deployed and responding
3. Frontend accessible and functional
4. Can create and test all integration types
5. Can execute workflows with integrations
6. No console errors in browser
7. No errors in edge function logs
8. Integration executions logged in database

---

## Next Steps After Deployment

1. Create tutorial video for integration setup
2. Add integration templates for common use cases
3. Monitor usage and gather feedback
4. Plan OAuth implementation for Phase 2
5. Consider additional integration types based on demand
6. Implement advanced CRM features
7. Add workflow versioning UI
8. Build approval workflow interface

---

## Contact & Support

For deployment issues:
- Check logs in Supabase dashboard
- Review browser console for frontend errors
- Check integration_executions table for integration errors
- Review audit_trails for security issues

---

**End of Deployment Guide**
