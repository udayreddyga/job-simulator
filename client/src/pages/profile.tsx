import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import MobileHeader from "@/components/layout/mobile-header";
import MobileBottomNav from "@/components/layout/mobile-bottom-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Edit, MapPin, Link as LinkIcon, Wallet, Briefcase, Users } from "lucide-react";
import JobPostModal from "@/components/jobs/job-post-modal";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [showJobPostModal, setShowJobPostModal] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    title: user?.title || '',
    bio: user?.bio || '',
    location: user?.location || '',
    linkedinUrl: user?.linkedinUrl || '',
    skills: user?.skills?.join(', ') || '',
  });

  const { data: userJobs } = useQuery({
    queryKey: ['/api/jobs/user', user?.id],
    enabled: !!user,
  });

  const { data: userConnections } = useQuery({
    queryKey: ['/api/connections'],
    enabled: !!user,
  });

  const handleSave = async () => {
    try {
      await updateUser({
        ...formData,
        skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean),
      });
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <MobileHeader unreadNotifications={0} />
      
      <main className="pb-20 px-4">
        {/* Profile Card */}
        <Card className="mt-4">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Profile</CardTitle>
              <Button
                variant={isEditing ? "default" : "outline"}
                size="sm"
                onClick={isEditing ? handleSave : () => setIsEditing(true)}
              >
                {isEditing ? "Save" : <Edit className="w-4 h-4" />}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Profile Picture and Basic Info */}
            <div className="flex items-center space-x-4">
              <img
                src={user.profileImageUrl || `https://ui-avatars.com/api/?name=${user.firstName}+${user.lastName}&background=0A66C2&color=fff`}
                alt="Profile"
                className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
              />
              <div className="flex-1">
                {isEditing ? (
                  <div className="space-y-2">
                    <Input
                      placeholder="First Name"
                      value={formData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                    />
                    <Input
                      placeholder="Last Name"
                      value={formData.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                    />
                  </div>
                ) : (
                  <>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {user.firstName} {user.lastName}
                    </h2>
                    <p className="text-sm text-gray-600">@{user.username}</p>
                  </>
                )}
              </div>
            </div>

            {/* Title */}
            <div>
              <Label className="text-sm font-medium text-gray-700">Title</Label>
              {isEditing ? (
                <Input
                  placeholder="e.g. Full Stack Developer"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  className="mt-1"
                />
              ) : (
                <p className="text-sm text-gray-800 mt-1">{user.title || 'No title set'}</p>
              )}
            </div>

            {/* Bio */}
            <div>
              <Label className="text-sm font-medium text-gray-700">Bio</Label>
              {isEditing ? (
                <Textarea
                  placeholder="Tell us about yourself..."
                  value={formData.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  className="mt-1"
                  rows={3}
                />
              ) : (
                <p className="text-sm text-gray-800 mt-1">{user.bio || 'No bio set'}</p>
              )}
            </div>

            {/* Location */}
            <div>
              <Label className="text-sm font-medium text-gray-700 flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                Location
              </Label>
              {isEditing ? (
                <Input
                  placeholder="e.g. San Francisco, CA"
                  value={formData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  className="mt-1"
                />
              ) : (
                <p className="text-sm text-gray-800 mt-1">{user.location || 'No location set'}</p>
              )}
            </div>

            {/* LinkedIn URL */}
            <div>
              <Label className="text-sm font-medium text-gray-700 flex items-center">
                <LinkIcon className="w-4 h-4 mr-1" />
                LinkedIn
              </Label>
              {isEditing ? (
                <Input
                  placeholder="https://linkedin.com/in/yourprofile"
                  value={formData.linkedinUrl}
                  onChange={(e) => handleInputChange('linkedinUrl', e.target.value)}
                  className="mt-1"
                />
              ) : (
                user.linkedinUrl ? (
                  <a 
                    href={user.linkedinUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline mt-1 block"
                  >
                    View LinkedIn Profile
                  </a>
                ) : (
                  <p className="text-sm text-gray-800 mt-1">No LinkedIn profile set</p>
                )
              )}
            </div>

            {/* Skills */}
            <div>
              <Label className="text-sm font-medium text-gray-700">Skills</Label>
              {isEditing ? (
                <Input
                  placeholder="React, Node.js, Web3, etc. (comma separated)"
                  value={formData.skills}
                  onChange={(e) => handleInputChange('skills', e.target.value)}
                  className="mt-1"
                />
              ) : (
                <div className="flex flex-wrap gap-2 mt-2">
                  {user.skills && user.skills.length > 0 ? (
                    user.skills.map((skill, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {skill}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-sm text-gray-800">No skills set</p>
                  )}
                </div>
              )}
            </div>

            {/* Wallet Address */}
            {user.walletAddress && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <Label className="text-sm font-medium text-gray-700 flex items-center">
                  <Wallet className="w-4 h-4 mr-1" />
                  Wallet Address
                </Label>
                <p className="text-sm font-mono text-gray-800 mt-1">
                  {user.walletAddress.slice(0, 6)}...{user.walletAddress.slice(-4)}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 mt-4">
          <Card>
            <CardContent className="p-4 text-center">
              <Briefcase className="w-6 h-6 mx-auto text-primary mb-2" />
              <p className="text-2xl font-bold text-gray-900">{Array.isArray(userJobs) ? userJobs.length : 0}</p>
              <p className="text-sm text-gray-600">Jobs Posted</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <Users className="w-6 h-6 mx-auto text-secondary mb-2" />
              <p className="text-2xl font-bold text-gray-900">{Array.isArray(userConnections) ? userConnections.length : 0}</p>
              <p className="text-sm text-gray-600">Connections</p>
            </CardContent>
          </Card>
        </div>
      </main>

      <MobileBottomNav 
        currentPage="profile" 
        onPostClick={() => setShowJobPostModal(true)}
      />
      
      <JobPostModal 
        open={showJobPostModal}
        onOpenChange={setShowJobPostModal}
      />
    </div>
  );
}
