import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { 
  Palette, 
  Sparkles, 
  TrendingUp, 
  Eye, 
  Layout,
  Users,
  ChevronRight,
  Lightbulb,
  Target,
  Zap
} from 'lucide-react';

interface DesignSuggestion {
  id: string;
  category: 'layout' | 'color' | 'typography' | 'ux' | 'accessibility' | 'performance';
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  effort: 'easy' | 'moderate' | 'complex';
  reasoning: string;
  priority: number;
}

interface AnalysisResult {
  overallScore: number;
  suggestions: DesignSuggestion[];
  trends: string[];
  userExperienceIssues: string[];
}

export default function DesignSuggestionWidget() {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [expandedSuggestion, setExpandedSuggestion] = useState<string | null>(null);
  const { toast } = useToast();

  const analyzeDesignMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('/api/ai/design-analysis', {
        method: 'POST',
        body: JSON.stringify({
          currentPage: window.location.pathname,
          userAgent: navigator.userAgent,
          screenWidth: window.screen.width,
          screenHeight: window.screen.height,
          timestamp: new Date().toISOString()
        })
      });
      return response;
    },
    onSuccess: (data: AnalysisResult) => {
      setAnalysisResult(data);
      toast({
        title: "Design Analysis Complete",
        description: `Found ${data.suggestions.length} improvement suggestions`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Analysis Failed",
        description: error.message || "Unable to analyze design. Please try again.",
        variant: "destructive",
      });
    }
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'layout': return <Layout className="w-4 h-4" />;
      case 'color': return <Palette className="w-4 h-4" />;
      case 'typography': return <Target className="w-4 h-4" />;
      case 'ux': return <Users className="w-4 h-4" />;
      case 'accessibility': return <Eye className="w-4 h-4" />;
      case 'performance': return <Zap className="w-4 h-4" />;
      default: return <Lightbulb className="w-4 h-4" />;
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getEffortColor = (effort: string) => {
    switch (effort) {
      case 'complex': return 'text-purple-600 bg-purple-50';
      case 'moderate': return 'text-blue-600 bg-blue-50';
      case 'easy': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <section className="px-4 mt-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-2 rounded-lg">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">AI Design Assistant</h3>
                <p className="text-sm text-gray-600">Intelligent UI/UX recommendations</p>
              </div>
            </div>
            {analysisResult && (
              <div className="text-right">
                <div className="text-lg font-bold text-gray-900">{analysisResult.overallScore}%</div>
                <div className="text-xs text-gray-500">Design Score</div>
              </div>
            )}
          </div>

          <Button
            onClick={() => analyzeDesignMutation.mutate()}
            disabled={analyzeDesignMutation.isPending}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-2.5 rounded-xl font-medium"
          >
            {analyzeDesignMutation.isPending ? (
              <div className="flex items-center justify-center">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Analyzing Design...
              </div>
            ) : (
              <div className="flex items-center justify-center">
                <Eye className="w-4 h-4 mr-2" />
                Analyze Current Design
              </div>
            )}
          </Button>
        </div>

        {/* Analysis Results */}
        {analysisResult && (
          <div className="p-4">
            {/* Design Score */}
            <div className="mb-4 p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-purple-800">Overall Design Health</span>
                <span className="text-lg font-bold text-purple-900">{analysisResult.overallScore}%</span>
              </div>
              <div className="w-full bg-purple-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full transition-all duration-1000" 
                  style={{ width: `${analysisResult.overallScore}%` }}
                ></div>
              </div>
            </div>

            {/* Trending Insights */}
            {analysisResult.trends.length > 0 && (
              <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center mb-2">
                  <TrendingUp className="w-4 h-4 text-blue-600 mr-2" />
                  <span className="text-sm font-medium text-blue-800">Design Trends</span>
                </div>
                <div className="space-y-1">
                  {analysisResult.trends.map((trend, index) => (
                    <div key={index} className="text-xs text-blue-700">• {trend}</div>
                  ))}
                </div>
              </div>
            )}

            {/* Suggestions */}
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900 flex items-center">
                <Lightbulb className="w-4 h-4 mr-2" />
                Improvement Suggestions ({analysisResult.suggestions.length})
              </h4>
              
              {analysisResult.suggestions.map((suggestion) => (
                <div key={suggestion.id} className="border border-gray-200 rounded-lg overflow-hidden">
                  <div 
                    className="p-3 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => setExpandedSuggestion(
                      expandedSuggestion === suggestion.id ? null : suggestion.id
                    )}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3 flex-1">
                        <div className="bg-gray-100 p-1.5 rounded">
                          {getCategoryIcon(suggestion.category)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h5 className="font-medium text-gray-900 text-sm">{suggestion.title}</h5>
                          <p className="text-xs text-gray-600 mt-1 line-clamp-2">{suggestion.description}</p>
                          <div className="flex items-center space-x-2 mt-2">
                            <span className={`px-2 py-0.5 rounded text-xs font-medium border ${getImpactColor(suggestion.impact)}`}>
                              {suggestion.impact} impact
                            </span>
                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${getEffortColor(suggestion.effort)}`}>
                              {suggestion.effort}
                            </span>
                          </div>
                        </div>
                      </div>
                      <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${
                        expandedSuggestion === suggestion.id ? 'rotate-90' : ''
                      }`} />
                    </div>
                  </div>
                  
                  {expandedSuggestion === suggestion.id && (
                    <div className="px-3 pb-3 border-t border-gray-100 bg-gray-50">
                      <div className="pt-3">
                        <h6 className="text-xs font-medium text-gray-700 mb-1">Why this matters:</h6>
                        <p className="text-xs text-gray-600 leading-relaxed">{suggestion.reasoning}</p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* UX Issues */}
            {analysisResult.userExperienceIssues.length > 0 && (
              <div className="mt-4 p-3 bg-orange-50 rounded-lg border border-orange-200">
                <div className="flex items-center mb-2">
                  <Users className="w-4 h-4 text-orange-600 mr-2" />
                  <span className="text-sm font-medium text-orange-800">User Experience Issues</span>
                </div>
                <div className="space-y-1">
                  {analysisResult.userExperienceIssues.map((issue, index) => (
                    <div key={index} className="text-xs text-orange-700">• {issue}</div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}