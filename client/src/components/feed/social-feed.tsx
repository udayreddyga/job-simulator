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
      {/* Feed Filters */}
      <div className="px-6 mb-6">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-2 border border-white/20">
          <div className="flex space-x-1">
            <Button
              onClick={() => onFilterChange('all')}
              className={filter === 'all' ? 'bg-cyan-500 text-white shadow-lg' : 'bg-transparent text-white hover:bg-white/10'}
              size="sm"
            >
              All Feed
            </Button>
            <Button
              onClick={() => onFilterChange('jobs')}
              className={filter === 'jobs' ? 'bg-cyan-500 text-white shadow-lg' : 'bg-transparent text-white hover:bg-white/10'}
              size="sm"
            >
              Jobs
            </Button>
            <Button
              onClick={() => onFilterChange('network')}
              className={filter === 'network' ? 'bg-cyan-500 text-white shadow-lg' : 'bg-transparent text-white hover:bg-white/10'}
              size="sm"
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
                <div key={post.id} className="mx-6 mb-4">
                  <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 border border-white/20 shadow-xl">
                    <div className="flex items-start space-x-3">
                      {/* User Avatar */}
                      <div className="relative">
                        <img
                          src={post.author?.profileImageUrl || `https://ui-avatars.com/api/?name=${post.author?.firstName}+${post.author?.lastName}&background=0A66C2&color=fff`}
                          alt={`${post.author?.firstName} ${post.author?.lastName}`}
                          className="w-12 h-12 rounded-2xl object-cover border-2 border-cyan-400/50"
                        />
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-3">
                          <div className="min-w-0 flex-1">
                            <h4 className="font-bold text-white text-sm">
                              {post.author?.firstName} {post.author?.lastName}
                            </h4>
                            <div className="flex items-center space-x-2 text-xs text-cyan-200">
                              {post.author?.title && (
                                <>
                                  <span>{post.author.title}</span>
                                  {post.author?.location && <span>•</span>}
                                </>
                              )}
                              {post.author?.location && (
                                <div className="flex items-center">
                                  <MapPin className="w-3 h-3 mr-1" />
                                  {post.author.location}
                                </div>
                              )}
                              <span>• {formatTimeAgo(typeof post.createdAt === 'string' ? post.createdAt : new Date().toISOString())}</span>
                            </div>
                          </div>
                          <Button
                            onClick={() => handleConnect(post.authorId, `${post.author?.firstName} ${post.author?.lastName}`)}
                            className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-3 py-1 rounded-xl text-xs"
                            size="sm"
                          >
                            <UserPlus className="w-3 h-3 mr-1" />
                            Connect
                          </Button>
                        </div>

                        <div className="mb-4">
                          <p className="text-white/90 whitespace-pre-wrap leading-relaxed">{post.content}</p>
                        </div>

                        {/* Social Actions */}
                        <div className="flex items-center justify-between pt-3 border-t border-white/20">
                          <div className="flex items-center space-x-6">
                            <button
                              onClick={() => handleLike(post.id)}
                              className={`flex items-center space-x-2 transition-colors ${
                                isLiked ? 'text-pink-400' : 'text-white/70 hover:text-pink-400'
                              }`}
                            >
                              <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                              <span className="text-sm font-medium">{(post.likes || 0) + (isLiked ? 1 : 0)}</span>
                            </button>
                            <button className="flex items-center space-x-2 text-white/70 hover:text-cyan-400 transition-colors">
                              <MessageCircle className="w-5 h-5" />
                              <span className="text-sm font-medium">{post.comments || 0}</span>
                            </button>
                            <button
                              onClick={() => handleShare(post.content)}
                              className="flex items-center space-x-2 text-white/70 hover:text-green-400 transition-colors"
                            >
                              <Share className="w-5 h-5" />
                              <span className="text-sm font-medium">Share</span>
                            </button>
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
