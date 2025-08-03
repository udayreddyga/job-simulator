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
    <div className="min-h-screen bg-gray-50">
      <MobileHeader 
        unreadNotifications={unreadCount}
        onShowWallet={() => setShowWalletModal(true)}
      />
      
      <main className="pb-20">
        <UserProfileCard />
        
        {/* Compact Welcome Cards */}
        <div className="mx-4 mt-4 grid grid-cols-2 gap-3">
          <div className="p-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg text-white">
            <div className="text-2xl font-bold">245+</div>
            <div className="text-xs text-blue-100">Professional Connections</div>
          </div>
          <div className="p-4 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg text-white">
            <div className="text-2xl font-bold">12</div>
            <div className="text-xs text-purple-100">Active Opportunities</div>
          </div>
        </div>
        
        <div className="mx-4 mt-3 p-4 bg-white rounded-lg shadow-sm border">
          <h3 className="font-semibold text-gray-900 mb-1">Welcome to JobChain</h3>
          <p className="text-gray-600 text-sm">Connect with Web3 professionals and discover blockchain opportunities</p>
        </div>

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
