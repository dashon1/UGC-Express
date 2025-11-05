// Agent Tool Selector - Component for assigning tools to agents in workflow builder
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, X, Check, Search, Settings2 } from 'lucide-react';

interface Tool {
  id: string;
  name: string;
  slug: string;
  description: string;
  tool_type: string;
  capabilities: string[];
  icon_url: string;
}

interface AgentTool {
  id: string;
  agent_id: string;
  tool_id: string;
  permissions: any;
  execution_limit: number | null;
  is_active: boolean;
  tool: Tool;
}

interface AgentToolSelectorProps {
  agentId: string;
  agentName: string;
  onUpdate?: () => void;
}

export default function AgentToolSelector({ agentId, agentName, onUpdate }: AgentToolSelectorProps) {
  const [assignedTools, setAssignedTools] = useState<AgentTool[]>([]);
  const [availableTools, setAvailableTools] = useState<Tool[]>([]);
  const [showToolPicker, setShowToolPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedTool, setSelectedTool] = useState<string | null>(null);

  useEffect(() => {
    loadTools();
  }, [agentId]);

  async function loadTools() {
    try {
      setLoading(true);

      // Load agent's assigned tools
      const { data: agentToolsData } = await supabase.functions.invoke('tool-management', {
        body: {
          action: 'get_agent_tools',
          data: { agent_id: agentId }
        }
      });

      if (agentToolsData?.data) {
        setAssignedTools(agentToolsData.data);
      }

      // Load user's available tools
      const { data: userToolsData } = await supabase.functions.invoke('tool-management', {
        body: { action: 'get_user_tools' }
      });

      if (userToolsData?.data) {
        // Filter to only active tools
        const activeTools = userToolsData.data
          .filter((ut: any) => ut.is_active)
          .map((ut: any) => ut.tool);
        setAvailableTools(activeTools);
      }

    } catch (error) {
      console.error('Error loading tools:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleAssignTool(toolId: string) {
    try {
      await supabase.functions.invoke('tool-management', {
        body: {
          action: 'assign_tool_to_agent',
          data: {
            agent_id: agentId,
            tool_id: toolId,
            permissions: {},
            execution_limit: null
          }
        }
      });

      await loadTools();
      setShowToolPicker(false);
      setSearchQuery('');
      
      if (onUpdate) {
        onUpdate();
      }
    } catch (error) {
      console.error('Error assigning tool:', error);
      alert('Failed to assign tool to agent');
    }
  }

  async function handleUnassignTool(toolId: string) {
    if (!confirm('Remove this tool from the agent?')) {
      return;
    }

    try {
      await supabase.functions.invoke('tool-management', {
        body: {
          action: 'unassign_tool_from_agent',
          data: {
            agent_id: agentId,
            tool_id: toolId
          }
        }
      });

      await loadTools();
      
      if (onUpdate) {
        onUpdate();
      }
    } catch (error) {
      console.error('Error unassigning tool:', error);
      alert('Failed to remove tool from agent');
    }
  }

  function getToolTypeColor(type: string): string {
    const colors = {
      'built-in': 'bg-blue-500/10 text-blue-400 border-blue-500/30',
      'mcp': 'bg-purple-500/10 text-purple-400 border-purple-500/30',
      'fastapi': 'bg-green-500/10 text-green-400 border-green-500/30',
      'external': 'bg-orange-500/10 text-orange-400 border-orange-500/30'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-500/10 text-gray-400 border-gray-500/30';
  }

  const filteredTools = availableTools.filter(tool => {
    // Don't show already assigned tools
    if (assignedTools.some(at => at.tool_id === tool.id)) {
      return false;
    }

    // Filter by search query
    if (searchQuery && !tool.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    return true;
  });

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-500 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-gray-300">Agent Tools</h3>
          <p className="text-xs text-gray-500 mt-1">
            Tools available to {agentName}
          </p>
        </div>
        <button
          onClick={() => setShowToolPicker(true)}
          className="flex items-center gap-2 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors text-sm"
        >
          <Plus className="w-4 h-4" />
          Add Tool
        </button>
      </div>

      {/* Assigned Tools List */}
      {assignedTools.length === 0 ? (
        <div className="bg-gray-800/50 rounded-lg p-4 text-center">
          <p className="text-sm text-gray-400">No tools assigned to this agent yet</p>
          <button
            onClick={() => setShowToolPicker(true)}
            className="mt-2 text-purple-400 hover:text-purple-300 text-sm"
          >
            Add your first tool
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {assignedTools.map(agentTool => (
            <div
              key={agentTool.id}
              className="bg-gray-800 rounded-lg p-3 border border-gray-700 hover:border-gray-600 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">{agentTool.tool.name}</span>
                    <span className={`px-2 py-0.5 rounded text-xs border ${getToolTypeColor(agentTool.tool.tool_type)}`}>
                      {agentTool.tool.tool_type}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 line-clamp-1">
                    {agentTool.tool.description}
                  </p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {agentTool.tool.capabilities.slice(0, 3).map((cap, idx) => (
                      <span key={idx} className="px-1.5 py-0.5 bg-gray-700 rounded text-xs text-gray-300">
                        {cap}
                      </span>
                    ))}
                    {agentTool.tool.capabilities.length > 3 && (
                      <span className="px-1.5 py-0.5 bg-gray-700 rounded text-xs text-gray-400">
                        +{agentTool.tool.capabilities.length - 3}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleUnassignTool(agentTool.tool_id)}
                  className="ml-2 text-gray-400 hover:text-red-400 transition-colors"
                  title="Remove tool"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tool Picker Modal */}
      {showToolPicker && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg max-w-2xl w-full max-h-[80vh] flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Add Tool to {agentName}</h3>
                <button
                  onClick={() => {
                    setShowToolPicker(false);
                    setSearchQuery('');
                  }}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search available tools..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 text-sm"
                />
              </div>
            </div>

            {/* Tools List */}
            <div className="flex-1 overflow-y-auto p-4">
              {filteredTools.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-400 mb-2">No available tools found</p>
                  <p className="text-sm text-gray-500">
                    {availableTools.length === 0 
                      ? 'Install tools from the marketplace first'
                      : 'All your tools are already assigned to this agent'
                    }
                  </p>
                  {availableTools.length === 0 && (
                    <button
                      onClick={() => window.location.href = '/tools'}
                      className="mt-4 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors text-sm"
                    >
                      Browse Marketplace
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredTools.map(tool => (
                    <div
                      key={tool.id}
                      className={`bg-gray-900 rounded-lg p-4 border transition-all cursor-pointer ${
                        selectedTool === tool.id
                          ? 'border-purple-500 bg-purple-500/10'
                          : 'border-gray-700 hover:border-gray-600'
                      }`}
                      onClick={() => setSelectedTool(tool.id)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium">{tool.name}</span>
                            <span className={`px-2 py-0.5 rounded text-xs border ${getToolTypeColor(tool.tool_type)}`}>
                              {tool.tool_type}
                            </span>
                          </div>
                          <p className="text-sm text-gray-400 mb-2">{tool.description}</p>
                          <div className="flex flex-wrap gap-1">
                            {tool.capabilities.slice(0, 4).map((cap, idx) => (
                              <span key={idx} className="px-2 py-0.5 bg-gray-800 rounded text-xs text-gray-300">
                                {cap}
                              </span>
                            ))}
                            {tool.capabilities.length > 4 && (
                              <span className="px-2 py-0.5 bg-gray-800 rounded text-xs text-gray-400">
                                +{tool.capabilities.length - 4} more
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAssignTool(tool.id);
                          }}
                          className="ml-4 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors text-sm flex items-center gap-1"
                        >
                          <Check className="w-4 h-4" />
                          Assign
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
