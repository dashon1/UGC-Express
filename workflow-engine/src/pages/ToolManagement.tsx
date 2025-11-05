// Tool Management - User's installed tools and configurations
import { useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import {
  Settings, Trash2, Power, PowerOff, TrendingUp, Clock,
  CheckCircle, XCircle, BarChart, ArrowLeft
} from 'lucide-react';

interface Tool {
  id: string;
  name: string;
  slug: string;
  description: string;
  tool_type: string;
  capabilities: string[];
  rating: number;
  success_rate: number;
}

interface UserToolConfig {
  id: string;
  tool_id: string;
  config_data: any;
  is_active: boolean;
  created_at: string;
  tool: Tool;
}

interface ExecutionStats {
  total_executions: number;
  executions_by_status: Record<string, number>;
  recent_executions: number;
  top_tools: Array<{ tool_id: string; count: number }>;
  success_rate: string;
}

export default function ToolManagement({ user }: { user: User }) {
  const [userTools, setUserTools] = useState<UserToolConfig[]>([]);
  const [stats, setStats] = useState<ExecutionStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTool, setSelectedTool] = useState<UserToolConfig | null>(null);
  const [showConfigModal, setShowConfigModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);

      // Load user tools
      const { data: toolsData } = await supabase.functions.invoke('tool-management', {
        body: { action: 'get_user_tools' }
      });

      if (toolsData?.data) {
        setUserTools(toolsData.data);
      }

      // Load execution stats
      const { data: statsData } = await supabase.functions.invoke('tool-management', {
        body: { action: 'get_execution_stats' }
      });

      if (statsData?.data) {
        setStats(statsData.data);
      }

    } catch (error) {
      console.error('Error loading tool management data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleActive(toolId: string, currentState: boolean) {
    try {
      await supabase.functions.invoke('tool-management', {
        body: {
          action: 'update_tool_config',
          data: { tool_id: toolId, is_active: !currentState }
        }
      });

      // Reload tools
      await loadData();
    } catch (error) {
      console.error('Error toggling tool:', error);
      alert('Failed to update tool status');
    }
  }

  async function handleUninstall(toolId: string, toolName: string) {
    if (!confirm(`Are you sure you want to uninstall "${toolName}"?`)) {
      return;
    }

    try {
      await supabase.functions.invoke('tool-registry', {
        body: {
          action: 'uninstall_tool',
          data: { tool_id: toolId }
        }
      });

      // Reload tools
      await loadData();
    } catch (error) {
      console.error('Error uninstalling tool:', error);
      alert('Failed to uninstall tool');
    }
  }

  async function handleUpdateConfig(toolId: string, configData: any) {
    try {
      await supabase.functions.invoke('tool-management', {
        body: {
          action: 'update_tool_config',
          data: { tool_id: toolId, config_data: configData }
        }
      });

      setShowConfigModal(false);
      setSelectedTool(null);
      await loadData();
    } catch (error) {
      console.error('Error updating config:', error);
      alert('Failed to update configuration');
    }
  }

  function getToolTypeColor(type: string): string {
    const colors = {
      'built-in': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      'mcp': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      'fastapi': 'bg-green-500/10 text-green-400 border-green-500/20',
      'external': 'bg-orange-500/10 text-orange-400 border-orange-500/20'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-500/10 text-gray-400 border-gray-500/20';
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading your tools...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => window.location.href = '/tools'}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-3xl font-bold">My Tools</h1>
                <p className="text-gray-400 mt-1">Manage your installed tools and configurations</p>
              </div>
            </div>
            <button
              onClick={() => window.location.href = '/tools'}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
            >
              Browse Marketplace
            </button>
          </div>

          {/* Stats Overview */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-gray-800 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Total Executions</p>
                    <p className="text-2xl font-bold mt-1">{stats.total_executions.toLocaleString()}</p>
                  </div>
                  <BarChart className="w-8 h-8 text-purple-400" />
                </div>
              </div>
              <div className="bg-gray-800 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Success Rate</p>
                    <p className="text-2xl font-bold mt-1">{stats.success_rate}</p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-green-400" />
                </div>
              </div>
              <div className="bg-gray-800 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Recent (7 days)</p>
                    <p className="text-2xl font-bold mt-1">{stats.recent_executions.toLocaleString()}</p>
                  </div>
                  <Clock className="w-8 h-8 text-blue-400" />
                </div>
              </div>
              <div className="bg-gray-800 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Installed Tools</p>
                    <p className="text-2xl font-bold mt-1">{userTools.length}</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-orange-400" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tools List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {userTools.length === 0 ? (
          <div className="text-center py-12 bg-gray-800/50 rounded-lg">
            <p className="text-gray-400 mb-4">You haven't installed any tools yet</p>
            <button
              onClick={() => window.location.href = '/tools'}
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
            >
              Browse Marketplace
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {userTools.map(config => (
              <div
                key={config.id}
                className="bg-gray-800 rounded-lg p-6 border border-gray-700"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold">{config.tool.name}</h3>
                      <span className={`px-2 py-1 rounded text-xs border ${getToolTypeColor(config.tool.tool_type)}`}>
                        {config.tool.tool_type}
                      </span>
                      {config.is_active ? (
                        <span className="flex items-center gap-1 text-green-400 text-sm">
                          <Power className="w-4 h-4" />
                          Active
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-gray-400 text-sm">
                          <PowerOff className="w-4 h-4" />
                          Inactive
                        </span>
                      )}
                    </div>

                    <p className="text-gray-400 text-sm mb-4">{config.tool.description}</p>

                    {/* Capabilities */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {config.tool.capabilities.slice(0, 5).map((cap, idx) => (
                        <span key={idx} className="px-2 py-1 bg-gray-700 rounded text-xs">
                          {cap}
                        </span>
                      ))}
                      {config.tool.capabilities.length > 5 && (
                        <span className="px-2 py-1 bg-gray-700 rounded text-xs">
                          +{config.tool.capabilities.length - 5} more
                        </span>
                      )}
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>Rating: {config.tool.rating.toFixed(1)}/5.0</span>
                      <span>Success Rate: {(config.tool.success_rate * 100).toFixed(1)}%</span>
                      <span>Installed: {new Date(config.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 ml-4">
                    <button
                      onClick={() => {
                        setSelectedTool(config);
                        setShowConfigModal(true);
                      }}
                      className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-sm flex items-center gap-2"
                      title="Configure"
                    >
                      <Settings className="w-4 h-4" />
                      Configure
                    </button>
                    <button
                      onClick={() => handleToggleActive(config.tool_id, config.is_active)}
                      className={`px-4 py-2 rounded-lg transition-colors text-sm flex items-center gap-2 ${
                        config.is_active
                          ? 'bg-orange-600/20 hover:bg-orange-600/30 text-orange-400'
                          : 'bg-green-600/20 hover:bg-green-600/30 text-green-400'
                      }`}
                      title={config.is_active ? 'Deactivate' : 'Activate'}
                    >
                      {config.is_active ? <PowerOff className="w-4 h-4" /> : <Power className="w-4 h-4" />}
                      {config.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      onClick={() => handleUninstall(config.tool_id, config.tool.name)}
                      className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg transition-colors text-sm flex items-center gap-2"
                      title="Uninstall"
                    >
                      <Trash2 className="w-4 h-4" />
                      Uninstall
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Configuration Modal */}
      {showConfigModal && selectedTool && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg max-w-lg w-full">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">Configure {selectedTool.tool.name}</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Configuration (JSON)</label>
                  <textarea
                    defaultValue={JSON.stringify(selectedTool.config_data || {}, null, 2)}
                    rows={10}
                    className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 font-mono text-sm"
                    placeholder="{}"
                    id="config-json"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Enter custom configuration in JSON format
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      const textarea = document.getElementById('config-json') as HTMLTextAreaElement;
                      try {
                        const configData = JSON.parse(textarea.value);
                        handleUpdateConfig(selectedTool.tool_id, configData);
                      } catch (error) {
                        alert('Invalid JSON format');
                      }
                    }}
                    className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
                  >
                    Save Configuration
                  </button>
                  <button
                    onClick={() => {
                      setShowConfigModal(false);
                      setSelectedTool(null);
                    }}
                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
