import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Bot, TrendingUp, Target } from "lucide-react";

export default function AIJobMatching() {
  const { user } = useAuth();
  const [showRecommendations, setShowRecommendations] = useState(false);

  // Get AI job recommendations
  const { data: recommendations, isLoading } = useQuery({
    queryKey: ['/api/ai/job-recommendations'],
    enabled: showRecommendations && !!user,
  });

  // Calculate a mock profile completeness score
  const profileScore = user ? (
    (user.firstName ? 20 : 0) +
    (user.lastName ? 20 : 0) +
    (user.title ? 15 : 0) +
    (user.bio ? 15 : 0) +
    (user.skills && user.skills.length > 0 ? 20 : 0) +
    (user.walletAddress ? 10 : 0)
  ) : 0;

  const findMatches = () => {
    setShowRecommendations(true);
  };

  if (showRecommendations && recommendations) {
    return (
      <section className="mx-4 mt-4">
        <Card className="bg-gradient-to-r from-accent to-blue-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-semibold">AI Job Matches</h3>
                <p className="text-xs opacity-90">Found {Array.isArray(recommendations) ? recommendations.length : 0} recommendations</p>
              </div>
              <Bot className="text-2xl opacity-80" />
            </div>
            
            <div className="space-y-3">
              {Array.isArray(recommendations) ? recommendations.slice(0, 3).map((rec: any, index: number) => (
                <div key={index} className="bg-white bg-opacity-20 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Job Match #{index + 1}</span>
                    <span className="font-bold">{rec.score}%</span>
                  </div>
                  <div className="text-xs opacity-90 mb-2">
                    {rec.reasons.slice(0, 2).map((reason: string, i: number) => (
                      <div key={i} className="flex items-center mb-1">
                        <Target className="w-3 h-3 mr-1" />
                        {reason}
                      </div>
                    ))}
                  </div>
                  <Progress value={rec.score} className="h-2" />
                </div>
              )) : null}
              
              <Button 
                onClick={() => setShowRecommendations(false)}
                className="w-full bg-white text-accent font-medium py-2 rounded-lg text-sm hover:bg-gray-100"
              >
                View All Matches
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    );
  }

  return (
    <section className="px-6 mt-6">
      <div className="bg-gradient-to-br from-slate-900 to-indigo-900 rounded-2xl shadow-2xl p-6 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full blur-2xl"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-blue-500/20 to-cyan-500/20 rounded-full blur-2xl"></div>
        
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-white mb-1">AI Career Intelligence</h3>
              <p className="text-indigo-200">Advanced matching algorithms</p>
            </div>
            <div className="bg-white/20 backdrop-blur-sm p-3 rounded-2xl">
              <Bot className="w-6 h-6 text-white" />
            </div>
          </div>
          
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-indigo-200">Executive Profile Score</span>
              <span className="text-xl font-bold text-white">{profileScore}%</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-3 backdrop-blur-sm">
              <div 
                className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 h-3 rounded-full transition-all duration-1000 shadow-lg" 
                style={{ width: `${profileScore}%` }}
              ></div>
            </div>
            <div className="flex items-center mt-3 text-indigo-200">
              <TrendingUp className="w-4 h-4 mr-2" />
              <span className="text-sm">
                {profileScore >= 80 ? 'Outstanding executive presence - premium opportunities await' :
                 profileScore >= 60 ? 'Strong profile - enhance skills for C-level positions' :
                 'Optimize profile for executive-level opportunities'}
              </span>
            </div>
          </div>
            
          <Button
            onClick={findMatches}
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-3 rounded-xl font-semibold shadow-xl transition-all duration-200"
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                Analyzing Executive Opportunities...
              </div>
            ) : (
              'Discover Executive Opportunities'
            )}
          </Button>
        </div>
      </div>
    </section>
  );
}
