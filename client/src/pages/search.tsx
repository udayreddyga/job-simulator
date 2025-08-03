import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import MobileHeader from "@/components/layout/mobile-header";
import MobileBottomNav from "@/components/layout/mobile-bottom-nav";
import JobCard from "@/components/jobs/job-card";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Users, Briefcase, MapPin, Building } from "lucide-react";
import JobPostModal from "@/components/jobs/job-post-modal";
import type { Job, User } from "@shared/schema";

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("jobs");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [showJobPostModal, setShowJobPostModal] = useState(false);

  // Debounce search query
  useState(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  });

  const { data: jobs, isLoading: jobsLoading } = useQuery({
    queryKey: ['/api/jobs/search', { q: debouncedQuery }],
    enabled: debouncedQuery.length > 0 && activeTab === 'jobs',
  });

  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ['/api/users/search', { q: debouncedQuery }],
    enabled: debouncedQuery.length > 0 && activeTab === 'people',
  });

  const { data: allJobs } = useQuery({
    queryKey: ['/api/jobs'],
    enabled: !debouncedQuery && activeTab === 'jobs',
  });

  const handleSearch = () => {
    setDebouncedQuery(searchQuery);
  };

  const displayJobs = debouncedQuery ? jobs : allJobs;

  return (
    <div className="min-h-screen bg-gray-50">
      <MobileHeader unreadNotifications={0} />
      
      <main className="pb-20">
        {/* Search Header */}
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex space-x-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search jobs, people, companies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-10"
              />
            </div>
            <Button onClick={handleSearch} size="icon">
              <Search className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Search Tabs */}
        <div className="px-4 pt-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="jobs" className="flex items-center space-x-1">
                <Briefcase className="w-4 h-4" />
                <span>Jobs</span>
              </TabsTrigger>
              <TabsTrigger value="people" className="flex items-center space-x-1">
                <Users className="w-4 h-4" />
                <span>People</span>
              </TabsTrigger>
            </TabsList>

            {/* Jobs Tab */}
            <TabsContent value="jobs" className="mt-4 space-y-4">
              {jobsLoading ? (
                <div className="text-center py-8">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                  <p className="text-gray-600">Searching jobs...</p>
                </div>
              ) : Array.isArray(displayJobs) && displayJobs.length > 0 ? (
                displayJobs.map((job: Job) => (
                  <JobCard key={job.id} job={job} />
                ))
              ) : debouncedQuery ? (
                <div className="text-center py-8">
                  <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-600">No jobs found for "{debouncedQuery}"</p>
                  <p className="text-sm text-gray-500 mt-1">Try different keywords or browse all jobs</p>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Search className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-600">Search for jobs by title, company, or skills</p>
                </div>
              )}
            </TabsContent>

            {/* People Tab */}
            <TabsContent value="people" className="mt-4 space-y-4">
              {usersLoading ? (
                <div className="text-center py-8">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                  <p className="text-gray-600">Searching people...</p>
                </div>
              ) : Array.isArray(users) && users.length > 0 ? (
                users.map((user: User) => (
                  <Card key={user.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        <img
                          src={user.profileImageUrl || `https://ui-avatars.com/api/?name=${user.firstName}+${user.lastName}&background=0A66C2&color=fff`}
                          alt={`${user.firstName} ${user.lastName}`}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="font-semibold text-gray-900 truncate">
                                {user.firstName} {user.lastName}
                              </h3>
                              <p className="text-sm text-gray-600">@{user.username}</p>
                            </div>
                            <Button size="sm" variant="outline">
                              Connect
                            </Button>
                          </div>
                          
                          {user.title && (
                            <p className="text-sm text-gray-800 mt-1">{user.title}</p>
                          )}
                          
                          {user.location && (
                            <div className="flex items-center text-xs text-gray-500 mt-1">
                              <MapPin className="w-3 h-3 mr-1" />
                              {user.location}
                            </div>
                          )}
                          
                          {user.skills && user.skills.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {user.skills.slice(0, 3).map((skill, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                              {user.skills.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{user.skills.length - 3} more
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : debouncedQuery ? (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-600">No people found for "{debouncedQuery}"</p>
                  <p className="text-sm text-gray-500 mt-1">Try different keywords or browse suggested connections</p>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Search className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-600">Search for people by name or skills</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <MobileBottomNav 
        currentPage="search" 
        onPostClick={() => setShowJobPostModal(true)}
      />
      
      <JobPostModal 
        open={showJobPostModal}
        onOpenChange={setShowJobPostModal}
      />
    </div>
  );
}
