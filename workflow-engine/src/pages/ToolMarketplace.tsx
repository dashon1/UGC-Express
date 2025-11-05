// Tool Marketplace - Main browsing and discovery interface
import { useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { 
  Search, Grid, List, Star, TrendingUp, Download, Filter,
  ChevronRight, ExternalLink, Check, X
} from 'lucide-react';

interface Tool {
  id: string;
  name: string;
  slug: string;
  description: string;
  long_description: string;
  category_id: string;
  version: string;
  tool_type: 'mcp' | 'fastapi' | 'external' | 'built-in';
  capabilities: string[];
  is_public: boolean;
  install_count: number;
  execution_count: number;
  success_rate: number;
  rating: number;
  rating_count: number;
  icon_url: string;
  created_at: string;
}

interface ToolCategory {
  id: string;
  name: string;
  description: string;
  icon_url: string;
  sort_order: number;
}

interface UserToolConfig {
  id: string;
  tool_id: string;
  is_active: boolean;
  created_at: string;
}

export default function ToolMarketplace({ user }: { user: User }) {
  const [tools, setTools] = useState<Tool[]>([]);
  const [categories, setCategories] = useState<ToolCategory[]>([]);
  const [userTools, setUserTools] = useState<UserToolConfig[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showTrending, setShowTrending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);
  const [showInstallModal, setShowInstallModal] = useState(false);

  useEffect(() => {
    loadData();
  }, [selectedCategory, showTrending]);

  async function loadData() {
    try {
      setLoading(true);
      
      // Load categories
      const { data: categoriesData } = await supabase.functions.invoke('tool-registry', {
        body: { action: 'get_categories' }
      });
      
      if (categoriesData?.data) {
        setCategories(categoriesData.data);
      }

      // Load tools
      let toolsData;
      if (showTrending) {
        const { data } = await supabase.functions.invoke('tool-registry', {
          body: { action: 'get_trending' }
        });
        toolsData = data;
      } else {
        const { data } = await supabase.functions.invoke('tool-registry', {
          body: { 
            action: 'list_tools',
            data: { category_id: selectedCategory, limit: 50 }
          }
        });
        toolsData = data;
      }

      if (toolsData?.data) {
        setTools(toolsData.data);
      }

      // Load user's installed tools
      const { data: userData } = await supabase.functions.invoke('tool-management', {
        body: { action: 'get_user_tools' }
      });

      if (userData?.data) {
        setUserTools(userData.data);
      }

    } catch (error) {
      console.error('Error loading tools:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch() {
    if (!searchQuery.trim()) {
      loadData();
      return;
    }

    try {
      setLoading(true);
      const { data } = await supabase.functions.invoke('tool-registry', {
        body: { 
          action: 'search_tools',
          data: { query: searchQuery, limit: 50 }
        }
      });

      if (data?.data) {
        setTools(data.data);
      }
    } catch (error) {
      console.error('Error searching tools:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleInstall(tool: Tool) {
    try {
      await supabase.functions.invoke('tool-registry', {
        body: { 
          action: 'install_tool',
          data: { tool_id: tool.id, config_data: {} }
        }
      });

      // Reload user tools
      const { data } = await supabase.functions.invoke('tool-management', {
        body: { action: 'get_user_tools' }
      });

      if (data?.data) {
        setUserTools(data.data);
      }

      setShowInstallModal(false);
      setSelectedTool(null);
    } catch (error) {
      console.error('Error installing tool:', error);
      alert('Failed to install tool. Please try again.');
    }
  }

  async function handleUninstall(toolId: string) {
    if (!confirm('Are you sure you want to uninstall this tool?')) {
      return;
    }

    try {
      await supabase.functions.invoke('tool-registry', {
        body: { 
          action: 'uninstall_tool',
          data: { tool_id: toolId }
        }
      });

      // Reload user tools
      const { data } = await supabase.functions.invoke('tool-management', {
        body: { action: 'get_user_tools' }
      });

      if (data?.data) {
        setUserTools(data.data);
      }
    } catch (error) {
      console.error('Error uninstalling tool:', error);
      alert('Failed to uninstall tool. Please try again.');
    }
  }

  function isToolInstalled(toolId: string): boolean {
    return userTools.some(ut => ut.tool_id === toolId && ut.is_active);
  }

  function getToolTypeColor(type: string): string {
    const colors = {
      'built-in': 'bg-blue-500/10 text-blue-400',
      'mcp': 'bg-purple-500/10 text-purple-400',
      'fastapi': 'bg-green-500/10 text-green-400',
      'external': 'bg-orange-500/10 text-orange-400'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-500/10 text-gray-400';
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold">Tool Marketplace</h1>
              <p className="text-gray-400 mt-1">Discover and install powerful tools for your agents</p>
            </div>
            <button
              onClick={() => window.location.href = '/tools/manage'}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
            >
              Manage My Tools
            </button>
          </div>

          {/* Search Bar */}
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search tools..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={handleSearch}
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
            >
              Search
            </button>
            <button
              onClick={() => setShowTrending(!showTrending)}
              className={`px-4 py-3 rounded-lg transition-colors flex items-center gap-2 ${
                showTrending ? 'bg-purple-600' : 'bg-gray-800 hover:bg-gray-700'
              }`}
            >
              <TrendingUp className="w-5 h-5" />
              Trending
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* Sidebar - Categories */}
          <div className="w-64 flex-shrink-0">
            <div className="sticky top-8">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Filter className="w-5 h-5" />
                Categories
              </h2>
              <div className="space-y-1">
                <button
                  onClick={() => {
                    setSelectedCategory(null);
                    setShowTrending(false);
                  }}
                  className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                    !selectedCategory && !showTrending ? 'bg-purple-600' : 'hover:bg-gray-800'
                  }`}
                >
                  All Tools
                </button>
                {categories.map(category => (
                  <button
                    key={category.id}
                    onClick={() => {
                      setSelectedCategory(category.id);
                      setShowTrending(false);
                    }}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                      selectedCategory === category.id ? 'bg-purple-600' : 'hover:bg-gray-800'
                    }`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>

              {/* View Toggle */}
              <div className="mt-8">
                <h3 className="text-sm font-semibold mb-2 text-gray-400">View</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`flex-1 px-3 py-2 rounded-lg transition-colors ${
                      viewMode === 'grid' ? 'bg-purple-600' : 'bg-gray-800 hover:bg-gray-700'
                    }`}
                  >
                    <Grid className="w-4 h-4 mx-auto" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`flex-1 px-3 py-2 rounded-lg transition-colors ${
                      viewMode === 'list' ? 'bg-purple-600' : 'bg-gray-800 hover:bg-gray-700'
                    }`}
                  >
                    <List className="w-4 h-4 mx-auto" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content - Tools Grid/List */}
          <div className="flex-1">
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
                <p className="mt-4 text-gray-400">Loading tools...</p>
              </div>
            ) : tools.length === 0 ? (
              <div className="text-center py-12 bg-gray-800/50 rounded-lg">
                <p className="text-gray-400">No tools found matching your criteria</p>
              </div>
            ) : (
              <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
                {tools.map(tool => (
                  <div
                    key={tool.id}
                    className="bg-gray-800 rounded-lg p-6 hover:bg-gray-750 transition-colors border border-gray-700"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold mb-1">{tool.name}</h3>
                        <span className={`inline-block px-2 py-1 rounded text-xs ${getToolTypeColor(tool.tool_type)}`}>
                          {tool.tool_type}
                        </span>
                      </div>
                      {isToolInstalled(tool.id) && (
                        <span className="flex items-center gap-1 text-green-400 text-sm">
                          <Check className="w-4 h-4" />
                          Installed
                        </span>
                      )}
                    </div>

                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">{tool.description}</p>

                    {/* Stats */}
                    <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
                      <span className="flex items-center gap-1">
                        <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                        {tool.rating.toFixed(1)} ({tool.rating_count})
                      </span>
                      <span className="flex items-center gap-1">
                        <Download className="w-3 h-3" />
                        {tool.install_count.toLocaleString()}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      {isToolInstalled(tool.id) ? (
                        <>
                          <button
                            onClick={() => handleUninstall(tool.id)}
                            className="flex-1 px-3 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg transition-colors text-sm"
                          >
                            Uninstall
                          </button>
                          <button
                            onClick={() => {
                              setSelectedTool(tool);
                              setShowInstallModal(true);
                            }}
                            className="flex-1 px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-sm"
                          >
                            View Details
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => handleInstall(tool)}
                            className="flex-1 px-3 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors text-sm"
                          >
                            Install
                          </button>
                          <button
                            onClick={() => {
                              setSelectedTool(tool);
                              setShowInstallModal(true);
                            }}
                            className="px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tool Detail Modal */}
      {showInstallModal && selectedTool && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold mb-2">{selectedTool.name}</h2>
                  <span className={`inline-block px-2 py-1 rounded text-xs ${getToolTypeColor(selectedTool.tool_type)}`}>
                    {selectedTool.tool_type} v{selectedTool.version}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setShowInstallModal(false);
                    setSelectedTool(null);
                  }}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-gray-400">{selectedTool.long_description || selectedTool.description}</p>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Capabilities</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedTool.capabilities.map((cap, idx) => (
                      <span key={idx} className="px-3 py-1 bg-gray-700 rounded-full text-sm">
                        {cap}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-semibold mb-2">Stats</h3>
                    <div className="space-y-1 text-sm text-gray-400">
                      <p>Installs: {selectedTool.install_count.toLocaleString()}</p>
                      <p>Executions: {selectedTool.execution_count.toLocaleString()}</p>
                      <p>Success Rate: {(selectedTool.success_rate * 100).toFixed(1)}%</p>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Rating</h3>
                    <div className="flex items-center gap-2">
                      <Star className="w-5 h-5 fill-yellow-500 text-yellow-500" />
                      <span className="text-2xl font-bold">{selectedTool.rating.toFixed(1)}</span>
                      <span className="text-gray-400">({selectedTool.rating_count} reviews)</span>
                    </div>
                  </div>
                </div>

                {!isToolInstalled(selectedTool.id) && (
                  <button
                    onClick={() => handleInstall(selectedTool)}
                    className="w-full px-4 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors font-semibold"
                  >
                    Install Tool
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
