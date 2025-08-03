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
    <header className="bg-black/20 backdrop-blur-lg border-b border-white/10 sticky top-0 z-50">
      <div className="px-3 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center">
              <LinkIcon className="text-white w-4 h-4" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white">JobChain</h1>
              <p className="text-cyan-200 text-xs">Web3</p>
            </div>
          </div>
          <div className="flex items-center space-x-1">
            {/* Wallet Connection Status */}
            <Button
              onClick={handleWalletClick}
              className={`flex items-center space-x-1 px-2 py-1 rounded-lg text-xs font-bold ${
                isConnected 
                  ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white' 
                  : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white'
              }`}
              size="sm"
            >
              <Wallet className="w-3 h-3" />
              <span>
                {isConnected 
                  ? `${address?.slice(0, 4)}...` 
                  : 'Connect'
                }
              </span>
            </Button>
            
            <Button 
              className="relative p-1.5 bg-white/10 rounded-lg hover:bg-white/20"
              onClick={() => {
                // TODO: Navigate to notifications page when implemented
                console.log('Notifications clicked');
              }}
            >
              <Bell className="w-4 h-4 text-white" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-gradient-to-r from-pink-500 to-red-500 rounded-full text-xs text-white flex items-center justify-center font-bold">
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
