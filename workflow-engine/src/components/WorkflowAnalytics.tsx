import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, TrendingDown, AlertCircle, CheckCircle, Zap, Clock, DollarSign } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface WorkflowAnalyticsProps {
  workflowId: string;
  workflowName: string;
}

export function WorkflowAnalytics({ workflowId, workflowName }: WorkflowAnalyticsProps) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [workflowId]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-workflow-analyzer', {
        body: {
          workflowId,
          analysisType: 'comprehensive'
        }
      });

      if (error) throw error;
      setAnalytics(data);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-gray-800 rounded-lg p-8 border border-gray-700">
        <div className="flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
          <span className="ml-3 text-gray-400">Analyzing workflow performance...</span>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="bg-gray-800 rounded-lg p-8 border border-gray-700 text-center">
        <AlertCircle className="w-12 h-12 text-gray-500 mx-auto mb-3" />
        <p className="text-gray-400">No analytics data available</p>
      </div>
    );
  }

  const getHealthColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-400 bg-green-400/10 border-green-400/30';
      case 'good': return 'text-blue-400 bg-blue-400/10 border-blue-400/30';
      case 'fair': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30';
      default: return 'text-red-400 bg-red-400/10 border-red-400/30';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-red-500/50 bg-red-500/10';
      case 'medium': return 'border-yellow-500/50 bg-yellow-500/10';
      default: return 'border-blue-500/50 bg-blue-500/10';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">{workflowName}</h2>
            <p className="text-gray-400">Performance Analytics & Insights</p>
          </div>
          <div className={`px-4 py-2 rounded-lg border ${getHealthColor(analytics.health_status)}`}>
            <span className="font-medium capitalize">{analytics.health_status}</span>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gray-700 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <span className="text-sm text-gray-400">Success Rate</span>
            </div>
            <div className="text-2xl font-bold text-white">{analytics.success_rate}%</div>
          </div>

          <div className="bg-gray-700 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5 text-blue-400" />
              <span className="text-sm text-gray-400">Avg Time</span>
            </div>
            <div className="text-2xl font-bold text-white">{analytics.avg_execution_time}</div>
          </div>

          <div className="bg-gray-700 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-5 h-5 text-yellow-400" />
              <span className="text-sm text-gray-400">Avg Cost</span>
            </div>
            <div className="text-2xl font-bold text-white">{analytics.avg_cost}</div>
          </div>

          <div className="bg-gray-700 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-5 h-5 text-purple-400" />
              <span className="text-sm text-gray-400">Executions</span>
            </div>
            <div className="text-2xl font-bold text-white">{analytics.total_executions}</div>
          </div>
        </div>
      </div>

      {/* Optimization Score */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Optimization Score</h3>
          <span className="text-3xl font-bold text-purple-400">{analytics.optimization_score}/100</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-3">
          <div
            className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${analytics.optimization_score}%` }}
          />
        </div>
      </div>

      {/* Performance Trends */}
      {analytics.trends && analytics.trends.trend !== 'insufficient_data' && (
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">Performance Trends</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-700 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Success Rate Trend</span>
                {analytics.trends.success_rate_trend === 'improving' ? (
                  <TrendingUp className="w-5 h-5 text-green-400" />
                ) : analytics.trends.success_rate_trend === 'declining' ? (
                  <TrendingDown className="w-5 h-5 text-red-400" />
                ) : (
                  <div className="w-5 h-5" />
                )}
              </div>
              <div className="text-white font-medium capitalize">{analytics.trends.success_rate_trend}</div>
              <div className="text-xs text-gray-400 mt-1">
                Recent: {analytics.trends.recent_success_rate} | 
                Previous: {analytics.trends.older_success_rate}
              </div>
            </div>

            <div className="bg-gray-700 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Cost Trend</span>
                {analytics.trends.cost_trend === 'decreasing' ? (
                  <TrendingDown className="w-5 h-5 text-green-400" />
                ) : analytics.trends.cost_trend === 'increasing' ? (
                  <TrendingUp className="w-5 h-5 text-red-400" />
                ) : (
                  <div className="w-5 h-5" />
                )}
              </div>
              <div className="text-white font-medium capitalize">{analytics.trends.cost_trend}</div>
              <div className="text-xs text-gray-400 mt-1">
                Recent: {analytics.trends.recent_avg_cost} | 
                Previous: {analytics.trends.older_avg_cost}
              </div>
            </div>
          </div>
          <p className="text-sm text-gray-400 mt-4 p-3 bg-gray-700 rounded">
            {analytics.trends.interpretation}
          </p>
        </div>
      )}

      {/* Bottlenecks */}
      {analytics.bottlenecks && analytics.bottlenecks.length > 0 && (
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-yellow-400" />
            Bottlenecks Detected
          </h3>
          <div className="space-y-3">
            {analytics.bottlenecks.map((bottleneck: any, index: number) => (
              <div key={index} className="bg-gray-700 rounded-lg p-4 border border-yellow-500/30">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="text-white font-medium">{bottleneck.step_name}</div>
                    <div className="text-sm text-gray-400">{bottleneck.step_type}</div>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    bottleneck.severity === 'high' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {bottleneck.severity}
                  </span>
                </div>
                {bottleneck.avg_duration && (
                  <div className="text-sm text-gray-400 mb-2">
                    Average Duration: {bottleneck.avg_duration}
                  </div>
                )}
                {bottleneck.failure_rate && (
                  <div className="text-sm text-gray-400 mb-2">
                    Failure Rate: {bottleneck.failure_rate}
                  </div>
                )}
                <div className="text-sm text-gray-300 bg-gray-800 rounded p-2 mt-2">
                  <span className="text-blue-400 font-medium">Suggestion: </span>
                  {bottleneck.suggestion}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {analytics.recommendations && analytics.recommendations.length > 0 && (
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-purple-400" />
            AI Recommendations
          </h3>
          <div className="space-y-4">
            {analytics.recommendations.map((rec: any, index: number) => (
              <div key={index} className={`rounded-lg p-4 border ${getPriorityColor(rec.priority)}`}>
                <div className="flex items-start justify-between mb-2">
                  <h4 className="text-white font-semibold">{rec.title}</h4>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    rec.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                    rec.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-blue-500/20 text-blue-400'
                  }`}>
                    {rec.priority} priority
                  </span>
                </div>
                <p className="text-sm text-gray-300 mb-3">{rec.description}</p>
                <div className="space-y-1">
                  {rec.actions.map((action: string, actionIndex: number) => (
                    <div key={actionIndex} className="flex items-start gap-2 text-sm text-gray-400">
                      <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                      <span>{action}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-gray-700">
                  <span className="text-sm text-purple-400 font-medium">Expected Impact: </span>
                  <span className="text-sm text-gray-300">{rec.expected_impact}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cost Analysis */}
      {analytics.cost_analysis && analytics.cost_analysis.total_cost && (
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">Cost Analysis</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-700 rounded p-3">
              <div className="text-sm text-gray-400 mb-1">Total Cost</div>
              <div className="text-lg font-bold text-white">{analytics.cost_analysis.total_cost}</div>
            </div>
            <div className="bg-gray-700 rounded p-3">
              <div className="text-sm text-gray-400 mb-1">Average</div>
              <div className="text-lg font-bold text-white">{analytics.cost_analysis.avg_cost}</div>
            </div>
            <div className="bg-gray-700 rounded p-3">
              <div className="text-sm text-gray-400 mb-1">Min</div>
              <div className="text-lg font-bold text-white">{analytics.cost_analysis.min_cost}</div>
            </div>
            <div className="bg-gray-700 rounded p-3">
              <div className="text-sm text-gray-400 mb-1">Max</div>
              <div className="text-lg font-bold text-white">{analytics.cost_analysis.max_cost}</div>
            </div>
          </div>
          <div className="mt-4 p-3 bg-gray-700 rounded">
            <div className="text-sm text-gray-400 mb-1">
              Cost Variability: <span className="font-medium text-white capitalize">
                {analytics.cost_analysis.cost_variability}
              </span>
            </div>
            <p className="text-sm text-gray-300 mt-2">{analytics.cost_analysis.interpretation}</p>
          </div>
        </div>
      )}

      <button
        onClick={loadAnalytics}
        className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
      >
        <BarChart3 className="w-5 h-5" />
        Refresh Analytics
      </button>
    </div>
  );
}
