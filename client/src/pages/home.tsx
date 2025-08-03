import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import MobileHeader from "@/components/layout/mobile-header";
import MobileBottomNav from "@/components/layout/mobile-bottom-nav";
import UserProfileCard from "@/components/profile/user-profile-card";
import AIJobMatching from "@/components/ai/ai-job-matching";
import SocialFeed from "@/components/feed/social-feed";
import JobPostModal from "@/components/jobs/job-post-modal";
import WalletConnectionModal from "@/components/web3/wallet-connection-modal";
import { Button } from "@/components/ui/button";
import { Briefcase } from "lucide-react";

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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <MobileHeader 
        unreadNotifications={unreadCount}
        onShowWallet={() => setShowWalletModal(true)}
      />
      
      <main className="pb-20">
        {/* Hero Section */}
        <div className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/20 to-blue-400/20"></div>
          <div className="relative px-6 py-8">
            <div className="text-center text-white">
              <h1 className="text-3xl font-bold mb-2">JobChain</h1>
              <p className="text-cyan-200 text-sm">Web3 Professional Network</p>
            </div>
            
            {/* Stats Row */}
            <div className="flex justify-center space-x-8 mt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">245+</div>
                <div className="text-xs text-cyan-200">Connections</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">12</div>
                <div className="text-xs text-cyan-200">Jobs</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">98%</div>
                <div className="text-xs text-cyan-200">Match Rate</div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="px-6 -mt-4">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 border border-white/20">
            <div className="grid grid-cols-3 gap-3">
              <button className="bg-gradient-to-r from-blue-500 to-cyan-500 p-3 rounded-xl text-white text-center">
                <div className="font-semibold text-sm">Find Jobs</div>
              </button>
              <button className="bg-gradient-to-r from-purple-500 to-pink-500 p-3 rounded-xl text-white text-center">
                <div className="font-semibold text-sm">Network</div>
              </button>
              <button className="bg-gradient-to-r from-green-500 to-emerald-500 p-3 rounded-xl text-white text-center">
                <div className="font-semibold text-sm">AI Match</div>
              </button>
            </div>
          </div>
        </div>

        <UserProfileCard />
        <AIJobMatching />
        <SocialFeed 
          filter={feedFilter}
          onFilterChange={setFeedFilter}
        />
      </main>

      <MobileBottomNav 
        currentPage="home" 
        onPostClick={() => setShowJobPostModal(true)}
      />

      {/* Floating Action Button */}
      <Button
        onClick={() => setShowJobPostModal(true)}
        className="fixed bottom-20 right-4 w-14 h-14 rounded-full bg-secondary hover:bg-secondary/90 shadow-lg z-30"
        size="icon"
      >
        <Briefcase className="w-6 h-6" />
      </Button>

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
