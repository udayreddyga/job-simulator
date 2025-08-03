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
    <div className="min-h-screen bg-slate-50">
      <MobileHeader 
        unreadNotifications={unreadCount}
        onShowWallet={() => setShowWalletModal(true)}
      />
      
      <main className="pb-20">
        {/* Executive Dashboard Hero */}
        <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-pink-900 text-white">
          <div className="px-6 py-8">
            <div className="text-center mb-6">
              <h1 className="text-2xl font-light mb-2">Professional Network</h1>
              <p className="text-indigo-200 text-sm">Web3-Powered Career Platform</p>
            </div>
            
            {/* Executive Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <div className="text-xl font-light text-white">245+</div>
                <div className="text-xs text-indigo-200">Network</div>
              </div>
              <div className="text-center bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <div className="text-xl font-light text-white">12</div>
                <div className="text-xs text-indigo-200">Opportunities</div>
              </div>
              <div className="text-center bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <div className="text-xl font-light text-white">98%</div>
                <div className="text-xs text-indigo-200">Match Rate</div>
              </div>
            </div>
            
            {/* Professional Search */}
            <div className="relative">
              <input 
                type="text" 
                placeholder="Search opportunities, professionals, companies..."
                className="w-full pl-12 pr-4 py-3 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg text-white placeholder-indigo-200 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
              <svg className="w-5 h-5 absolute left-4 top-4 text-indigo-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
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
