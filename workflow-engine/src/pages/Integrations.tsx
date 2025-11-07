import { useState, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { Link } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, Check, X, AlertCircle, Database, MessageSquare, FileSpreadsheet, Mail, Webhook } from 'lucide-react'
import { supabase } from '../lib/supabase'

interface IntegrationsProps {
  user: User
}

const integrationTypes = [
  { type: 'airtable', label: 'Airtable', icon: Database, color: 'bg-yellow-600' },
  { type: 'slack', label: 'Slack', icon: MessageSquare, color: 'bg-red-600' },
  { type: 'google_sheets', label: 'Google Sheets', icon: FileSpreadsheet, color: 'bg-emerald-600' },
  { type: 'email', label: 'Email', icon: Mail, color: 'bg-cyan-600' },
  { type: 'webhook', label: 'Webhook', icon: Webhook, color: 'bg-indigo-600' },
]

export default function Integrations({ user }: IntegrationsProps) {
  const [integrations, setIntegrations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedType, setSelectedType] = useState('')
  const [formData, setFormData] = useState<any>({})
  const [saving, setSaving] = useState(false)
  const [testingId, setTestingId] = useState<string | null>(null)
  const [testResults, setTestResults] = useState<Record<string, any>>({})

  useEffect(() => {
    loadIntegrations()
  }, [])

  const loadIntegrations = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase.functions.invoke('integration-management', {
        body: {
          action: 'list',
          userId: user.id
        }
      })

      if (error) throw error
      setIntegrations(data.data || [])
    } catch (err) {
      console.error('Error loading integrations:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAddIntegration = async () => {
    setSaving(true)
    try {
      const { data, error } = await supabase.functions.invoke('integration-management', {
        body: {
          action: 'create',
          userId: user.id,
          config: formData
        }
      })

      if (error) throw error

      setShowAddModal(false)
      setFormData({})
      setSelectedType('')
      loadIntegrations()
    } catch (err) {
      console.error('Error adding integration:', err)
      alert('Failed to add integration')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteIntegration = async (configId: string) => {
    if (!confirm('Are you sure you want to delete this integration?')) return

    try {
      const { error } = await supabase.functions.invoke('integration-management', {
        body: {
          action: 'delete',
          userId: user.id,
          configId
        }
      })

      if (error) throw error
      loadIntegrations()
    } catch (err) {
      console.error('Error deleting integration:', err)
      alert('Failed to delete integration')
    }
  }

  const testConnection = async (integration: any) => {
    setTestingId(integration.id)
    setTestResults(prev => ({ ...prev, [integration.id]: null }))

    try {
      const functionName = `integrate-${integration.integration_type === 'google_sheets' ? 'sheets' : integration.integration_type}`
      
      const { data, error } = await supabase.functions.invoke(functionName, {
        body: {
          action: 'test_connection',
          configId: integration.id,
          userId: user.id
        }
      })

      if (error) throw error

      setTestResults(prev => ({ ...prev, [integration.id]: data.data }))
    } catch (err: any) {
      setTestResults(prev => ({ 
        ...prev, 
        [integration.id]: { success: false, message: err.message } 
      }))
    } finally {
      setTestingId(null)
    }
  }

  const renderFormFields = () => {
    console.log('renderFormFields called with selectedType:', selectedType)
    console.log('formData:', formData)
    
    switch (selectedType) {
      case 'airtable':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Integration Name
              </label>
              <input
                type="text"
                value={formData.integration_name || ''}
                onChange={(e) => setFormData({ ...formData, integration_name: e.target.value })}
                placeholder="My Airtable Integration"
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                API Key
              </label>
              <input
                type="password"
                value={formData.credentials?.apiKey || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  credentials: { ...formData.credentials, apiKey: e.target.value } 
                })}
                placeholder="pat..."
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Base ID
              </label>
              <input
                type="text"
                value={formData.config?.baseId || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  config: { ...formData.config, baseId: e.target.value } 
                })}
                placeholder="app..."
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
          </>
        )

      case 'slack':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Integration Name
              </label>
              <input
                type="text"
                value={formData.integration_name || ''}
                onChange={(e) => setFormData({ ...formData, integration_name: e.target.value })}
                placeholder="My Slack Integration"
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
            
            {/* OAuth Option */}
            <div className="bg-gray-700 border border-gray-600 rounded-lg p-4">
              <p className="text-sm text-gray-300 mb-3">Use OAuth for secure authentication (Recommended)</p>
              <button
                onClick={() => {
                  const authUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/oauth-handler?provider=slack&action=authorize&state=${user.id}`
                  window.location.href = authUrl
                }}
                className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
              >
                Connect with Slack OAuth
              </button>
              <p className="text-xs text-gray-400 mt-2">Or enter credentials manually below:</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Bot Token (Manual)
              </label>
              <input
                type="password"
                value={formData.credentials?.token || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  credentials: { ...formData.credentials, token: e.target.value } 
                })}
                placeholder="xoxb-..."
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Channel ID
              </label>
              <input
                type="text"
                value={formData.config?.channelId || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  config: { ...formData.config, channelId: e.target.value } 
                })}
                placeholder="C..."
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
          </>
        )

      case 'google_sheets':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Integration Name
              </label>
              <input
                type="text"
                value={formData.integration_name || ''}
                onChange={(e) => setFormData({ ...formData, integration_name: e.target.value })}
                placeholder="My Google Sheets Integration"
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
            
            {/* OAuth Option */}
            <div className="bg-gray-700 border border-gray-600 rounded-lg p-4">
              <p className="text-sm text-gray-300 mb-3">Use OAuth for secure authentication (Recommended)</p>
              <button
                onClick={() => {
                  const authUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/oauth-handler?provider=google&action=authorize&state=${user.id}`
                  window.location.href = authUrl
                }}
                className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
              >
                Connect with Google OAuth
              </button>
              <p className="text-xs text-gray-400 mt-2">Or enter credentials manually below:</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Access Token (Manual)
              </label>
              <input
                type="password"
                value={formData.credentials?.accessToken || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  credentials: { ...formData.credentials, accessToken: e.target.value } 
                })}
                placeholder="ya29..."
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Spreadsheet ID
              </label>
              <input
                type="text"
                value={formData.config?.spreadsheetId || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  config: { ...formData.config, spreadsheetId: e.target.value } 
                })}
                placeholder="1ABC..."
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
          </>
        )

      case 'email':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Integration Name
              </label>
              <input
                type="text"
                value={formData.integration_name || ''}
                onChange={(e) => setFormData({ ...formData, integration_name: e.target.value })}
                placeholder="My Email Integration"
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                From Email
              </label>
              <input
                type="email"
                value={formData.config?.fromEmail || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  config: { ...formData.config, fromEmail: e.target.value } 
                })}
                placeholder="workflows@company.com"
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                To Email
              </label>
              <input
                type="email"
                value={formData.config?.toEmail || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  config: { ...formData.config, toEmail: e.target.value } 
                })}
                placeholder="recipient@company.com"
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
          </>
        )

      case 'webhook':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Integration Name
              </label>
              <input
                type="text"
                value={formData.integration_name || ''}
                onChange={(e) => setFormData({ ...formData, integration_name: e.target.value })}
                placeholder="My Webhook Integration"
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Webhook URL
              </label>
              <input
                type="url"
                value={formData.credentials?.url || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  credentials: { ...formData.credentials, url: e.target.value } 
                })}
                placeholder="https://..."
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Secret (Optional)
              </label>
              <input
                type="password"
                value={formData.credentials?.secret || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  credentials: { ...formData.credentials, secret: e.target.value } 
                })}
                placeholder="HMAC signature secret"
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Method
              </label>
              <select
                value={formData.config?.method || 'POST'}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  config: { ...formData.config, method: e.target.value } 
                })}
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              >
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="PATCH">PATCH</option>
              </select>
            </div>
          </>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <nav className="bg-gray-800 border-b border-gray-700 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="text-gray-400 hover:text-white">
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <h1 className="text-2xl font-bold text-white">Integrations</h1>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
          >
            <Plus className="w-5 h-5" />
            Add Integration
          </button>
        </div>
      </nav>

      <div className="p-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="text-gray-400">Loading integrations...</div>
          </div>
        ) : integrations.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 mb-4">No integrations configured yet</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
            >
              Add Your First Integration
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {integrations.map((integration) => {
              const typeInfo = integrationTypes.find(t => t.type === integration.integration_type)
              const Icon = typeInfo?.icon || Database
              const testResult = testResults[integration.id]

              return (
                <div key={integration.id} className="bg-gray-800 border border-gray-700 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`${typeInfo?.color} p-3 rounded-lg`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-white font-semibold">{integration.integration_name}</h3>
                        <p className="text-sm text-gray-400">{typeInfo?.label}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteIntegration(integration.id)}
                      className="text-gray-400 hover:text-red-500 transition"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">Status</span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        integration.status === 'active' ? 'bg-green-600/20 text-green-400' : 'bg-red-600/20 text-red-400'
                      }`}>
                        {integration.status}
                      </span>
                    </div>

                    {integration.last_tested_at && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-400">Last Tested</span>
                        <span className="text-gray-300">
                          {new Date(integration.last_tested_at).toLocaleDateString()}
                        </span>
                      </div>
                    )}

                    <button
                      onClick={() => testConnection(integration)}
                      disabled={testingId === integration.id}
                      className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition disabled:opacity-50"
                    >
                      {testingId === integration.id ? 'Testing...' : 'Test Connection'}
                    </button>

                    {testResult && (
                      <div className={`p-3 rounded-lg flex items-center gap-2 ${
                        testResult.success ? 'bg-green-600/20 text-green-400' : 'bg-red-600/20 text-red-400'
                      }`}>
                        {testResult.success ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <AlertCircle className="w-4 h-4" />
                        )}
                        <span className="text-xs">{testResult.message}</span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Add Integration Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h2 className="text-xl font-bold text-white">Add Integration</h2>
              <button
                onClick={() => {
                  setShowAddModal(false)
                  setFormData({})
                  setSelectedType('')
                }}
                className="text-gray-400 hover:text-white transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {!selectedType ? (
                <>
                  <p className="text-gray-400 mb-4">Select an integration type:</p>
                  <div className="grid grid-cols-2 gap-4">
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => {
                  console.log('Integration type selected: airtable')
                  setSelectedType('airtable')
                  setFormData({ 
                    integration_type: 'airtable',
                    credentials: {},
                    config: {}
                  })
                  console.log('FormData reset for: airtable')
                }}
                className="bg-yellow-600 p-6 rounded-lg hover:opacity-80 transition"
              >
                <Database className="w-8 h-8 text-white mb-2" />
                <div className="text-white font-semibold">Airtable</div>
              </button>

              <button
                onClick={() => {
                  console.log('Integration type selected: slack')
                  setSelectedType('slack')
                  setFormData({ 
                    integration_type: 'slack',
                    credentials: {},
                    config: {}
                  })
                  console.log('FormData reset for: slack')
                }}
                className="bg-red-600 p-6 rounded-lg hover:opacity-80 transition"
              >
                <MessageSquare className="w-8 h-8 text-white mb-2" />
                <div className="text-white font-semibold">Slack</div>
              </button>

              <button
                onClick={() => {
                  console.log('Integration type selected: google_sheets')
                  setSelectedType('google_sheets')
                  setFormData({ 
                    integration_type: 'google_sheets',
                    credentials: {},
                    config: {}
                  })
                  console.log('FormData reset for: google_sheets')
                }}
                className="bg-emerald-600 p-6 rounded-lg hover:opacity-80 transition"
              >
                <FileSpreadsheet className="w-8 h-8 text-white mb-2" />
                <div className="text-white font-semibold">Google Sheets</div>
              </button>

              <button
                onClick={() => {
                  console.log('Integration type selected: email')
                  setSelectedType('email')
                  setFormData({ 
                    integration_type: 'email',
                    credentials: {},
                    config: {}
                  })
                  console.log('FormData reset for: email')
                }}
                className="bg-cyan-600 p-6 rounded-lg hover:opacity-80 transition"
              >
                <Mail className="w-8 h-8 text-white mb-2" />
                <div className="text-white font-semibold">Email</div>
              </button>

              <button
                onClick={() => {
                  console.log('Integration type selected: webhook')
                  setSelectedType('webhook')
                  setFormData({ 
                    integration_type: 'webhook',
                    credentials: {},
                    config: {}
                  })
                  console.log('FormData reset for: webhook')
                }}
                className="bg-indigo-600 p-6 rounded-lg hover:opacity-80 transition"
              >
                <Webhook className="w-8 h-8 text-white mb-2" />
                <div className="text-white font-semibold">Webhook</div>
              </button>
            </div>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  {renderFormFields()}
                </div>
              )}
            </div>

            {selectedType && (
              <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-700">
                <button
                  onClick={() => {
                    setSelectedType('')
                    setFormData({})
                  }}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition"
                >
                  Back
                </button>
                <button
                  onClick={handleAddIntegration}
                  disabled={saving || !formData.integration_name}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition disabled:opacity-50"
                >
                  {saving ? 'Adding...' : 'Add Integration'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
