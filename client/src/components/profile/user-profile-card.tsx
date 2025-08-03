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
    <section className="mx-6 mt-6">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 border border-white/20">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <img
              src={user.profileImageUrl || `https://ui-avatars.com/api/?name=${user.firstName}+${user.lastName}&background=0A66C2&color=fff`}
              alt="User profile"
              className="w-16 h-16 rounded-2xl object-cover border-2 border-cyan-400/50"
            />
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-white"></div>
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-white text-lg">
              {user.firstName} {user.lastName}
            </h2>
            <p className="text-cyan-200 text-sm">{user.title || 'Professional'}</p>
            {user.location && (
              <div className="flex items-center space-x-1 mt-1">
                <MapPin className="w-3 h-3 text-cyan-300" />
                <span className="text-xs text-cyan-300">{user.location}</span>
              </div>
            )}
          </div>
          <Button className="bg-cyan-500 hover:bg-cyan-600 text-white rounded-xl" size="sm">
            <Edit className="w-4 h-4" />
          </Button>
        </div>
          
        {/* Skills Section */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-white">Skills</h3>
            <Button
              onClick={() => extractSkillsMutation.mutate()}
              disabled={extractSkillsMutation.isPending}
              className="bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-xs px-3 py-1"
            >
              <Sparkles className="w-3 h-3 mr-1" />
              {extractSkillsMutation.isPending ? 'AI...' : 'AI Extract'}
            </Button>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {user.skills && user.skills.length > 0 ? (
              user.skills.map((skill, index) => (
                <span key={index} className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                  {skill}
                </span>
              ))
            ) : (
              <p className="text-sm text-cyan-200">No skills added yet</p>
            )}
          </div>
        </div>

        {/* Wallet Address */}
        {user.walletAddress && (
          <div className="mt-4 p-3 bg-black/20 rounded-xl border border-white/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-cyan-200">Web3 Wallet</p>
                <p className="text-sm font-mono text-white">
                  {user.walletAddress.slice(0, 6)}...{user.walletAddress.slice(-4)}
                </p>
              </div>
              <Button
                onClick={copyWalletAddress}
                className="bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg"
                size="sm"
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
