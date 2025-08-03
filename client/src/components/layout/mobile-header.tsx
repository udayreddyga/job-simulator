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
      <div className="px-4 py-3 max-w-md mx-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">R</span>
            </div>
            <h1 className="text-lg font-bold text-gray-900">RizeOS</h1>
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Search */}
            <Button 
              variant="ghost"
              size="icon"
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </Button>
            
            {/* Notifications */}
            <Button 
              variant="ghost"
              size="icon"
              className="relative p-2 hover:bg-gray-100 rounded-lg"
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
            
            {/* Wallet */}
            <Button
              onClick={handleWalletClick}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                isConnected 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-purple-600 text-white hover:bg-purple-700'
              }`}
              size="sm"
            >
              <Wallet className="w-4 h-4 mr-1" />
              {isConnected 
                ? `${address?.slice(0, 4)}...` 
                : 'Wallet'
              }
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
