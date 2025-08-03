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
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
              <LinkIcon className="text-white w-4 h-4" />
            </div>
            <h1 className="text-lg font-bold text-gray-900">JobChain</h1>
          </div>
          <div className="flex items-center space-x-3">
            {/* Notifications */}
            <Button 
              variant="ghost"
              size="icon"
              className="relative hover:bg-gray-100"
              onClick={() => {
                console.log('Notifications clicked');
              }}
            >
              <Bell className="w-5 h-5 text-gray-600" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </span>
              )}
            </Button>
            
            {/* Wallet Connection */}
            <Button
              onClick={handleWalletClick}
              className={`px-3 py-1.5 rounded-full text-sm font-medium ${
                isConnected 
                  ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
              size="sm"
            >
              <Wallet className="w-4 h-4 mr-1" />
              {isConnected 
                ? `${address?.slice(0, 6)}...` 
                : 'Connect'
              }
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
