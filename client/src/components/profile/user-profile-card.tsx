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
    <section className="px-6 -mt-8 relative z-10">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        {/* Executive Profile Header */}
        <div className="relative bg-gradient-to-r from-slate-100 to-slate-200 p-6">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <img
                src={user.profileImageUrl || `https://ui-avatars.com/api/?name=${user.firstName}+${user.lastName}&background=334155&color=fff`}
                alt="Executive profile"
                className="w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-lg"
              />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-3 border-white flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-slate-800 mb-1">
                {user.firstName} {user.lastName}
              </h2>
              <p className="text-slate-600 mb-2">{user.title || 'Executive Professional'}</p>
              {user.location && (
                <div className="flex items-center space-x-1">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span className="text-sm text-slate-500">{user.location}</span>
                </div>
              )}
            </div>
            <Button 
              className="bg-slate-800 hover:bg-slate-900 text-white rounded-xl px-4 py-2 shadow-lg"
              size="sm"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
          </div>
        </div>
        
        <div className="p-6">
          {/* Professional Metrics */}
          <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-slate-50 rounded-xl">
            <div className="text-center">
              <div className="text-lg font-semibold text-slate-800">245+</div>
              <div className="text-xs text-slate-500">Professional Network</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-slate-800">98%</div>
              <div className="text-xs text-slate-500">Profile Completeness</div>
            </div>
          </div>
          
          {/* Executive Skills Portfolio */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Core Competencies</h3>
              <Button
                onClick={() => extractSkillsMutation.mutate()}
                disabled={extractSkillsMutation.isPending}
                className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl px-3 py-1 text-xs shadow-lg"
                size="sm"
              >
                <Sparkles className="w-3 h-3 mr-1" />
                {extractSkillsMutation.isPending ? 'Analyzing...' : 'AI Analysis'}
              </Button>
            </div>
            
            <div className="space-y-2">
              {user.skills && user.skills.length > 0 ? (
                user.skills.slice(0, 6).map((skill, index) => (
                  <div key={index} className="flex items-center justify-between bg-slate-50 rounded-lg p-3 border border-slate-200">
                    <span className="text-sm font-medium text-slate-700">{skill}</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-16 h-2 bg-slate-200 rounded-full">
                        <div className="w-3/4 h-2 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full"></div>
                      </div>
                      <span className="text-xs text-slate-500">Expert</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-4">
                  <p className="text-slate-500 mb-2">Enhance your professional profile</p>
                  <Button 
                    onClick={() => extractSkillsMutation.mutate()}
                    className="bg-slate-800 text-white rounded-xl px-4 py-2"
                  >
                    Add Skills
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Web3 Credentials */}
          {user.walletAddress && (
            <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-indigo-800 mb-1">Blockchain Credentials</p>
                  <p className="text-sm font-mono text-indigo-600">
                    {user.walletAddress.slice(0, 8)}...{user.walletAddress.slice(-6)}
                  </p>
                </div>
                <Button
                  onClick={copyWalletAddress}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl p-2 shadow-lg"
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
