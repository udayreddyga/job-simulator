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
    <header className="bg-black/20 backdrop-blur-lg border-b border-white/10 sticky top-0 z-50 shadow-2xl">
      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg">
              <LinkIcon className="text-white w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">JobChain</h1>
              <p className="text-cyan-200 text-xs">Web3 Network</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {/* Wallet Connection Status */}
            <Button
              onClick={handleWalletClick}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-bold shadow-lg ${
                isConnected 
                  ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white' 
                  : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white'
              }`}
              size="sm"
            >
              <Wallet className="w-4 h-4" />
              <span>
                {isConnected 
                  ? `${address?.slice(0, 6)}...` 
                  : 'Connect'
                }
              </span>
            </Button>
            
            <Button 
              className="relative p-2 bg-white/10 rounded-xl hover:bg-white/20"
              onClick={() => {
                // TODO: Navigate to notifications page when implemented
                console.log('Notifications clicked');
              }}
            >
              <Bell className="w-5 h-5 text-white" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-pink-500 to-red-500 rounded-full text-xs text-white flex items-center justify-center font-bold">
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </span>
              )}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
