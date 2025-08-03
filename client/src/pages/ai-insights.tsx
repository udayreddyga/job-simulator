import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import MobileHeader from "@/components/layout/mobile-header";
import MobileBottomNav from "@/components/layout/mobile-bottom-nav";
import DesignSuggestionWidget from "@/components/ai/design-suggestion-widget";
import AIJobMatching from "@/components/ai/ai-job-matching";
import WalletConnectionModal from "@/components/web3/wallet-connection-modal";
import JobPostModal from "@/components/jobs/job-post-modal";
import { Brain, Sparkles, TrendingUp, Target, Zap, Eye } from "lucide-react";

export default function AIInsights() {
  const [showJobPostModal, setShowJobPostModal] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);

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
      
      <main className="pb-20 max-w-md mx-auto">
        {/* AI Hub Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white mx-4 mt-4 rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="bg-white/20 rounded-full p-3">
                <Brain className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">AI Insights Hub</h2>
                <p className="text-purple-100 text-sm">Intelligent recommendations & analysis</p>
              </div>
            </div>
            <div className="bg-white/20 rounded-full p-2">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          
          {/* AI Features Grid */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="text-lg font-bold">78%</div>
              <div className="text-xs text-purple-200">Design Score</div>
            </div>
            <div>
              <div className="text-lg font-bold">92%</div>
              <div className="text-xs text-purple-200">Match Rate</div>
            </div>
            <div>
              <div className="text-lg font-bold">5</div>
              <div className="text-xs text-purple-200">AI Insights</div>
            </div>
          </div>
        </div>

        {/* AI Features */}
        <div className="px-4 mt-6">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-4">AI-Powered Features</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gradient-to-br from-purple-50 to-blue-50 p-4 rounded-xl border border-purple-200">
                <div className="flex items-center space-x-2 mb-2">
                  <Eye className="w-4 h-4 text-purple-600" />
                  <span className="text-sm font-medium text-purple-800">Design Analysis</span>
                </div>
                <p className="text-xs text-purple-700">Get UI/UX recommendations</p>
              </div>
              
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl border border-green-200">
                <div className="flex items-center space-x-2 mb-2">
                  <Target className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-green-800">Job Matching</span>
                </div>
                <p className="text-xs text-green-700">Smart career recommendations</p>
              </div>
              
              <div className="bg-gradient-to-br from-orange-50 to-yellow-50 p-4 rounded-xl border border-orange-200">
                <div className="flex items-center space-x-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-orange-600" />
                  <span className="text-sm font-medium text-orange-800">Trend Analysis</span>
                </div>
                <p className="text-xs text-orange-700">Market insights & trends</p>
              </div>
              
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-xl border border-blue-200">
                <div className="flex items-center space-x-2 mb-2">
                  <Zap className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-800">Smart Suggestions</span>
                </div>
                <p className="text-xs text-blue-700">Personalized recommendations</p>
              </div>
            </div>
          </div>
        </div>

        {/* AI Widgets */}
        <DesignSuggestionWidget />
        <AIJobMatching />
      </main>

      <MobileBottomNav 
        currentPage="ai-hub" 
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