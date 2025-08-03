import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import MobileHeader from "@/components/layout/mobile-header";
import MobileBottomNav from "@/components/layout/mobile-bottom-nav";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Users, CheckCircle, UserPlus, MessageCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import JobPostModal from "@/components/jobs/job-post-modal";

// Demo profiles data - these would come from the API in a real app
const demoProfiles = [
  {
    id: 'demo-user-1',
    username: 'sarah_dev',
    firstName: 'Sarah',
    lastName: 'Johnson',
    title: 'Senior Full-Stack Developer',
    bio: 'Passionate full-stack developer with 5+ years of experience building scalable web applications. Expert in React, Node.js, and blockchain technologies.',
    location: 'San Francisco, CA',
    skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Web3', 'Solidity'],
    profileImageUrl: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=400&fit=crop&crop=face',
    isVerified: true,
    connections: 156,
    mutualConnections: 12,
    isConnected: true,
  },
  {
    id: 'demo-user-2',
    username: 'alex_blockchain',
    firstName: 'Alex',
    lastName: 'Chen',
    title: 'Blockchain Engineer',
    bio: 'Blockchain enthusiast and smart contract developer. Built multiple DeFi protocols and NFT marketplaces. Specializing in Ethereum, Solana, and cross-chain solutions.',
    location: 'Austin, TX',
    skills: ['Solidity', 'Web3', 'DeFi', 'Smart Contracts', 'React', 'Python'],
    profileImageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
    isVerified: true,
    connections: 89,
    mutualConnections: 8,
    isConnected: true,
  },
];

export default function Network() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showJobPostModal, setShowJobPostModal] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<{[key: string]: 'connected' | 'pending' | 'none'}>({
    'demo-user-1': 'connected',
    'demo-user-2': 'connected'
  });
  const { toast } = useToast();

  // Filter profiles based on search query
  const filteredProfiles = demoProfiles.filter(profile => 
    profile.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    profile.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    profile.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    profile.skills.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleConnect = (profileId: string, name: string) => {
    const currentStatus = connectionStatus[profileId] || 'none';
    
    if (currentStatus === 'none') {
      setConnectionStatus(prev => ({ ...prev, [profileId]: 'pending' }));
      toast({
        title: "Connection request sent!",
        description: `Sent connection request to ${name}`,
      });
    } else if (currentStatus === 'connected') {
      toast({
        title: "Already connected",
        description: `You are already connected with ${name}`,
      });
    }
  };

  const handleMessage = (name: string) => {
    toast({
      title: "Opening chat",
      description: `Starting conversation with ${name}`,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <MobileHeader unreadNotifications={0} />
      
      <main className="pb-20">
        {/* Search Header */}
        <div className="bg-white px-4 py-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Network</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search professionals..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Network Stats */}
        <div className="bg-white mx-4 mt-4 rounded-lg border border-gray-200">
          <div className="p-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-primary">{demoProfiles.reduce((sum, p) => sum + p.connections, 0)}</div>
                <div className="text-sm text-gray-600">Total Connections</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-secondary">{demoProfiles.length}</div>
                <div className="text-sm text-gray-600">Active Profiles</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-accent">{demoProfiles.reduce((sum, p) => sum + p.mutualConnections, 0)}</div>
                <div className="text-sm text-gray-600">Mutual Connections</div>
              </div>
            </div>
          </div>
        </div>

        {/* Professional Profiles */}
        <div className="mt-4 space-y-4">
          {filteredProfiles.length > 0 ? (
            filteredProfiles.map((profile) => {
              const status = connectionStatus[profile.id] || 'none';
              
              return (
                <Card key={profile.id} className="mx-4 bg-white border border-gray-200 hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4">
                      {/* Profile Image */}
                      <div className="relative flex-shrink-0">
                        <img
                          src={profile.profileImageUrl}
                          alt={`${profile.firstName} ${profile.lastName}`}
                          className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
                        />
                        {profile.isVerified && (
                          <CheckCircle className="absolute -bottom-1 -right-1 w-5 h-5 text-blue-500 bg-white rounded-full" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        {/* Name and Title */}
                        <div className="flex items-start justify-between mb-2">
                          <div className="min-w-0 flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                              {profile.firstName} {profile.lastName}
                              {profile.isVerified && (
                                <CheckCircle className="ml-2 w-4 h-4 text-blue-500" />
                              )}
                            </h3>
                            <p className="text-sm text-gray-600 mb-1">{profile.title}</p>
                            <div className="flex items-center text-xs text-gray-500 mb-2">
                              <MapPin className="w-3 h-3 mr-1" />
                              {profile.location}
                              <span className="mx-2">•</span>
                              <Users className="w-3 h-3 mr-1" />
                              {profile.connections} connections
                              {profile.mutualConnections > 0 && (
                                <>
                                  <span className="mx-2">•</span>
                                  <span className="text-primary font-medium">
                                    {profile.mutualConnections} mutual
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Bio */}
                        <p className="text-sm text-gray-700 mb-3 line-clamp-2">
                          {profile.bio}
                        </p>

                        {/* Skills */}
                        <div className="flex flex-wrap gap-1 mb-4">
                          {profile.skills.slice(0, 4).map((skill, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                          {profile.skills.length > 4 && (
                            <Badge variant="outline" className="text-xs">
                              +{profile.skills.length - 4} more
                            </Badge>
                          )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex space-x-2">
                          {status === 'connected' ? (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleMessage(`${profile.firstName} ${profile.lastName}`)}
                                className="flex-1"
                              >
                                <MessageCircle className="w-4 h-4 mr-2" />
                                Message
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-green-600 border-green-600 hover:bg-green-50"
                                disabled
                              >
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Connected
                              </Button>
                            </>
                          ) : status === 'pending' ? (
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex-1 text-yellow-600 border-yellow-600"
                              disabled
                            >
                              Request Pending
                            </Button>
                          ) : (
                            <Button
                              onClick={() => handleConnect(profile.id, `${profile.firstName} ${profile.lastName}`)}
                              className="flex-1 bg-primary hover:bg-primary/90 text-white"
                              size="sm"
                            >
                              <UserPlus className="w-4 h-4 mr-2" />
                              Connect
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <div className="text-center py-12 px-4">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No profiles found</h3>
              <p className="text-gray-600">
                {searchQuery ? 'Try adjusting your search terms' : 'Connect with professionals in your network'}
              </p>
            </div>
          )}
        </div>
      </main>

      <MobileBottomNav 
        currentPage="network" 
        onPostClick={() => setShowJobPostModal(true)}
      />

      <JobPostModal 
        open={showJobPostModal}
        onOpenChange={setShowJobPostModal}
      />
    </div>
  );
}