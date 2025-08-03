import { useLocation } from "wouter";
import { Home, Search, Plus, MessageCircle, User, Users } from "lucide-react";

interface MobileBottomNavProps {
  currentPage?: string;
  onPostClick?: () => void;
}

export default function MobileBottomNav({ currentPage, onPostClick }: MobileBottomNavProps) {
  const [, setLocation] = useLocation();

  const navItems = [
    { id: 'home', icon: Home, label: 'Home', path: '/' },
    { id: 'network', icon: Users, label: 'Network', path: '/network' },
    { id: 'post', icon: Plus, label: 'Post', action: 'post' },
    { id: 'messages', icon: MessageCircle, label: 'Messages', path: '/messages' },
    { id: 'profile', icon: User, label: 'Profile', path: '/profile' },
  ];

  const handleNavigation = (item: any) => {
    if (item.action === 'post' && onPostClick) {
      onPostClick();
    } else if (item.path) {
      setLocation(item.path);
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40">
      <div className="flex justify-around py-2">
        {navItems.map((item) => {
          const { id, icon: Icon, label } = item;
          const isActive = currentPage === id;
          
          return (
            <button
              key={id}
              onClick={() => handleNavigation(item)}
              className={`flex flex-col items-center py-2 px-4 transition-colors ${
                isActive 
                  ? 'text-primary' 
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs mt-1">{label}</span>
              {id === 'messages' && (
                <span className="absolute top-1 right-2 w-4 h-4 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">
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
