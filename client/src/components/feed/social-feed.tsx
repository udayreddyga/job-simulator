import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import JobCard from "@/components/jobs/job-card";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, MessageCircle, Share, UserPlus, MapPin, Building } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Post, Job } from "@shared/schema";

interface SocialFeedProps {
  filter: 'all' | 'jobs' | 'network';
  onFilterChange: (filter: 'all' | 'jobs' | 'network') => void;
}

interface FeedPost extends Post {
  author?: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    title?: string;
    profileImageUrl?: string;
    location?: string;
  };
  job?: Job & {
    author?: {
      company?: string;
    };
  };
}

export default function SocialFeed({ filter, onFilterChange }: SocialFeedProps) {
  const { toast } = useToast();
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());

  const { data: posts, isLoading, error } = useQuery({
    queryKey: ['/api/feed', filter],
    queryFn: async () => {
      const type = filter === 'all' ? '' : filter === 'jobs' ? 'jobs' : 'network';
      return fetch(`/api/feed${type ? `?type=${type}` : ''}`).then(res => res.json());
    },
    staleTime: 30000, // 30 seconds
  });

  const { data: jobs } = useQuery({
    queryKey: ['/api/jobs'],
    enabled: filter === 'all' || filter === 'jobs',
  });

  const handleLike = (postId: string) => {
    setLikedPosts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(postId)) {
        newSet.delete(postId);
        toast({
          title: "Unliked",
          description: "Post removed from likes",
        });
      } else {
        newSet.add(postId);
        toast({
          title: "Liked!",
          description: "Post added to your likes",
        });
      }
      return newSet;
    });
  };

  const handleShare = (content: string) => {
    if (navigator.share) {
      navigator.share({
        title: 'JobChain Post',
        text: content,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(`${content}\n\n${window.location.href}`);
      toast({
        title: "Link copied!",
        description: "Post content copied to clipboard",
      });
    }
  };

  const handleConnect = (userId: string, name: string) => {
    toast({
      title: "Connection request sent!",
      description: `Sent connection request to ${name}`,
    });
  };

  const formatTimeAgo = (date: string) => {
    const now = new Date();
    const postDate = new Date(date);
    const diffInHours = Math.floor((now.getTime() - postDate.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    const diffInWeeks = Math.floor(diffInDays / 7);
    return `${diffInWeeks}w ago`;
  };

  if (error) {
    return (
      <section className="mt-4 px-4">
        <div className="text-center py-8">
          <p className="text-gray-600">Failed to load feed</p>
          <p className="text-sm text-gray-500 mt-1">Please try again later</p>
        </div>
      </section>
    );
  }

  return (
    <section className="mt-6">
      {/* Executive Content Filters */}
      <div className="px-6 mb-6">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="flex">
            <Button
              onClick={() => onFilterChange('all')}
              className={`flex-1 py-4 text-sm font-semibold transition-all duration-300 ${
                filter === 'all' 
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-700 text-white shadow-lg' 
                  : 'bg-white text-slate-600 hover:bg-slate-50'
              }`}
              variant="ghost"
            >
              Executive Feed
            </Button>
            <Button
              onClick={() => onFilterChange('jobs')}
              className={`flex-1 py-4 text-sm font-semibold transition-all duration-300 ${
                filter === 'jobs' 
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-700 text-white shadow-lg' 
                  : 'bg-white text-slate-600 hover:bg-slate-50'
              }`}
              variant="ghost"
            >
              Opportunities
            </Button>
            <Button
              onClick={() => onFilterChange('network')}
              className={`flex-1 py-4 text-sm font-semibold transition-all duration-300 ${
                filter === 'network' 
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-700 text-white shadow-lg' 
                  : 'bg-white text-slate-600 hover:bg-slate-50'
              }`}
              variant="ghost"
            >
              Network
            </Button>
          </div>
        </div>
      </div>

      {/* Feed Content */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="px-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="mb-4">
                <CardContent className="p-4">
                  <div className="animate-pulse space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-4 bg-gray-200 rounded"></div>
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <>
            {/* Show jobs as cards when in jobs filter or all */}
            {(filter === 'all' || filter === 'jobs') && Array.isArray(jobs) ? jobs.map((job: Job) => (
              <JobCard key={`job-${job.id}`} job={job} showSocialActions={true} />
            )) : null}

            {/* Show network posts */}
            {Array.isArray(posts) ? posts.map((post: FeedPost) => {
              // Skip job posts when showing network filter
              if (filter === 'network' && post.type === 'job') return null;
              // Skip network posts when showing jobs filter
              if (filter === 'jobs' && post.type !== 'job') return null;

              const isLiked = likedPosts.has(post.id);
              
              return (
                <div key={post.id} className="mx-6 mb-6">
                  <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6 hover:shadow-2xl transition-all duration-300">
                    <div className="flex items-start space-x-4">
                      {/* Executive Avatar */}
                      <div className="relative">
                        <img
                          src={post.author?.profileImageUrl || `https://ui-avatars.com/api/?name=${post.author?.firstName}+${post.author?.lastName}&background=334155&color=fff`}
                          alt={`${post.author?.firstName} ${post.author?.lastName}`}
                          className="w-16 h-16 rounded-2xl object-cover border-3 border-slate-200 shadow-lg"
                        />
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white"></div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-3">
                          <div className="min-w-0 flex-1">
                            <h4 className="font-semibold text-slate-800 text-base mb-1">
                              {post.author?.firstName} {post.author?.lastName}
                            </h4>
                            <div className="flex items-center space-x-2 text-sm text-slate-500">
                              {post.author?.title && (
                                <>
                                  <span className="font-medium">{post.author.title}</span>
                                  {post.author?.location && <span>•</span>}
                                </>
                              )}
                              {post.author?.location && (
                                <div className="flex items-center">
                                  <MapPin className="w-4 h-4 mr-1" />
                                  {post.author.location}
                                </div>
                              )}
                              <span>• {formatTimeAgo(typeof post.createdAt === 'string' ? post.createdAt : new Date().toISOString())}</span>
                            </div>
                          </div>
                          <Button
                            onClick={() => handleConnect(post.authorId, `${post.author?.firstName} ${post.author?.lastName}`)}
                            className="bg-gradient-to-r from-indigo-600 to-purple-700 hover:from-indigo-700 hover:to-purple-800 text-white rounded-xl px-4 py-2 shadow-lg transition-all duration-200"
                            size="sm"
                          >
                            <UserPlus className="w-4 h-4 mr-2" />
                            Connect
                          </Button>
                        </div>

                        <div className="mb-4">
                          <p className="text-slate-700 leading-relaxed">{post.content}</p>
                        </div>

                        {/* Executive Social Actions */}
                        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                          <div className="flex items-center space-x-8">
                            <button
                              onClick={() => handleLike(post.id)}
                              className={`flex items-center space-x-2 transition-colors ${
                                isLiked ? 'text-indigo-600' : 'text-slate-500 hover:text-indigo-600'
                              }`}
                            >
                              <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                              <span className="font-medium">Appreciate</span>
                            </button>
                            <button className="flex items-center space-x-2 text-slate-500 hover:text-indigo-600 transition-colors">
                              <MessageCircle className="w-5 h-5" />
                              <span className="font-medium">Discuss</span>
                            </button>
                            <button
                              onClick={() => handleShare(post.content)}
                              className="flex items-center space-x-2 text-slate-500 hover:text-indigo-600 transition-colors"
                            >
                              <Share className="w-5 h-5" />
                              <span className="font-medium">Share</span>
                            </button>
                          </div>
                          <div className="text-sm text-slate-500 font-medium">
                            {(post.likes || 0) + (isLiked ? 1 : 0)} appreciations • {post.comments || 0} discussions
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }) : null}

            {/* Empty States */}
            {(!Array.isArray(posts) || posts.length === 0) && (!Array.isArray(jobs) || jobs.length === 0) && !isLoading && (
              <div className="px-4">
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    {filter === 'jobs' ? (
                      <Building className="w-8 h-8 text-gray-400" />
                    ) : (
                      <MessageCircle className="w-8 h-8 text-gray-400" />
                    )}
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {filter === 'jobs' ? 'No jobs available' : 
                     filter === 'network' ? 'No network posts' : 'No posts yet'}
                  </h3>
                  <p className="text-gray-600 max-w-sm mx-auto">
                    {filter === 'jobs' ? 'Be the first to post a job opportunity!' :
                     filter === 'network' ? 'Connect with professionals and start conversations' :
                     'The feed will show jobs and network posts here'}
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
