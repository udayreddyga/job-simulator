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
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        {/* Cover photo area */}
        <div className="h-16 bg-gradient-to-r from-blue-600 to-blue-700 rounded-t-lg relative">
          <div className="absolute -bottom-8 left-4">
            <img
              src={user.profileImageUrl || `https://ui-avatars.com/api/?name=${user.firstName}+${user.lastName}&background=0A66C2&color=fff`}
              alt="User profile"
              className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-lg"
            />
          </div>
        </div>
        
        <div className="pt-10 pb-4 px-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-gray-900">
                {user.firstName} {user.lastName}
              </h2>
              <p className="text-sm text-gray-600 mt-1">{user.title || 'Professional'}</p>
              {user.location && (
                <div className="flex items-center space-x-1 mt-1">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-500">{user.location}</span>
                </div>
              )}
            </div>
            <Button variant="outline" size="sm" className="ml-3">
              <Edit className="w-4 h-4 mr-1" />
              Edit
            </Button>
          </div>
          
          {/* LinkedIn-style connections */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Connections</span>
              <span className="text-blue-600 font-medium">245+ connections</span>
            </div>
          </div>

          {/* Skills */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-gray-900">Skills</h3>
              <Button
                onClick={() => extractSkillsMutation.mutate()}
                disabled={extractSkillsMutation.isPending}
                variant="outline"
                size="sm"
                className="text-xs"
              >
                <Sparkles className="w-3 h-3 mr-1" />
                {extractSkillsMutation.isPending ? 'Extracting...' : 'AI Extract'}
              </Button>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {user.skills && user.skills.length > 0 ? (
                user.skills.slice(0, 5).map((skill, index) => (
                  <span key={index} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs border border-blue-200">
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-sm text-gray-500">Add skills to improve your profile</p>
              )}
              {user.skills && user.skills.length > 5 && (
                <button className="text-blue-600 text-xs font-medium hover:underline">
                  +{user.skills.length - 5} more
                </button>
              )}
            </div>
          </div>

          {/* Wallet */}
          {user.walletAddress && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-700 mb-1">Web3 Wallet</p>
                  <p className="text-sm font-mono text-gray-900">
                    {user.walletAddress.slice(0, 6)}...{user.walletAddress.slice(-4)}
                  </p>
                </div>
                <Button
                  onClick={copyWalletAddress}
                  variant="outline"
                  size="sm"
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
