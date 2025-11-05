import { useState, useEffect } from 'react'
import { X, Check, AlertCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'

interface IntegrationConfigModalProps {
  step: any
  onSave: (config: any) => void
  onClose: () => void
  userId: string
}

export function IntegrationConfigModal({ step, onSave, onClose, userId }: IntegrationConfigModalProps) {
  const [config, setConfig] = useState(step.config || {})
  const [integrations, setIntegrations] = useState<any[]>([])
  const [selectedIntegration, setSelectedIntegration] = useState('')
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadIntegrations()
  }, [])

  const loadIntegrations = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('integration-management', {
        body: {
          action: 'list',
          userId
        }
      })

      if (error) throw error

      // Filter by integration type
      const filtered = data.data.filter((int: any) => int.integration_type === step.type)
      setIntegrations(filtered)

      if (config.integration_config_id) {
        setSelectedIntegration(config.integration_config_id)
      }
    } catch (err) {
      console.error('Error loading integrations:', err)
    }
  }

  const testConnection = async () => {
    if (!selectedIntegration) return

    setTesting(true)
    setTestResult(null)

    try {
      const functionName = `integrate-${step.type === 'google_sheets' ? 'sheets' : step.type}`
      
      const { data, error } = await supabase.functions.invoke(functionName, {
        body: {
          action: 'test_connection',
          configId: selectedIntegration,
          userId
        }
      })

      if (error) throw error

      setTestResult(data.data)
    } catch (err: any) {
      setTestResult({ success: false, message: err.message })
    } finally {
      setTesting(false)
    }
  }

  const handleSave = () => {
    const updatedConfig = {
      ...config,
      integration_config_id: selectedIntegration,
      integration_type: step.type
    }
    onSave(updatedConfig)
    onClose()
  }

  const renderIntegrationFields = () => {
    switch (step.type) {
      case 'airtable':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Table Mapping
              </label>
              <input
                type="text"
                value={config.tableId || ''}
                onChange={(e) => setConfig({ ...config, tableId: e.target.value })}
                placeholder="Table ID or Name"
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Field Mapping (JSON)
              </label>
              <textarea
                value={JSON.stringify(config.fieldMapping || {}, null, 2)}
                onChange={(e) => {
                  try {
                    const mapping = JSON.parse(e.target.value)
                    setConfig({ ...config, fieldMapping: mapping })
                  } catch {}
                }}
                placeholder='{"workflow_field": "airtable_field"}'
                rows={4}
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none font-mono text-sm"
              />
            </div>
          </div>
        )

      case 'slack':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Message Template
              </label>
              <textarea
                value={config.messageTemplate || ''}
                onChange={(e) => setConfig({ ...config, messageTemplate: e.target.value })}
                placeholder="Use {workflow_output} to insert results"
                rows={4}
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="richFormatting"
                checked={config.richFormatting || false}
                onChange={(e) => setConfig({ ...config, richFormatting: e.target.checked })}
                className="w-4 h-4 text-purple-600 rounded"
              />
              <label htmlFor="richFormatting" className="text-sm text-gray-300">
                Use rich formatting (Slack blocks)
              </label>
            </div>
          </div>
        )

      case 'google_sheets':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Sheet Name
              </label>
              <input
                type="text"
                value={config.sheetName || 'Sheet1'}
                onChange={(e) => setConfig({ ...config, sheetName: e.target.value })}
                placeholder="Sheet1"
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="includeHeaders"
                checked={config.includeHeaders !== false}
                onChange={(e) => setConfig({ ...config, includeHeaders: e.target.checked })}
                className="w-4 h-4 text-purple-600 rounded"
              />
              <label htmlFor="includeHeaders" className="text-sm text-gray-300">
                Include column headers
              </label>
            </div>
          </div>
        )

      case 'email':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Subject Template
              </label>
              <input
                type="text"
                value={config.subjectTemplate || ''}
                onChange={(e) => setConfig({ ...config, subjectTemplate: e.target.value })}
                placeholder="Workflow Result - {workflow_name}"
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email Body Template
              </label>
              <textarea
                value={config.bodyTemplate || ''}
                onChange={(e) => setConfig({ ...config, bodyTemplate: e.target.value })}
                placeholder="Use {workflow_output} to insert results"
                rows={6}
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
          </div>
        )

      case 'webhook':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Payload Mapping (JSON)
              </label>
              <textarea
                value={JSON.stringify(config.payloadMapping || {}, null, 2)}
                onChange={(e) => {
                  try {
                    const mapping = JSON.parse(e.target.value)
                    setConfig({ ...config, payloadMapping: mapping })
                  } catch {}
                }}
                placeholder='{"custom_field": "workflow_field"}'
                rows={6}
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none font-mono text-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="retryOnFailure"
                checked={config.retryOnFailure !== false}
                onChange={(e) => setConfig({ ...config, retryOnFailure: e.target.checked })}
                className="w-4 h-4 text-purple-600 rounded"
              />
              <label htmlFor="retryOnFailure" className="text-sm text-gray-300">
                Retry on failure
              </label>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">Configure {step.name}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Select Integration
            </label>
            <select
              value={selectedIntegration}
              onChange={(e) => setSelectedIntegration(e.target.value)}
              className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
            >
              <option value="">-- Select an integration --</option>
              {integrations.map((integration) => (
                <option key={integration.id} value={integration.id}>
                  {integration.integration_name}
                </option>
              ))}
            </select>
            {integrations.length === 0 && (
              <p className="text-sm text-gray-400 mt-2">
                No integrations configured. Go to Settings to add one.
              </p>
            )}
          </div>

          {selectedIntegration && (
            <>
              <div>
                <button
                  onClick={testConnection}
                  disabled={testing}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition disabled:opacity-50"
                >
                  {testing ? 'Testing...' : 'Test Connection'}
                </button>
                {testResult && (
                  <div className={`mt-2 p-3 rounded-lg flex items-center gap-2 ${
                    testResult.success ? 'bg-green-600/20 text-green-400' : 'bg-red-600/20 text-red-400'
                  }`}>
                    {testResult.success ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <AlertCircle className="w-5 h-5" />
                    )}
                    <span className="text-sm">{testResult.message}</span>
                  </div>
                )}
              </div>

              {renderIntegrationFields()}
            </>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-700">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!selectedIntegration}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition disabled:opacity-50"
          >
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  )
}
