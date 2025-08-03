import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building, MapPin, DollarSign, Clock, Bookmark, Heart, MessageCircle, Share } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Job } from "@shared/schema";

interface JobCardProps {
  job: Job;
  showSocialActions?: boolean;
}

export default function JobCard({ job, showSocialActions = false }: JobCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [likes, setLikes] = useState(0);
  const [comments, setComments] = useState(0);

  const applyMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest(`/api/jobs/${job.id}/apply`, {
        method: 'POST',
        body: JSON.stringify({
          coverLetter: "I'm interested in this position and believe I'm a great fit."
        }),
      });
      return response;
    },
    onSuccess: () => {
      toast({
        title: "Application submitted!",
        description: "Your application has been sent to the employer.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
    },
    onError: (error) => {
      toast({
        title: "Application failed",
        description: error.message || "Please try again later",
        variant: "destructive",
      });
    },
  });

  const toggleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    toast({
      title: isBookmarked ? "Removed from bookmarks" : "Added to bookmarks",
      description: isBookmarked ? "Job removed from your saved list" : "Job saved to your bookmarks",
    });
  };

  const handleLike = () => {
    setLikes(prev => prev + 1);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: job.title,
        text: `Check out this job: ${job.title} at ${job.company}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link copied!",
        description: "Job link copied to clipboard",
      });
    }
  };

  const formatSalary = (budget: string) => {
    if (!budget) return null;
    return budget.includes('$') ? budget : `$${budget}`;
  };

  const getTimeAgo = (date: string) => {
    const now = new Date();
    const jobDate = new Date(date);
    const diffInHours = Math.floor((now.getTime() - jobDate.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    const diffInWeeks = Math.floor(diffInDays / 7);
    return `${diffInWeeks}w ago`;
  };

  return (
    <div className="mx-4 mb-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <div className="p-4">
          <div className="flex items-start space-x-3">
            {/* Company Logo */}
            <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
              {job.companyLogoUrl ? (
                <img
                  src={job.companyLogoUrl}
                  alt={`${job.company} logo`}
                  className="w-12 h-12 rounded-lg object-cover"
                />
              ) : (
                <Building className="w-6 h-6 text-gray-400" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between mb-2">
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">{job.title}</h3>
                  <h4 className="text-gray-600 text-sm mb-1">{job.company || 'Company'}</h4>
                  <div className="flex items-center space-x-1 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    <span>{getTimeAgo(typeof job.createdAt === 'string' ? job.createdAt : new Date().toISOString())}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {job.paymentVerified && (
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                      ✓ Verified
                    </span>
                  )}
                  <Button
                    onClick={toggleBookmark}
                    variant="ghost"
                    size="sm"
                    className="p-1"
                  >
                    <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current text-purple-600' : 'text-gray-400'}`} />
                  </Button>
                </div>
              </div>

              <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                {job.description}
              </p>

              {/* Job Details */}
              <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
                {job.location && (
                  <div className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span>{job.location}</span>
                  </div>
                )}
                {job.budget && (
                  <div className="flex items-center">
                    <DollarSign className="w-4 h-4 mr-1" />
                    <span>{formatSalary(job.budget)}</span>
                  </div>
                )}
              </div>

              {/* Skills */}
              {job.skills && job.skills.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-4">
                  {job.skills.slice(0, 3).map((skill, index) => (
                    <span key={index} className="bg-purple-50 text-purple-700 px-2 py-1 rounded-full text-xs border border-purple-200">
                      {skill}
                    </span>
                  ))}
                  {job.skills.length > 3 && (
                    <span className="text-gray-500 text-xs">
                      +{job.skills.length - 3} more
                    </span>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                <Button
                  onClick={() => applyMutation.mutate()}
                  disabled={applyMutation.isPending}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-4 py-2 rounded-lg font-medium"
                >
                  {applyMutation.isPending ? 'Applying...' : 'Apply Now'}
                </Button>

                {/* Social Actions (for feed view) */}
                {showSocialActions && (
                  <div className="flex items-center space-x-4">
                    <button 
                      onClick={handleLike}
                      className="flex items-center space-x-1 text-gray-500 hover:text-purple-600 transition-colors"
                    >
                      <Heart className="w-4 h-4" />
                      <span className="text-sm">{likes}</span>
                    </button>
                    <button className="flex items-center space-x-1 text-gray-500 hover:text-purple-600 transition-colors">
                      <MessageCircle className="w-4 h-4" />
                      <span className="text-sm">{comments}</span>
                    </button>
                    <button 
                      onClick={handleShare}
                      className="flex items-center space-x-1 text-gray-500 hover:text-purple-600 transition-colors"
                    >
                      <Share className="w-4 h-4" />
                      <span className="text-sm">Share</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
