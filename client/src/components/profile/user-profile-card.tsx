import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, MapPin, Copy, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function UserProfileCard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const extractSkillsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('/api/ai/extract-skills', {
        method: 'POST',
        body: JSON.stringify({
          text: user?.bio || `${user?.title} with experience in technology`,
        }),
      });
      return response;
    },
    onSuccess: (data) => {
      if (data.skills && data.skills.length > 0) {
        toast({
          title: "Skills extracted!",
          description: `Found ${data.skills.length} skills using AI`,
        });
        // TODO: Update user profile with extracted skills
      }
    },
    onError: () => {
      toast({
        title: "Failed to extract skills",
        description: "Please try again later",
        variant: "destructive",
      });
    },
  });

  const copyWalletAddress = () => {
    if (user?.walletAddress) {
      navigator.clipboard.writeText(user.walletAddress);
      toast({
        title: "Copied!",
        description: "Wallet address copied to clipboard",
      });
    }
  };

  if (!user) {
    return (
      <div className="p-4">
        <Card>
          <CardContent className="p-6">
            <div className="animate-pulse space-y-4">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <section className="px-4 mt-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Profile Header */}
        <div className="p-4">
          <div className="flex items-center space-x-3">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
              UR
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-gray-900">
                {user.firstName} {user.lastName}
              </h2>
              <p className="text-gray-600 text-sm">{user.title || 'Full Stack Developer & Web3 Enthusiast'}</p>
              {user.location && (
                <div className="flex items-center space-x-1 mt-1">
                  <MapPin className="w-3 h-3 text-gray-400" />
                  <span className="text-xs text-gray-500">{user.location}</span>
                </div>
              )}
            </div>
          </div>
          
          {/* Profile Stats */}
          <div className="grid grid-cols-3 gap-4 mt-4 text-center">
            <div>
              <div className="text-lg font-bold text-gray-900">0</div>
              <div className="text-xs text-gray-500">Job Posted</div>
            </div>
            <div>
              <div className="text-lg font-bold text-gray-900">0</div>
              <div className="text-xs text-gray-500">Applications</div>
            </div>
            <div>
              <div className="text-lg font-bold text-gray-900">5</div>
              <div className="text-xs text-gray-500">Connections</div>
            </div>
          </div>
        </div>
          
        
        {/* Skills Section */}
        <div className="border-t border-gray-100 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900">Skills</h3>
            <Button
              onClick={() => extractSkillsMutation.mutate()}
              disabled={extractSkillsMutation.isPending}
              className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg px-3 py-1 text-xs"
              size="sm"
            >
              <Sparkles className="w-3 h-3 mr-1" />
              {extractSkillsMutation.isPending ? 'AI...' : 'AI Extract'}
            </Button>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {user.skills && user.skills.length > 0 ? (
              user.skills.slice(0, 4).map((skill, index) => (
                <span key={index} className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-xs border border-purple-200">
                  {skill}
                </span>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No skills added yet</p>
            )}
            {user.skills && user.skills.length > 4 && (
              <span className="text-purple-600 text-xs font-medium">
                +{user.skills.length - 4} more
              </span>
            )}
          </div>
        </div>

        {/* Wallet Section */}
        {user.walletAddress && (
          <div className="border-t border-gray-100 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">Web3 Wallet</p>
                <p className="text-xs font-mono text-gray-500 mt-1">
                  {user.walletAddress.slice(0, 6)}...{user.walletAddress.slice(-4)}
                </p>
              </div>
              <Button
                onClick={copyWalletAddress}
                variant="outline"
                size="sm"
                className="rounded-lg"
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
