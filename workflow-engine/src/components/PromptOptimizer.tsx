import { useState } from 'react';
import { Wand2, AlertCircle, CheckCircle, TrendingUp, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface PromptOptimizerProps {
  initialPrompt?: string;
  stepType?: string;
  onOptimized?: (optimizedPrompt: string) => void;
}

export function PromptOptimizer({ initialPrompt = '', stepType = 'ai_agent', onOptimized }: PromptOptimizerProps) {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [optimizedData, setOptimizedData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const optimizePrompt = async () => {
    if (!prompt.trim()) return;

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-prompt-optimizer', {
        body: {
          prompt,
          stepType,
          context: {},
          userId: null
        }
      });

      if (error) throw error;

      setOptimizedData(data);
      setShowResults(true);
    } catch (error) {
      console.error('Failed to optimize prompt:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyOptimization = () => {
    if (optimizedData && onOptimized) {
      onOptimized(optimizedData.optimized);
      setPrompt(optimizedData.optimized);
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
          <Wand2 className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white">AI Prompt Optimizer</h3>
          <p className="text-sm text-gray-400">Improve your prompts for better results</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Original Prompt
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Enter your prompt here..."
            rows={4}
            className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        <button
          onClick={optimizePrompt}
          disabled={loading || !prompt.trim()}
          className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 rounded-lg font-medium hover:from-blue-600 hover:to-cyan-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Optimizing...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Optimize Prompt
            </>
          )}
        </button>

        {showResults && optimizedData && (
          <div className="space-y-4 mt-6 pt-6 border-t border-gray-700">
            {/* Improvement Score */}
            <div className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/30 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-300 font-medium">Improvement Score</span>
                <span className="text-2xl font-bold text-blue-400">
                  {(optimizedData.improvement_score * 100).toFixed(0)}%
                </span>
              </div>
              {optimizedData.estimated_cost_reduction > 0 && (
                <div className="text-sm text-gray-400">
                  Estimated cost reduction: {(optimizedData.estimated_cost_reduction * 100).toFixed(0)}%
                </div>
              )}
            </div>

            {/* Optimized Prompt */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Optimized Prompt
              </label>
              <div className="relative">
                <textarea
                  value={optimizedData.optimized}
                  readOnly
                  rows={4}
                  className="w-full px-4 py-3 bg-gray-700 border border-green-500/50 rounded-lg text-white resize-none"
                />
                <div className="absolute top-2 right-2">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                </div>
              </div>
            </div>

            {/* Improvements List */}
            {optimizedData.improvements && optimizedData.improvements.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-300 mb-3">What Changed:</h4>
                <div className="space-y-2">
                  {optimizedData.improvements.map((improvement: string, index: number) => (
                    <div key={index} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-300">{improvement}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Suggestions */}
            {optimizedData.suggestions && optimizedData.suggestions.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-300 mb-3">Additional Suggestions:</h4>
                <div className="space-y-3">
                  {optimizedData.suggestions.map((suggestion: any, index: number) => (
                    <div key={index} className="bg-gray-700 rounded-lg p-3">
                      <div className="flex items-start gap-2 mb-1">
                        <TrendingUp className="w-4 h-4 text-blue-400 mt-0.5" />
                        <div>
                          <div className="text-sm font-medium text-white">
                            {suggestion.suggestion}
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            {suggestion.impact}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Similar Templates */}
            {optimizedData.similar_templates && optimizedData.similar_templates.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-300 mb-3">Similar High-Performing Templates:</h4>
                <div className="space-y-2">
                  {optimizedData.similar_templates.map((template: any, index: number) => (
                    <div key={index} className="bg-gray-700 rounded p-3 text-sm">
                      <div className="text-white font-medium mb-1">{template.template_name}</div>
                      <div className="text-gray-400 text-xs">
                        Performance Score: {(template.performance_score * 100).toFixed(0)}% | 
                        Used {template.usage_count} times
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Apply Button */}
            {onOptimized && (
              <button
                onClick={applyOptimization}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                Apply Optimized Prompt
              </button>
            )}

            <button
              onClick={() => {
                setShowResults(false);
                setOptimizedData(null);
              }}
              className="w-full text-gray-400 hover:text-gray-300 py-2 text-sm"
            >
              Optimize Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
