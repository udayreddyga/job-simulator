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
    <div className="mx-6 mb-4">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300">
        <div className="flex items-start space-x-4">
          {/* Company Logo */}
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center flex-shrink-0 shadow-lg">
            {job.companyLogoUrl ? (
              <img
                src={job.companyLogoUrl}
                alt={`${job.company} logo`}
                className="w-12 h-12 rounded-2xl object-cover"
              />
            ) : (
              <Building className="w-6 h-6 text-white" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-3">
              <div className="min-w-0 flex-1">
                <h4 className="font-bold text-white text-lg">{job.company || 'Company'}</h4>
                <div className="flex items-center space-x-2 text-xs text-cyan-200">
                  <Clock className="w-3 h-3" />
                  <span>{getTimeAgo(job.createdAt || new Date().toISOString())}</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {job.paymentVerified && (
                  <span className="bg-green-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                    ✓ Verified
                  </span>
                )}
                <span className="bg-gradient-to-r from-green-400 to-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                  HIRING NOW
                </span>
              </div>
            </div>

            <div className="mb-4">
              <h3 className="font-bold text-white text-xl mb-2">{job.title}</h3>
              <p className="text-white/80 text-sm leading-relaxed mb-4">
                {job.description}
              </p>

              {/* Skills */}
              {job.skills && job.skills.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {job.skills.slice(0, 4).map((skill, index) => (
                    <span key={index} className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                      {skill}
                    </span>
                  ))}
                  {job.skills.length > 4 && (
                    <span className="bg-white/20 text-white px-3 py-1 rounded-full text-xs font-medium">
                      +{job.skills.length - 4} more
                    </span>
                  )}
                </div>
              )}

              {/* Job Details */}
              <div className="flex items-center justify-between pt-4 border-t border-white/20">
                <div className="flex items-center space-x-4 text-sm text-cyan-200">
                  {job.budget && (
                    <div className="flex items-center">
                      <DollarSign className="w-4 h-4 mr-1" />
                      <span className="font-semibold">{formatSalary(job.budget)}</span>
                    </div>
                  )}
                  {job.location && (
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span>{job.location}</span>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center space-x-3">
                  <Button
                    onClick={() => applyMutation.mutate()}
                    disabled={applyMutation.isPending}
                    className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-lg"
                  >
                    {applyMutation.isPending ? 'Applying...' : 'Apply Now'}
                  </Button>
                  <Button
                    onClick={toggleBookmark}
                    className="bg-white/20 hover:bg-white/30 text-white rounded-xl p-2"
                  >
                    <Bookmark className={`w-5 h-5 ${isBookmarked ? 'fill-current text-yellow-400' : ''}`} />
                  </Button>
                </div>
              </div>

              {/* Social Actions (for feed view) */}
              {showSocialActions && (
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/20">
                  <div className="flex items-center space-x-6">
                    <button 
                      onClick={handleLike}
                      className="flex items-center space-x-2 text-white/70 hover:text-pink-400 transition-colors"
                    >
                      <Heart className="w-5 h-5" />
                      <span className="text-sm font-medium">{likes}</span>
                    </button>
                    <button className="flex items-center space-x-2 text-white/70 hover:text-cyan-400 transition-colors">
                      <MessageCircle className="w-5 h-5" />
                      <span className="text-sm font-medium">{comments}</span>
                    </button>
                    <button 
                      onClick={handleShare}
                      className="flex items-center space-x-2 text-white/70 hover:text-green-400 transition-colors"
                    >
                      <Share className="w-5 h-5" />
                      <span className="text-sm font-medium">Share</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
