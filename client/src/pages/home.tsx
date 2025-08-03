import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import ResponsiveLayout from "@/components/layout/responsive-layout";
import UserProfileCard from "@/components/profile/user-profile-card";
import AIJobMatching from "@/components/ai/ai-job-matching";
import DesignSuggestionWidget from "@/components/ai/design-suggestion-widget";
import SocialFeed from "@/components/feed/social-feed";
import JobPostModal from "@/components/jobs/job-post-modal";
import WalletConnectionModal from "@/components/web3/wallet-connection-modal";
import { Button } from "@/components/ui/button";
import { Briefcase, Users, TrendingUp, Plus } from "lucide-react";

export default function Home() {
  const [showJobPostModal, setShowJobPostModal] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [feedFilter, setFeedFilter] = useState<'all' | 'jobs' | 'network'>('all');

  const { data: notifications } = useQuery({
    queryKey: ['/api/notifications'],
    retry: false,
  });

  const unreadCount = Array.isArray(notifications) ? notifications.filter((n: any) => !n.isRead).length : 0;

  return (
    <ResponsiveLayout
      currentPage="home"
      onPostClick={() => setShowJobPostModal(true)}
      onShowWallet={() => setShowWalletModal(true)}
      unreadNotifications={unreadCount}
    >
        {/* Desktop/Mobile Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-semibold">Welcome back!</h2>
                  <p className="text-purple-100">Ready to explore new opportunities today?</p>
                </div>
                <div className="bg-white/20 rounded-full p-3 hidden sm:block">
                  <TrendingUp className="w-6 h-6" />
                </div>
              </div>
              
              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold">12</div>
                  <div className="text-sm text-purple-200">Job Views</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">3</div>
                  <div className="text-sm text-purple-200">Applications</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">47</div>
                  <div className="text-sm text-purple-200">Connections</div>
                </div>
              </div>
            </div>

            {/* Social Feed */}
            <SocialFeed filter={feedFilter} onFilterChange={setFeedFilter} />
          </div>

          {/* Right Column - Sidebar (Desktop) */}
          <div className="space-y-6">
            {/* Profile Card */}
            <UserProfileCard />

            {/* Quick Actions */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Button 
                  onClick={() => setShowJobPostModal(true)}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Post a Job
                </Button>
                <Button 
                  variant="outline"
                  className="w-full"
                >
                  <Users className="w-4 h-4 mr-2" />
                  Find People
                </Button>
                <Button 
                  variant="outline"
                  className="w-full"
                >
                  <Briefcase className="w-4 h-4 mr-2" />
                  Browse Jobs
                </Button>
              </div>
            </div>

            {/* AI Features */}
            <DesignSuggestionWidget />
            <AIJobMatching />
          </div>
        </div>

      {/* Modals */}
      <JobPostModal 
        open={showJobPostModal}
        onOpenChange={setShowJobPostModal}
      />
      
      <WalletConnectionModal
        open={showWalletModal}
        onOpenChange={setShowWalletModal}
      />
    </ResponsiveLayout>
  );
}
