import { useLocation } from "wouter";
import { Home, Search, Plus, MessageCircle, User } from "lucide-react";

interface MobileBottomNavProps {
  currentPage?: string;
}

export default function MobileBottomNav({ currentPage }: MobileBottomNavProps) {
  const [, setLocation] = useLocation();

  const navItems = [
    { id: 'home', icon: Home, label: 'Home', path: '/' },
    { id: 'search', icon: Search, label: 'Search', path: '/search' },
    { id: 'post', icon: Plus, label: 'Post', path: '/post' },
    { id: 'messages', icon: MessageCircle, label: 'Messages', path: '/messages' },
    { id: 'profile', icon: User, label: 'Profile', path: '/profile' },
  ];

  const handleNavigation = (path: string) => {
    setLocation(path);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40">
      <div className="flex justify-around py-2">
        {navItems.map(({ id, icon: Icon, label, path }) => {
          const isActive = currentPage === id;
          
          return (
            <button
              key={id}
              onClick={() => handleNavigation(path)}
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
