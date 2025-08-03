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
      
      <main className="pb-16">
        {/* Compact Hero */}
        <div className="px-3 py-4 bg-gradient-to-r from-cyan-500/10 to-purple-500/10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-white">JobChain</h1>
              <p className="text-xs text-cyan-200">Web3 Network</p>
            </div>
            <div className="flex space-x-4">
              <div className="text-center">
                <div className="text-sm font-bold text-white">245+</div>
                <div className="text-xs text-cyan-200">Connections</div>
              </div>
              <div className="text-center">
                <div className="text-sm font-bold text-white">12</div>
                <div className="text-xs text-cyan-200">Jobs</div>
              </div>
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
