import { useState } from "react";
import { useWallet } from "@/hooks/use-wallet";
import { Button } from "@/components/ui/button";
import { Bell, Link as LinkIcon, Wallet } from "lucide-react";

interface MobileHeaderProps {
  unreadNotifications?: number;
  onShowWallet?: () => void;
}

export default function MobileHeader({ unreadNotifications = 0, onShowWallet }: MobileHeaderProps) {
  const { isConnected, address } = useWallet();

  const handleWalletClick = () => {
    if (onShowWallet) {
      onShowWallet();
    }
  };

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-lg">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl flex items-center justify-center shadow-lg">
              <LinkIcon className="text-white w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-slate-800">JobChain</h1>
              <p className="text-xs text-slate-500">Professional Network</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {/* Executive Notifications */}
            <Button 
              variant="ghost"
              size="icon"
              className="relative p-2 rounded-xl hover:bg-slate-100 transition-all duration-200"
              onClick={() => {
                console.log('Notifications clicked');
              }}
            >
              <Bell className="w-5 h-5 text-slate-600" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-red-500 to-pink-500 rounded-full text-xs text-white flex items-center justify-center font-medium shadow-lg">
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </span>
              )}
            </Button>
            
            {/* Premium Wallet Connection */}
            <Button
              onClick={handleWalletClick}
              className={`px-4 py-2 rounded-xl text-sm font-medium shadow-lg transition-all duration-200 ${
                isConnected 
                  ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700' 
                  : 'bg-gradient-to-r from-indigo-600 to-purple-700 text-white hover:from-indigo-700 hover:to-purple-800'
              }`}
              size="sm"
            >
              <Wallet className="w-4 h-4 mr-2" />
              {isConnected 
                ? `${address?.slice(0, 6)}...` 
                : 'Connect Wallet'
              }
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
