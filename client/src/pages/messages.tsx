import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import MobileHeader from "@/components/layout/mobile-header";
import MobileBottomNav from "@/components/layout/mobile-bottom-nav";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MessageCircle, Send, ArrowLeft } from "lucide-react";
import JobPostModal from "@/components/jobs/job-post-modal";
import type { Message } from "@shared/schema";

export default function Messages() {
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [showJobPostModal, setShowJobPostModal] = useState(false);

  const { data: conversations } = useQuery({
    queryKey: ['/api/messages/conversations'],
  });

  const { data: messages } = useQuery({
    queryKey: ['/api/messages', selectedConversation],
    enabled: !!selectedConversation,
  });

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;
    
    // TODO: Implement send message
    setNewMessage("");
  };

  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (date: string) => {
    const messageDate = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (messageDate.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (messageDate.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return messageDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    }
  };

  if (selectedConversation) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Chat Header */}
        <div className="bg-white border-b border-gray-200 p-4 flex items-center space-x-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSelectedConversation(null)}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <img
            src="https://ui-avatars.com/api/?name=John+Doe&background=0A66C2&color=fff"
            alt="Contact"
            className="w-10 h-10 rounded-full"
          />
          <div>
            <h3 className="font-semibold text-gray-900">John Doe</h3>
            <p className="text-sm text-gray-500">Senior Developer at TechCorp</p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 p-4 space-y-4 overflow-y-auto">
          {Array.isArray(messages) ? messages.map((message: Message, index: number) => {
            const isOwn = message.senderId === "current-user-id"; // TODO: Get from auth
            const prevMessage = messages[index - 1];
            const showDateHeader = index === 0 || 
              formatDate(typeof message.createdAt === 'string' ? message.createdAt : new Date().toISOString()) !== formatDate(typeof prevMessage?.createdAt === 'string' ? prevMessage.createdAt : new Date().toISOString());

            return (
              <div key={message.id}>
                {showDateHeader && (
                  <div className="text-center mb-4">
                    <span className="bg-gray-200 text-gray-600 px-3 py-1 rounded-full text-xs">
                      {formatDate(typeof message.createdAt === 'string' ? message.createdAt : new Date().toISOString())}
                    </span>
                  </div>
                )}
                <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                      isOwn
                        ? 'bg-primary text-white'
                        : 'bg-white text-gray-900 border border-gray-200'
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className={`text-xs mt-1 ${isOwn ? 'text-blue-100' : 'text-gray-500'}`}>
                      {formatTime(typeof message.createdAt === 'string' ? message.createdAt : new Date().toISOString())}
                    </p>
                  </div>
                </div>
              </div>
            );
          }) : null}
        </div>

        {/* Message Input */}
        <div className="bg-white border-t border-gray-200 p-4">
          <div className="flex space-x-2">
            <Input
              placeholder="Type a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              className="flex-1"
            />
            <Button onClick={sendMessage} size="icon">
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <MobileHeader unreadNotifications={0} />
      
      <main className="pb-20">
        <div className="p-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Messages</h1>

          {/* Conversations List */}
          <div className="space-y-2">
            {Array.isArray(conversations) && conversations.length > 0 ? (
              conversations.map((conversation: any) => (
                <Card 
                  key={conversation.id}
                  className="cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => setSelectedConversation(conversation.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <img
                          src="https://ui-avatars.com/api/?name=John+Doe&background=0A66C2&color=fff"
                          alt="Contact"
                          className="w-12 h-12 rounded-full"
                        />
                        {conversation.unread && (
                          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">
                            {conversation.unreadCount}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-gray-900 truncate">
                            John Doe
                          </h3>
                          <span className="text-xs text-gray-500">2h</span>
                        </div>
                        <p className="text-sm text-gray-600 truncate">
                          Thanks for the job opportunity! I'm very interested...
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-12">
                <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No messages yet</h3>
                <p className="text-gray-600">
                  Connect with professionals and start conversations
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <MobileBottomNav 
        currentPage="messages" 
        onPostClick={() => setShowJobPostModal(true)}
      />
      
      <JobPostModal 
        open={showJobPostModal}
        onOpenChange={setShowJobPostModal}
      />
    </div>
  );
}
