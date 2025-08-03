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
    <section className="mx-4 mt-4">
      <Card className="shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            <img
              src={user.profileImageUrl || `https://ui-avatars.com/api/?name=${user.firstName}+${user.lastName}&background=0A66C2&color=fff`}
              alt="User profile"
              className="w-12 h-12 rounded-full object-cover"
            />
            <div className="flex-1 min-w-0">
              <h2 className="font-semibold text-gray-900 truncate">
                {user.firstName} {user.lastName}
              </h2>
              <p className="text-sm text-gray-600 truncate">{user.title || 'Professional'}</p>
              {user.location && (
                <div className="flex items-center space-x-1 mt-1">
                  <MapPin className="w-3 h-3 text-gray-400" />
                  <span className="text-xs text-gray-500 truncate">{user.location}</span>
                </div>
              )}
            </div>
            <Button variant="ghost" size="sm">
              <Edit className="w-4 h-4" />
            </Button>
          </div>
          
          {/* Skills Section */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-700">Skills</h3>
              <Button
                variant="ghost"
              size="sm"
              onClick={() => extractSkillsMutation.mutate()}
              disabled={extractSkillsMutation.isPending}
              className="text-xs text-accent font-medium hover:text-accent/80"
            >
              <Sparkles className="w-3 h-3 mr-1" />
              {extractSkillsMutation.isPending ? 'Extracting...' : 'AI Extract'}
            </Button>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {user.skills && user.skills.length > 0 ? (
              user.skills.map((skill, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {skill}
                </Badge>
              ))
            ) : (
              <p className="text-sm text-gray-500">No skills added yet</p>
            )}
          </div>
        </div>

        {/* Wallet Address */}
        {user.walletAddress && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Wallet Address</p>
                <p className="text-sm font-mono text-gray-800">
                  {user.walletAddress.slice(0, 6)}...{user.walletAddress.slice(-4)}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={copyWalletAddress}
                className="h-8 w-8"
              >
                <Copy className="w-4 h-4 text-gray-400" />
              </Button>
            </div>
          </div>
        )}
        </CardContent>
      </Card>
    </section>
  );
}
