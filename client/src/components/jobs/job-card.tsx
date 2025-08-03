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
    <div className="mx-6 mb-6">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 hover:shadow-2xl transition-all duration-300 overflow-hidden">
        <div className="p-6">
          <div className="flex items-start space-x-4">
            {/* Executive Company Logo */}
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center flex-shrink-0 border-2 border-slate-200 shadow-lg">
              {job.companyLogoUrl ? (
                <img
                  src={job.companyLogoUrl}
                  alt={`${job.company} logo`}
                  className="w-16 h-16 rounded-2xl object-cover"
                />
              ) : (
                <Building className="w-8 h-8 text-slate-500" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between mb-3">
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-semibold text-slate-800 mb-1">{job.title}</h3>
                  <h4 className="text-slate-600 mb-2 font-medium">{job.company || 'Executive Firm'}</h4>
                  <div className="flex items-center space-x-2 text-sm text-slate-500">
                    <Clock className="w-4 h-4" />
                    <span>{getTimeAgo(job.createdAt || new Date().toISOString())}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-3 ml-4">
                  {job.paymentVerified && (
                    <span className="bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-semibold border border-emerald-200">
                      ✓ Premium Verified
                    </span>
                  )}
                  <Button
                    onClick={toggleBookmark}
                    className="p-2 rounded-xl hover:bg-slate-100 transition-colors"
                    variant="ghost"
                    size="sm"
                  >
                    <Bookmark className={`w-5 h-5 ${isBookmarked ? 'fill-current text-indigo-600' : 'text-slate-400'}`} />
                  </Button>
                </div>
              </div>

              <p className="text-slate-600 leading-relaxed mb-4">
                {job.description}
              </p>

              {/* Executive Job Details */}
              <div className="grid grid-cols-2 gap-4 mb-4 p-4 bg-slate-50 rounded-xl">
                {job.location && (
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span className="text-sm text-slate-600 font-medium">{job.location}</span>
                  </div>
                )}
                {job.budget && (
                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-4 h-4 text-slate-400" />
                    <span className="text-sm text-slate-600 font-semibold">{formatSalary(job.budget)}</span>
                  </div>
                )}
              </div>

              {/* Executive Skills Requirements */}
              {job.skills && job.skills.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">Key Competencies Required</h4>
                  <div className="flex flex-wrap gap-2">
                    {job.skills.slice(0, 4).map((skill, index) => (
                      <span key={index} className="bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 px-3 py-1.5 rounded-lg text-sm border border-indigo-200 font-medium">
                        {skill}
                      </span>
                    ))}
                    {job.skills.length > 4 && (
                      <span className="text-slate-500 text-sm font-medium bg-slate-100 px-3 py-1.5 rounded-lg">
                        +{job.skills.length - 4} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Executive Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                <Button
                  onClick={() => applyMutation.mutate()}
                  disabled={applyMutation.isPending}
                  className="bg-gradient-to-r from-indigo-600 to-purple-700 hover:from-indigo-700 hover:to-purple-800 text-white px-6 py-3 rounded-xl font-semibold shadow-lg transition-all duration-200"
                >
                  {applyMutation.isPending ? 'Submitting Application...' : 'Submit Application'}
                </Button>

                {/* Executive Social Actions (for feed view) */}
                {showSocialActions && (
                  <div className="flex items-center space-x-6">
                    <button 
                      onClick={handleLike}
                      className="flex items-center space-x-2 text-slate-500 hover:text-indigo-600 transition-colors"
                    >
                      <Heart className="w-5 h-5" />
                      <span className="font-medium">{likes}</span>
                    </button>
                    <button className="flex items-center space-x-2 text-slate-500 hover:text-indigo-600 transition-colors">
                      <MessageCircle className="w-5 h-5" />
                      <span className="font-medium">{comments}</span>
                    </button>
                    <button 
                      onClick={handleShare}
                      className="flex items-center space-x-2 text-slate-500 hover:text-indigo-600 transition-colors"
                    >
                      <Share className="w-5 h-5" />
                      <span className="font-medium">Share</span>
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
