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
    <section className="mx-6 mt-6">
      <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-red-500 rounded-2xl p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-xl text-white">AI Matching</h3>
            <p className="text-pink-100 text-sm">Powered by advanced algorithms</p>
          </div>
          <div className="bg-white/20 p-3 rounded-xl">
            <Bot className="w-8 h-8 text-white" />
          </div>
        </div>
        
        <div className="bg-black/20 backdrop-blur-sm rounded-xl p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-white font-medium">Profile Strength</span>
            <span className="text-2xl font-bold text-white">{profileScore}%</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2 mb-3">
            <div 
              className="bg-gradient-to-r from-cyan-400 to-green-400 h-2 rounded-full transition-all duration-500" 
              style={{ width: `${profileScore}%` }}
            ></div>
          </div>
          <div className="flex items-center text-pink-100 text-sm">
            <TrendingUp className="w-4 h-4 mr-2" />
            {profileScore >= 80 ? 'Excellent match potential!' :
             profileScore >= 60 ? 'Add skills to improve matches' :
             'Complete profile for better results'}
          </div>
        </div>
          
        <Button
          onClick={findMatches}
          disabled={isLoading}
          className="w-full bg-white text-purple-600 font-bold py-3 rounded-xl text-sm hover:bg-gray-100 shadow-lg"
        >
          {isLoading ? (
            <div className="flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mr-2"></div>
              Finding Perfect Matches...
            </div>
          ) : (
            'Discover My Matches'
          )}
        </Button>
      </div>
    </section>
  );
}
