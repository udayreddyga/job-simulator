import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import MobileHeader from "@/components/layout/mobile-header";
import MobileBottomNav from "@/components/layout/mobile-bottom-nav";
import JobCard from "@/components/jobs/job-card";
import JobPostModal from "@/components/jobs/job-post-modal";
import WalletConnectionModal from "@/components/web3/wallet-connection-modal";
import { Search, Filter, MapPin, DollarSign, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Jobs() {
  const [showJobPostModal, setShowJobPostModal] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<'all' | 'remote' | 'onsite' | 'hybrid'>('all');

  const { data: notifications } = useQuery({
    queryKey: ['/api/notifications'],
    retry: false,
  });

  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ['/api/jobs'],
    retry: false,
  });

  const unreadCount = Array.isArray(notifications) ? notifications.filter((n: any) => !n.isRead).length : 0;

  const filteredJobs = jobs.filter((job: any) => {
    const matchesSearch = !searchQuery || 
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = filterType === 'all' || 
      (filterType === 'remote' && job.location?.toLowerCase().includes('remote')) ||
      (filterType === 'onsite' && !job.location?.toLowerCase().includes('remote') && !job.location?.toLowerCase().includes('hybrid')) ||
      (filterType === 'hybrid' && job.location?.toLowerCase().includes('hybrid'));
    
    return matchesSearch && matchesFilter;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <MobileHeader 
          unreadNotifications={unreadCount}
          onShowWallet={() => setShowWalletModal(true)}
        />
        <main className="pb-20 max-w-md mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading jobs...</p>
            </div>
          </div>
        </main>
        <MobileBottomNav 
          currentPage="jobs" 
          onPostClick={() => setShowJobPostModal(true)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <MobileHeader 
        unreadNotifications={unreadCount}
        onShowWallet={() => setShowWalletModal(true)}
      />
      
      <main className="pb-20 max-w-md mx-auto">
        {/* Jobs Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white mx-4 mt-4 rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="bg-white/20 rounded-full p-3">
                <Briefcase className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">Job Opportunities</h2>
                <p className="text-purple-100 text-sm">Discover your next career move</p>
              </div>
            </div>
          </div>
          
          {/* Job Stats */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="text-lg font-bold">{jobs.length}</div>
              <div className="text-xs text-purple-200">Total Jobs</div>
            </div>
            <div>
              <div className="text-lg font-bold">{jobs.filter((j: any) => j.location?.toLowerCase().includes('remote')).length}</div>
              <div className="text-xs text-purple-200">Remote</div>
            </div>
            <div>
              <div className="text-lg font-bold">{jobs.filter((j: any) => j.paymentVerified).length}</div>
              <div className="text-xs text-purple-200">Verified</div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="px-4 mt-4 space-y-3">
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search jobs, companies, skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          {/* Filter Buttons */}
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {[
              { id: 'all', label: 'All Jobs', icon: Briefcase },
              { id: 'remote', label: 'Remote', icon: MapPin },
              { id: 'onsite', label: 'On-site', icon: DollarSign },
              { id: 'hybrid', label: 'Hybrid', icon: Filter }
            ].map((filter) => {
              const Icon = filter.icon;
              return (
                <Button
                  key={filter.id}
                  onClick={() => setFilterType(filter.id as any)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${
                    filterType === filter.id
                      ? 'bg-purple-600 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                  }`}
                  variant="ghost"
                >
                  <Icon className="w-4 h-4" />
                  <span>{filter.label}</span>
                </Button>
              );
            })}
          </div>
        </div>

        {/* Results Count */}
        <div className="px-4 mt-4">
          <p className="text-sm text-gray-600">
            {filteredJobs.length} job{filteredJobs.length !== 1 ? 's' : ''} found
            {searchQuery && ` for "${searchQuery}"`}
          </p>
        </div>

        {/* Job Listings */}
        <div className="mt-4">
          {filteredJobs.length === 0 ? (
            <div className="text-center py-12 px-4">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Briefcase className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No jobs found</h3>
              <p className="text-gray-600 mb-4">
                {searchQuery 
                  ? `No jobs match your search for "${searchQuery}"`
                  : "No jobs available right now"
                }
              </p>
              <Button
                onClick={() => setShowJobPostModal(true)}
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
              >
                Post a Job
              </Button>
            </div>
          ) : (
            filteredJobs.map((job: any) => (
              <JobCard 
                key={job.id} 
                job={job} 
                showSocialActions={false}
              />
            ))
          )}
        </div>
      </main>

      <MobileBottomNav 
        currentPage="jobs" 
        onPostClick={() => setShowJobPostModal(true)}
      />

      {/* Modals */}
      <JobPostModal 
        open={showJobPostModal}
        onOpenChange={setShowJobPostModal}
      />
      
      <WalletConnectionModal
        open={showWalletModal}
        onOpenChange={setShowWalletModal}
      />
    </div>
  );
}