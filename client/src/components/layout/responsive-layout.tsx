import { ReactNode } from "react";
import ResponsiveHeader from "./responsive-header";
import MobileBottomNav from "./mobile-bottom-nav";

interface ResponsiveLayoutProps {
  children: ReactNode;
  currentPage?: string;
  onPostClick?: () => void;
  onShowWallet?: () => void;
  unreadNotifications?: number;
  showMobileNav?: boolean;
}

export default function ResponsiveLayout({ 
  children, 
  currentPage, 
  onPostClick, 
  onShowWallet,
  unreadNotifications = 0,
  showMobileNav = true
}: ResponsiveLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Responsive Header */}
      <ResponsiveHeader 
        unreadNotifications={unreadNotifications}
        onShowWallet={onShowWallet}
      />
      
      {/* Main Content */}
      <main className={`max-w-7xl mx-auto ${showMobileNav ? 'pb-20 md:pb-8' : 'pb-8'}`}>
        <div className="px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation - Only on small screens */}
      {showMobileNav && (
        <div className="md:hidden">
          <MobileBottomNav 
            currentPage={currentPage} 
            onPostClick={onPostClick}
          />
        </div>
      )}
    </div>
  );
}