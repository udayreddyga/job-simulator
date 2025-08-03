import { useLocation } from "wouter";
import { Home, Brain, Plus, Briefcase, MessageCircle } from "lucide-react";

interface MobileBottomNavProps {
  currentPage?: string;
  onPostClick?: () => void;
}

export default function MobileBottomNav({ currentPage, onPostClick }: MobileBottomNavProps) {
  const [, setLocation] = useLocation();

  const navItems = [
    { id: 'home', icon: Home, label: 'Home', path: '/' },
    { id: 'ai-hub', icon: Brain, label: 'AI Hub', path: '/ai-insights' },
    { id: 'post', icon: Plus, label: 'Post', action: 'post' },
    { id: 'jobs', icon: Briefcase, label: 'Jobs', path: '/jobs' },
    { id: 'chat', icon: MessageCircle, label: 'Chat', path: '/messages' },
  ];

  const handleNavigation = (item: any) => {
    if (item.action === 'post' && onPostClick) {
      onPostClick();
    } else if (item.path) {
      setLocation(item.path);
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 shadow-sm">
      <div className="flex justify-around py-2 max-w-md mx-auto">
        {navItems.map((item) => {
          const { id, icon: Icon, label } = item;
          const isActive = currentPage === id;
          const isPostButton = id === 'post';
          
          if (isPostButton) {
            return (
              <div key={id} className="flex flex-col items-center py-2 px-2">
                <button
                  onClick={() => handleNavigation(item)}
                  className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg transition-all transform hover:scale-105 flex items-center justify-center"
                >
                  <Icon className="w-5 h-5" />
                </button>
              </div>
            );
          }
          
          return (
            <button
              key={id}
              onClick={() => handleNavigation(item)}
              className={`flex flex-col items-center py-2 px-2 rounded-lg transition-all relative ${
                isActive 
                  ? 'text-purple-700 bg-purple-50' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs mt-1 font-medium">{label}</span>
              {id === 'ai-hub' && (
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full animate-pulse"></div>
              )}
              {id === 'chat' && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">
                  2
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
