import { useState, useEffect } from 'react';
import { Lightbulb, CheckCircle, AlertCircle, Zap, TrendingUp, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface BuilderAssistantProps {
  currentWorkflow: {
    name: string;
    steps: any[];
  };
  onAddSuggestion?: (suggestion: any) => void;
}

export function BuilderAssistant({ currentWorkflow, onAddSuggestion }: BuilderAssistantProps) {
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [validation, setValidation] = useState<any>(null);
  const [issues, setIssues] = useState<any>(null);
  const [performance, setPerformance] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState<'suggestions' | 'validation' | 'issues' | 'performance'>('suggestions');

  useEffect(() => {
    if (currentWorkflow.steps.length > 0) {
      refreshAssistance();
    }
  }, [currentWorkflow.steps.length]);

  const refreshAssistance = async () => {
    setLoading(true);
    try {
      await Promise.all([
        getSuggestions(),
        validateWorkflow(),
        detectIssues(),
        estimatePerformance()
      ]);
    } catch (error) {
      console.error('Failed to refresh assistance:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSuggestions = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('ai-builder-assistant', {
        body: {
          action: 'suggest_next_step',
          currentWorkflow,
          context: {}
        }
      });

      if (error) throw error;
      setSuggestions(data.suggestions || []);
    } catch (error) {
      console.error('Failed to get suggestions:', error);
    }
  };

  const validateWorkflow = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('ai-builder-assistant', {
        body: {
          action: 'validate_workflow',
          currentWorkflow,
          context: {}
        }
      });

      if (error) throw error;
      setValidation(data);
    } catch (error) {
      console.error('Failed to validate workflow:', error);
    }
  };

  const detectIssues = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('ai-builder-assistant', {
        body: {
          action: 'detect_issues',
          currentWorkflow,
          context: {}
        }
      });

      if (error) throw error;
      setIssues(data);
    } catch (error) {
      console.error('Failed to detect issues:', error);
    }
  };

  const estimatePerformance = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('ai-builder-assistant', {
        body: {
          action: 'estimate_performance',
          currentWorkflow,
          context: {}
        }
      });

      if (error) throw error;
      setPerformance(data);
    } catch (error) {
      console.error('Failed to estimate performance:', error);
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'text-green-400';
    if (confidence >= 0.8) return 'text-blue-400';
    return 'text-yellow-400';
  };

  return (
    <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-white font-semibold">AI Assistant</h3>
        </div>
        <p className="text-xs text-gray-400">Real-time guidance and optimization</p>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-gray-700">
        <button
          onClick={() => setActiveSection('suggestions')}
          className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${
            activeSection === 'suggestions' ? 'text-purple-400 bg-gray-700' : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Suggestions
        </button>
        <button
          onClick={() => setActiveSection('validation')}
          className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${
            activeSection === 'validation' ? 'text-purple-400 bg-gray-700' : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Validation
        </button>
        <button
          onClick={() => setActiveSection('issues')}
          className={`flex-1 px-3 py-2 text-xs font-medium transition-colors relative ${
            activeSection === 'issues' ? 'text-purple-400 bg-gray-700' : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Issues
          {issues && issues.critical > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          )}
        </button>
        <button
          onClick={() => setActiveSection('performance')}
          className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${
            activeSection === 'performance' ? 'text-purple-400 bg-gray-700' : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Performance
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading && currentWorkflow.steps.length > 0 ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <>
            {/* Suggestions Tab */}
            {activeSection === 'suggestions' && (
              <div className="space-y-3">
                {currentWorkflow.steps.length === 0 ? (
                  <div className="text-center py-8">
                    <Lightbulb className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                    <p className="text-sm text-gray-400">Add your first step to get AI suggestions</p>
                  </div>
                ) : suggestions.length > 0 ? (
                  <>
                    <p className="text-xs text-gray-400 mb-3">Recommended next steps:</p>
                    {suggestions.map((suggestion, index) => (
                      <div key={index} className="bg-gray-700 rounded-lg p-3">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="text-white font-medium text-sm">{suggestion.name}</div>
                            <div className="text-xs text-gray-400 mt-1">{suggestion.type}</div>
                          </div>
                          <div className={`text-xs font-medium ${getConfidenceColor(suggestion.confidence)}`}>
                            {(suggestion.confidence * 100).toFixed(0)}%
                          </div>
                        </div>
                        <p className="text-xs text-gray-300 mb-2">{suggestion.description}</p>
                        <div className="text-xs text-gray-400 bg-gray-800 rounded p-2 mb-2">
                          {suggestion.reasoning}
                        </div>
                        {onAddSuggestion && (
                          <button
                            onClick={() => onAddSuggestion(suggestion)}
                            className="w-full bg-purple-600 hover:bg-purple-700 text-white text-xs py-1.5 rounded transition"
                          >
                            Add This Step
                          </button>
                        )}
                      </div>
                    ))}
                  </>
                ) : (
                  <p className="text-xs text-gray-400">No suggestions available</p>
                )}
              </div>
            )}

            {/* Validation Tab */}
            {activeSection === 'validation' && validation && (
              <div className="space-y-3">
                <div className={`p-3 rounded-lg ${
                  validation.valid ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    {validation.valid ? (
                      <CheckCircle className="w-5 h-5 text-green-400" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-red-400" />
                    )}
                    <span className="text-white font-medium text-sm">
                      {validation.valid ? 'Valid Workflow' : 'Issues Found'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-300">{validation.summary}</div>
                  {validation.score !== undefined && (
                    <div className="mt-2 text-xs text-gray-400">
                      Validation Score: <span className="text-white font-medium">{validation.score}/100</span>
                    </div>
                  )}
                </div>

                {validation.issues && validation.issues.length > 0 && (
                  <div>
                    <h4 className="text-xs font-medium text-red-400 mb-2">Errors</h4>
                    <div className="space-y-2">
                      {validation.issues.map((issue: any, index: number) => (
                        <div key={index} className="bg-red-500/10 border border-red-500/30 rounded p-2">
                          <div className="text-xs text-white mb-1">{issue.message}</div>
                          <div className="text-xs text-gray-400">{issue.fix}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {validation.warnings && validation.warnings.length > 0 && (
                  <div>
                    <h4 className="text-xs font-medium text-yellow-400 mb-2">Warnings</h4>
                    <div className="space-y-2">
                      {validation.warnings.map((warning: any, index: number) => (
                        <div key={index} className="bg-yellow-500/10 border border-yellow-500/30 rounded p-2">
                          <div className="text-xs text-white mb-1">{warning.message}</div>
                          <div className="text-xs text-gray-400">{warning.suggestion}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {validation.suggestions && validation.suggestions.length > 0 && (
                  <div>
                    <h4 className="text-xs font-medium text-blue-400 mb-2">Suggestions</h4>
                    <div className="space-y-2">
                      {validation.suggestions.map((suggestion: any, index: number) => (
                        <div key={index} className="bg-blue-500/10 border border-blue-500/30 rounded p-2">
                          <div className="text-xs text-white mb-1">{suggestion.message}</div>
                          <div className="text-xs text-gray-400">{suggestion.suggestion}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Issues Tab */}
            {activeSection === 'issues' && issues && (
              <div className="space-y-3">
                <div className="bg-gray-700 rounded-lg p-3">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <div className="text-xl font-bold text-white">{issues.total_issues}</div>
                      <div className="text-xs text-gray-400">Total</div>
                    </div>
                    <div>
                      <div className="text-xl font-bold text-red-400">{issues.critical}</div>
                      <div className="text-xs text-gray-400">Critical</div>
                    </div>
                    <div>
                      <div className="text-xl font-bold text-yellow-400">{issues.warnings}</div>
                      <div className="text-xs text-gray-400">Warnings</div>
                    </div>
                  </div>
                </div>

                {issues.issues && issues.issues.length > 0 ? (
                  <div className="space-y-2">
                    {issues.issues.map((issue: any, index: number) => (
                      <div key={index} className={`rounded-lg p-3 ${
                        issue.severity === 'error' ? 'bg-red-500/10 border border-red-500/30' :
                        issue.severity === 'warning' ? 'bg-yellow-500/10 border border-yellow-500/30' :
                        'bg-blue-500/10 border border-blue-500/30'
                      }`}>
                        <div className="flex items-start gap-2 mb-1">
                          <AlertCircle className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                            issue.severity === 'error' ? 'text-red-400' :
                            issue.severity === 'warning' ? 'text-yellow-400' :
                            'text-blue-400'
                          }`} />
                          <div className="flex-1">
                            <div className="text-xs font-medium text-white mb-1">{issue.message}</div>
                            {issue.impact && (
                              <div className="text-xs text-gray-400 mb-1">{issue.impact}</div>
                            )}
                            {issue.recommendation && (
                              <div className="text-xs text-gray-300 bg-gray-800 rounded p-1.5">
                                {issue.recommendation}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
                    <p className="text-sm text-gray-300 font-medium">No issues detected</p>
                    <p className="text-xs text-gray-400 mt-1">Your workflow looks good!</p>
                  </div>
                )}
              </div>
            )}

            {/* Performance Tab */}
            {activeSection === 'performance' && performance && (
              <div className="space-y-3">
                <div className="bg-gray-700 rounded-lg p-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-xs text-gray-400 mb-1">Estimated Cost</div>
                      <div className="text-lg font-bold text-white">{performance.estimated_cost}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-400 mb-1">Estimated Time</div>
                      <div className="text-lg font-bold text-white">{performance.estimated_time}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-400 mb-1">Success Rate</div>
                      <div className="text-lg font-bold text-green-400">{performance.estimated_success_rate}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-400 mb-1">Complexity</div>
                      <div className={`text-lg font-bold capitalize ${
                        performance.complexity === 'high' ? 'text-red-400' :
                        performance.complexity === 'medium' ? 'text-yellow-400' :
                        'text-green-400'
                      }`}>
                        {performance.complexity}
                      </div>
                    </div>
                  </div>
                </div>

                {performance.recommendations && performance.recommendations.length > 0 && (
                  <div>
                    <h4 className="text-xs font-medium text-gray-300 mb-2">Recommendations</h4>
                    <div className="space-y-2">
                      {performance.recommendations.map((rec: string, index: number) => (
                        <div key={index} className="bg-gray-700 rounded p-2 flex items-start gap-2">
                          <TrendingUp className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
                          <span className="text-xs text-gray-300">{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Refresh Button */}
      {currentWorkflow.steps.length > 0 && (
        <div className="p-4 border-t border-gray-700">
          <button
            onClick={refreshAssistance}
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-sm py-2 rounded-lg transition flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4" />
            {loading ? 'Analyzing...' : 'Refresh Analysis'}
          </button>
        </div>
      )}
    </div>
  );
}
