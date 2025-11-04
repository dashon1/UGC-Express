import { useState, useEffect } from 'react';
import { Lightbulb, TrendingUp, AlertCircle, CheckCircle, Zap, BarChart3 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AISuggestion {
  type: string;
  confidence: number;
  workflow: {
    name: string;
    description: string;
    steps: any[];
    estimated_cost: number;
    execution_time: string;
  };
  reasoning: string;
}

interface AIAssistantProps {
  userId: string;
  onApplySuggestion?: (suggestion: AISuggestion) => void;
}

export function AIAssistant({ userId, onApplySuggestion }: AIAssistantProps) {
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [userContext, setUserContext] = useState('');
  const [industry, setIndustry] = useState('');
  const [goals, setGoals] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const getSuggestions = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-workflow-suggester', {
        body: {
          userId,
          userContext,
          industry,
          goals
        }
      });

      if (error) throw error;

      setSuggestions(data.suggestions || []);
      setShowSuggestions(true);
    } catch (error) {
      console.error('Failed to get suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'text-green-400';
    if (confidence >= 0.8) return 'text-blue-400';
    return 'text-yellow-400';
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'recommended':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'optimization':
        return <Zap className="w-5 h-5 text-yellow-400" />;
      case 'high_value':
        return <TrendingUp className="w-5 h-5 text-blue-400" />;
      default:
        return <Lightbulb className="w-5 h-5 text-purple-400" />;
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
          <Lightbulb className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">AI Workflow Assistant</h2>
          <p className="text-sm text-gray-400">Get intelligent workflow suggestions</p>
        </div>
      </div>

      {!showSuggestions ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Industry
            </label>
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="e.g., Marketing, E-commerce, Content Creation"
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Goals
            </label>
            <input
              type="text"
              value={goals}
              onChange={(e) => setGoals(e.target.value)}
              placeholder="e.g., Increase content production, Automate campaigns"
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Context (optional)
            </label>
            <textarea
              value={userContext}
              onChange={(e) => setUserContext(e.target.value)}
              placeholder="Tell us more about your needs..."
              rows={3}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
            />
          </div>

          <button
            onClick={getSuggestions}
            disabled={loading || !industry || !goals}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-lg font-medium hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Lightbulb className="w-5 h-5" />
                Get AI Suggestions
              </>
            )}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-purple-400" />
              <span className="text-white font-medium">
                {suggestions.length} Suggestions Found
              </span>
            </div>
            <button
              onClick={() => setShowSuggestions(false)}
              className="text-sm text-purple-400 hover:text-purple-300"
            >
              New Search
            </button>
          </div>

          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
            {suggestions.map((suggestion, index) => (
              <div
                key={index}
                className="bg-gray-700 rounded-lg p-4 border border-gray-600 hover:border-purple-500 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {getTypeIcon(suggestion.type)}
                    <div>
                      <h3 className="text-white font-semibold">
                        {suggestion.workflow.name}
                      </h3>
                      <p className="text-sm text-gray-400 mt-1">
                        {suggestion.workflow.description}
                      </p>
                    </div>
                  </div>
                  <div className={`text-sm font-medium ${getConfidenceColor(suggestion.confidence)}`}>
                    {(suggestion.confidence * 100).toFixed(0)}% match
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-400 mb-3">
                  <span className="flex items-center gap-1">
                    <Zap className="w-4 h-4" />
                    {suggestion.workflow.steps.length} steps
                  </span>
                  <span className="flex items-center gap-1">
                    <BarChart3 className="w-4 h-4" />
                    ${suggestion.workflow.estimated_cost.toFixed(2)}
                  </span>
                  <span className="flex items-center gap-1">
                    <TrendingUp className="w-4 h-4" />
                    {suggestion.workflow.execution_time}
                  </span>
                </div>

                <div className="bg-gray-800 rounded p-3 mb-3">
                  <p className="text-sm text-gray-300">
                    <span className="font-medium text-purple-400">Why this workflow: </span>
                    {suggestion.reasoning}
                  </p>
                </div>

                {onApplySuggestion && (
                  <button
                    onClick={() => onApplySuggestion(suggestion)}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg font-medium transition-colors"
                  >
                    Use This Workflow
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
