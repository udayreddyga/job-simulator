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
    <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="p-3">
        <div className="flex items-start space-x-3">
          {/* Company Logo */}
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
            {job.companyLogoUrl ? (
              <img
                src={job.companyLogoUrl}
                alt={`${job.company} logo`}
                className="w-8 h-8 rounded-lg object-cover"
              />
            ) : (
              <Building className="w-5 h-5 text-white" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-2">
              <div className="min-w-0 flex-1">
                <h4 className="font-semibold text-gray-900 truncate">{job.company || 'Company'}</h4>
                <div className="flex items-center space-x-2 text-xs text-gray-500">
                  <Clock className="w-3 h-3" />
                  <span>{getTimeAgo(job.createdAt || new Date().toISOString())}</span>
                </div>
              </div>
              <div className="flex items-center space-x-1">
                {job.paymentVerified && (
                  <Badge variant="default" className="bg-green-100 text-green-800 text-xs">
                    Verified
                  </Badge>
                )}
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                  Hiring
                </span>
              </div>
            </div>

            <div className="mb-3">
              <h3 className="font-semibold text-lg text-gray-900 mb-2">{job.title}</h3>
              <p className="text-gray-600 text-sm line-clamp-3 mb-3">
                {job.description}
              </p>

              {/* Skills */}
              {job.skills && job.skills.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {job.skills.slice(0, 4).map((skill, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                  {job.skills.length > 4 && (
                    <Badge variant="outline" className="text-xs">
                      +{job.skills.length - 4} more
                    </Badge>
                  )}
                </div>
              )}

              {/* Job Details */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  {job.budget && (
                    <div className="flex items-center">
                      <DollarSign className="w-4 h-4 mr-1" />
                      <span>{formatSalary(job.budget)}</span>
                    </div>
                  )}
                  {job.location && (
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span>{job.location}</span>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    onClick={() => applyMutation.mutate()}
                    disabled={applyMutation.isPending}
                    className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg text-sm font-medium"
                    size="sm"
                  >
                    {applyMutation.isPending ? 'Applying...' : 'Apply Now'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggleBookmark}
                    className="h-8 w-8"
                  >
                    <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current text-primary' : 'text-gray-400'}`} />
                  </Button>
                </div>
              </div>

              {/* Social Actions (for feed view) */}
              {showSocialActions && (
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                  <div className="flex items-center space-x-4">
                    <button 
                      onClick={handleLike}
                      className="flex items-center space-x-1 text-gray-500 hover:text-primary transition-colors"
                    >
                      <Heart className="w-4 h-4" />
                      <span className="text-sm">{likes}</span>
                    </button>
                    <button className="flex items-center space-x-1 text-gray-500 hover:text-primary transition-colors">
                      <MessageCircle className="w-4 h-4" />
                      <span className="text-sm">{comments}</span>
                    </button>
                    <button 
                      onClick={handleShare}
                      className="flex items-center space-x-1 text-gray-500 hover:text-primary transition-colors"
                    >
                      <Share className="w-4 h-4" />
                      <span className="text-sm">Share</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
