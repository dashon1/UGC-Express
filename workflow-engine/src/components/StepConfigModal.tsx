import { useState } from 'react';
import { X, Wand2, Save } from 'lucide-react';
import { PromptOptimizer } from './PromptOptimizer';
import { ParameterControls } from './ParameterControls';
import { FileUpload } from './FileUpload';

interface StepConfigModalProps {
  step: {
    id: string;
    name: string;
    type: string;
    config?: any;
  };
  onSave: (config: any) => void;
  onClose: () => void;
}

export function StepConfigModal({ step, onSave, onClose }: StepConfigModalProps) {
  const [config, setConfig] = useState(step.config || {});
  const [showPromptOptimizer, setShowPromptOptimizer] = useState(false);

  const handleSave = () => {
    onSave(config);
    onClose();
  };

  const handleOptimizedPrompt = (optimizedPrompt: string) => {
    setConfig({ ...config, prompt: optimizedPrompt });
    setShowPromptOptimizer(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div>
            <h2 className="text-xl font-bold text-white">{step.name}</h2>
            <p className="text-sm text-gray-400 mt-1">Configure step: {step.type}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Common Fields */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Step Name
            </label>
            <input
              type="text"
              value={config.name || step.name}
              onChange={(e) => setConfig({ ...config, name: e.target.value })}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* AI Agent Configuration */}
          {step.type === 'ai_agent' && (
            <>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Prompt
                  </label>
                  <button
                    onClick={() => setShowPromptOptimizer(!showPromptOptimizer)}
                    className="flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 transition"
                  >
                    <Wand2 className="w-3 h-3" />
                    {showPromptOptimizer ? 'Hide' : 'Optimize'}
                  </button>
                </div>
                <textarea
                  value={config.prompt || ''}
                  onChange={(e) => setConfig({ ...config, prompt: e.target.value })}
                  rows={4}
                  placeholder="Enter your prompt here..."
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                />
              </div>

              {showPromptOptimizer && (
                <div className="bg-gray-900 rounded-lg p-4 border border-gray-700">
                  <PromptOptimizer
                    initialPrompt={config.prompt || ''}
                    stepType="ai_agent"
                    onOptimized={handleOptimizedPrompt}
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Model
                </label>
                <select
                  value={config.model || 'minimax-ai'}
                  onChange={(e) => setConfig({ ...config, model: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="minimax-ai">MiniMax AI</option>
                  <option value="minimax-ai-pro">MiniMax AI Pro</option>
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={config.memory || false}
                    onChange={(e) => setConfig({ ...config, memory: e.target.checked })}
                    className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-purple-600 focus:ring-2 focus:ring-purple-500"
                  />
                  <span className="text-sm text-gray-300">Enable Memory</span>
                </label>
                <p className="text-xs text-gray-400 mt-1 ml-6">
                  Maintains context across workflow execution
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Tools (comma-separated)
                </label>
                <input
                  type="text"
                  value={(config.tools || []).join(', ')}
                  onChange={(e) => setConfig({ 
                    ...config, 
                    tools: e.target.value.split(',').map(t => t.trim()).filter(Boolean)
                  })}
                  placeholder="e.g., web_search, calculator, data_analysis"
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* File Upload for AI Agent */}
              <FileUpload
                accept="image/*,video/*,audio/*"
                label="Upload Context File (optional)"
                onUpload={(fileUrl, fileData) => {
                  setConfig({ 
                    ...config, 
                    contextFile: { url: fileUrl, ...fileData }
                  })
                }}
              />

              {/* AI Parameter Controls */}
              <div className="border-t border-gray-700 pt-4">
                <ParameterControls
                  config={config}
                  onChange={(newConfig) => setConfig({ ...config, ...newConfig })}
                />
              </div>
            </>
          )}

          {/* Image Generation Configuration */}
          {step.type === 'image_generation' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Prompt
                </label>
                <textarea
                  value={config.prompt || ''}
                  onChange={(e) => setConfig({ ...config, prompt: e.target.value })}
                  rows={3}
                  placeholder="Describe the image you want to generate..."
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Style
                </label>
                <select
                  value={config.style || 'modern'}
                  onChange={(e) => setConfig({ ...config, style: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="modern">Modern</option>
                  <option value="professional">Professional</option>
                  <option value="artistic">Artistic</option>
                  <option value="minimalist">Minimalist</option>
                  <option value="vintage">Vintage</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Width
                  </label>
                  <input
                    type="number"
                    value={config.dimensions?.width || 1080}
                    onChange={(e) => setConfig({ 
                      ...config, 
                      dimensions: { ...config.dimensions, width: parseInt(e.target.value) }
                    })}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Height
                  </label>
                  <input
                    type="number"
                    value={config.dimensions?.height || 1080}
                    onChange={(e) => setConfig({ 
                      ...config, 
                      dimensions: { ...config.dimensions, height: parseInt(e.target.value) }
                    })}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Variations
                </label>
                <input
                  type="number"
                  min="1"
                  max="4"
                  value={config.variations || 1}
                  onChange={(e) => setConfig({ ...config, variations: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Number of image variations (1-4)
                </p>
              </div>

              {/* File Upload for Reference Image */}
              <FileUpload
                accept="image/*"
                label="Upload Reference Image (optional)"
                onUpload={(fileUrl, fileData) => {
                  setConfig({ 
                    ...config, 
                    referenceImage: { url: fileUrl, ...fileData }
                  })
                }}
              />
            </>
          )}

          {/* Video Generation Configuration */}
          {step.type === 'video_generation' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Prompt
                </label>
                <textarea
                  value={config.prompt || ''}
                  onChange={(e) => setConfig({ ...config, prompt: e.target.value })}
                  rows={3}
                  placeholder="Describe the video you want to generate..."
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Duration (seconds)
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="60"
                    value={config.duration || 30}
                    onChange={(e) => setConfig({ ...config, duration: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Resolution
                  </label>
                  <select
                    value={config.resolution || '1080p'}
                    onChange={(e) => setConfig({ ...config, resolution: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="720p">720p</option>
                    <option value="1080p">1080p</option>
                    <option value="4k">4K</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Format
                </label>
                <select
                  value={config.format || 'mp4'}
                  onChange={(e) => setConfig({ ...config, format: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="mp4">MP4</option>
                  <option value="mov">MOV</option>
                  <option value="webm">WebM</option>
                </select>
              </div>

              {/* File Upload for Video Input */}
              <FileUpload
                accept="video/*,image/*"
                label="Upload Source Media (optional)"
                onUpload={(fileUrl, fileData) => {
                  setConfig({ 
                    ...config, 
                    sourceMedia: { url: fileUrl, ...fileData }
                  })
                }}
              />
            </>
          )}

          {/* Photo Automation Configuration */}
          {step.type === 'photo_automation' && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Enhancements
              </label>
              <div className="space-y-2">
                {['background_removal', 'color_correction', 'lighting_adjustment', 'sharp_focus'].map((enhancement) => (
                  <label key={enhancement} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={(config.enhancements || []).includes(enhancement)}
                      onChange={(e) => {
                        const enhancements = config.enhancements || [];
                        if (e.target.checked) {
                          setConfig({ ...config, enhancements: [...enhancements, enhancement] });
                        } else {
                          setConfig({ ...config, enhancements: enhancements.filter((e: string) => e !== enhancement) });
                        }
                      }}
                      className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-purple-600 focus:ring-2 focus:ring-purple-500"
                    />
                    <span className="text-sm text-gray-300 capitalize">
                      {enhancement.replace('_', ' ')}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Data Processing Configuration */}
          {step.type === 'data_processing' && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Processing Type
              </label>
              <select
                value={config.processing_type || 'transform'}
                onChange={(e) => setConfig({ ...config, processing_type: e.target.value })}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="transform">Transform</option>
                <option value="filter">Filter</option>
                <option value="aggregate">Aggregate</option>
                <option value="validate">Validate</option>
              </select>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-700">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-300 hover:text-white transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
          >
            <Save className="w-4 h-4" />
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
}
