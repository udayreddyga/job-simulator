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
    <section className="mx-3 mt-3">
      <div className="bg-gradient-to-r from-purple-600 to-pink-500 rounded-xl p-3">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="font-bold text-sm text-white">AI Matching</h3>
            <p className="text-pink-100 text-xs">Smart recommendations</p>
          </div>
          <div className="bg-white/20 p-1.5 rounded-lg">
            <Bot className="w-4 h-4 text-white" />
          </div>
        </div>
        
        <div className="bg-black/20 rounded-lg p-2 mb-2">
          <div className="flex items-center justify-between mb-1">
            <span className="text-white text-xs">Profile Score</span>
            <span className="text-sm font-bold text-white">{profileScore}%</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-1.5 mb-1">
            <div 
              className="bg-gradient-to-r from-cyan-400 to-green-400 h-1.5 rounded-full transition-all duration-500" 
              style={{ width: `${profileScore}%` }}
            ></div>
          </div>
          <div className="flex items-center text-pink-100 text-xs">
            <TrendingUp className="w-3 h-3 mr-1" />
            {profileScore >= 80 ? 'Excellent!' :
             profileScore >= 60 ? 'Add skills' :
             'Complete profile'}
          </div>
        </div>
          
        <Button
          onClick={findMatches}
          disabled={isLoading}
          className="w-full bg-white text-purple-600 font-bold py-2 rounded-lg text-xs hover:bg-gray-100"
        >
          {isLoading ? (
            <div className="flex items-center justify-center">
              <div className="w-3 h-3 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mr-1"></div>
              Finding...
            </div>
          ) : (
            'Find Matches'
          )}
        </Button>
      </div>
    </section>
  );
}
