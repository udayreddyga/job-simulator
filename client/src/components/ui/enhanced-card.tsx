import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface EnhancedCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  gradient?: boolean;
}

export function EnhancedCard({ children, className, hover = false, gradient = false }: EnhancedCardProps) {
  return (
    <Card className={cn(
      "bg-white border border-gray-200 shadow-sm",
      hover && "hover:shadow-md transition-shadow duration-200",
      gradient && "bg-gradient-to-br from-white to-gray-50",
      className
    )}>
      {children}
    </Card>
  );
}

interface ProfileCardProps {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    title?: string;
    bio?: string;
    location?: string;
    skills?: string[];
    profileImageUrl?: string;
    isVerified?: boolean;
    connections?: number;
    mutualConnections?: number;
  };
  onConnect?: (userId: string) => void;
  onMessage?: (userId: string) => void;
  isConnected?: boolean;
  showActions?: boolean;
}

export function ProfileCard({ 
  user, 
  onConnect, 
  onMessage, 
  isConnected = false, 
  showActions = true 
}: ProfileCardProps) {
  return (
    <EnhancedCard hover className="p-6">
      <div className="flex items-start space-x-4">
        <div className="relative flex-shrink-0">
          <img
            src={user.profileImageUrl || `https://ui-avatars.com/api/?name=${user.firstName}+${user.lastName}&background=0A66C2&color=fff`}
            alt={`${user.firstName} ${user.lastName}`}
            className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
          />
          {user.isVerified && (
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-2">
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                {user.firstName} {user.lastName}
              </h3>
              {user.title && (
                <p className="text-sm text-gray-600 mb-1">{user.title}</p>
              )}
              {user.location && (
                <div className="flex items-center text-xs text-gray-500 mb-2">
                  <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                  {user.location}
                  {user.connections && (
                    <>
                      <span className="mx-2">•</span>
                      <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                      </svg>
                      {user.connections} connections
                    </>
                  )}
                  {user.mutualConnections && user.mutualConnections > 0 && (
                    <>
                      <span className="mx-2">•</span>
                      <span className="text-primary font-medium">
                        {user.mutualConnections} mutual
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {user.bio && (
            <p className="text-sm text-gray-700 mb-3 line-clamp-2">
              {user.bio}
            </p>
          )}

          {user.skills && user.skills.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-4">
              {user.skills.slice(0, 4).map((skill, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                >
                  {skill}
                </span>
              ))}
              {user.skills.length > 4 && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                  +{user.skills.length - 4} more
                </span>
              )}
            </div>
          )}

          {showActions && (
            <div className="flex space-x-2">
              {isConnected ? (
                <>
                  <button
                    onClick={() => onMessage?.(user.id)}
                    className="flex-1 px-4 py-2 text-sm font-medium text-primary border border-primary rounded-lg hover:bg-primary hover:text-white transition-colors"
                  >
                    Message
                  </button>
                  <button
                    disabled
                    className="px-4 py-2 text-sm font-medium text-green-600 border border-green-600 rounded-lg bg-green-50"
                  >
                    Connected
                  </button>
                </>
              ) : (
                <button
                  onClick={() => onConnect?.(user.id)}
                  className="flex-1 px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Connect
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </EnhancedCard>
  );
}