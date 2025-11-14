import { useState, useEffect } from 'react';
import { Camera, Mail, Phone, MapPin, Calendar, Heart, Users, Upload, Edit2, Save, X, Baby, CreditCard, Shield } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { projectId } from '../utils/supabase/info';

interface ParentProfileProps {
  accessToken: string;
  userId: string;
  onBack: () => void;
  onViewChild?: (childId: string) => void;
}

interface Child {
  id: string;
  displayName: string;
  age: number;
  dateOfBirth: string;
  profilePicture?: string;
  memoriesCount: number;
  lastMemory?: string;
}

interface ParentProfileData {
  // Basic Info
  id: string;
  displayName: string;
  email: string;
  
  // Profile Details
  profilePicture?: string;
  bio?: string;
  
  // Contact Information
  phone?: string;
  location?: string;
  timezone?: string;
  
  // Demographics
  dateOfBirth?: string;
  gender?: string;
  pronouns?: string;
  
  // Family Information
  relationship?: string; // 'mother', 'father', 'guardian', 'grandparent'
  partnerName?: string;
  partnerEmail?: string;
  familySize?: number;
  
  // Professional/Personal
  occupation?: string;
  company?: string;
  education?: string;
  interests?: string[];
  
  // Emergency Contact
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelationship?: string;
  
  // Children
  children: Child[];
  
  // Activity Stats
  stats: {
    memoriesCreated: number;
    memoriesScheduled: number;
    memoriesDelivered: number;
    totalChildren: number;
    storageUsed: string; // e.g., "2.5 GB"
    storageLimit: string; // e.g., "10 GB"
    lastActive: string;
    accountCreated: string;
  };
  
  // Subscription Info
  subscription?: {
    plan: string; // 'basic', 'ai_plus', 'helicopter_parent'
    status: 'active' | 'trial' | 'expired' | 'canceled';
    trialEndsAt?: string;
    renewsAt?: string;
    canceledAt?: string;
  };
}

export function ParentProfile({ accessToken, userId, onBack, onViewChild }: ParentProfileProps) {
  const [profile, setProfile] = useState<ParentProfileData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/get-parent-profile`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setProfile(data.profile);
      } else {
        setError('Failed to load profile');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setError('Network error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    setError('');

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/update-parent-profile`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(profile),
        }
      );

      if (response.ok) {
        setIsEditing(false);
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to save profile');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      setError('Network error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB');
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file');
      return;
    }

    setUploadingImage(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/upload-profile-picture`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
          body: formData,
        }
      );

      if (response.ok) {
        const data = await response.json();
        setProfile(prev => prev ? { ...prev, profilePicture: data.url } : null);
      } else {
        setError('Failed to upload image');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      setError('Network error');
    } finally {
      setUploadingImage(false);
    }
  };

  const getPlanDisplayName = (plan: string) => {
    const plans: Record<string, string> = {
      basic: 'Basic',
      ai_plus: 'AI+',
      helicopter_parent: 'Helicopter Parent',
    };
    return plans[plan] || plan;
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      active: 'default',
      trial: 'secondary',
      expired: 'destructive',
      canceled: 'outline',
    };
    return variants[status] || 'outline';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f5f1]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#5b8fa3] mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f5f1]">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Error</CardTitle>
            <CardDescription>{error || 'Profile not found'}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={onBack}>Go Back</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f5f1]">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={onBack}>
              <X className="w-4 h-4 mr-2" />
              Back
            </Button>
            {!isEditing ? (
              <Button
                onClick={() => setIsEditing(true)}
                variant="outline"
                className="border-[#5b8fa3] text-[#5b8fa3] hover:bg-[#5b8fa3]/10"
              >
                <Edit2 className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button
                  onClick={() => setIsEditing(false)}
                  variant="outline"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSaveProfile}
                  disabled={isSaving}
                  className="bg-[#5b8fa3] hover:bg-[#4a7a8c] text-white"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6 border border-red-200">
            {error}
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Profile Summary */}
          <div className="lg:col-span-1 space-y-6">
            {/* Profile Picture & Basic Info */}
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="relative inline-block mb-4">
                    <Avatar className="w-32 h-32">
                      <AvatarImage src={profile.profilePicture} />
                      <AvatarFallback className="bg-[#5b8fa3] text-white text-3xl">
                        {profile.displayName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {isEditing && (
                      <label className="absolute bottom-0 right-0 w-10 h-10 bg-[#5b8fa3] rounded-full flex items-center justify-center cursor-pointer hover:bg-[#4a7a8c] transition-colors">
                        <Camera className="w-5 h-5 text-white" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                          disabled={uploadingImage}
                        />
                      </label>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="space-y-3">
                      <Input
                        value={profile.displayName}
                        onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
                        className="text-center text-xl font-semibold"
                      />
                    </div>
                  ) : (
                    <>
                      <h1 className="text-2xl font-semibold text-[#2c2c2c] mb-1">
                        {profile.displayName}
                      </h1>
                      {profile.relationship && (
                        <Badge variant="secondary" className="mb-2">
                          {profile.relationship}
                        </Badge>
                      )}
                    </>
                  )}

                  <div className="flex flex-col gap-2 mt-3 text-sm text-muted-foreground">
                    <div className="flex items-center justify-center gap-2">
                      <Mail className="w-4 h-4" />
                      <span className="truncate">{profile.email}</span>
                    </div>
                    {profile.phone && (
                      <div className="flex items-center justify-center gap-2">
                        <Phone className="w-4 h-4" />
                        <span>{profile.phone}</span>
                      </div>
                    )}
                    {profile.location && (
                      <div className="flex items-center justify-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span>{profile.location}</span>
                      </div>
                    )}
                  </div>

                  {profile.pronouns && (
                    <Badge variant="outline" className="mt-3">
                      {profile.pronouns}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Subscription Info */}
            {profile.subscription && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-[#2c2c2c] flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-[#5b8fa3]" />
                    Subscription
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Plan</span>
                    <Badge className="bg-[#5b8fa3] hover:bg-[#4a7a8c]">
                      {getPlanDisplayName(profile.subscription.plan)}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <Badge variant={getStatusBadge(profile.subscription.status)}>
                      {profile.subscription.status}
                    </Badge>
                  </div>
                  {profile.subscription.trialEndsAt && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Trial Ends</span>
                      <span className="text-sm font-medium">
                        {new Date(profile.subscription.trialEndsAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  {profile.subscription.renewsAt && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Renews</span>
                      <span className="text-sm font-medium">
                        {new Date(profile.subscription.renewsAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-[#2c2c2c] flex items-center gap-2">
                  <Heart className="w-5 h-5 text-[#5b8fa3]" />
                  Memory Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total Created</span>
                  <span className="font-semibold text-[#2c2c2c]">{profile.stats.memoriesCreated}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Scheduled</span>
                  <span className="font-semibold text-[#5b8fa3]">{profile.stats.memoriesScheduled}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Delivered</span>
                  <span className="font-semibold text-[#ff9f7f]">{profile.stats.memoriesDelivered}</span>
                </div>
                <div className="pt-3 border-t border-gray-200">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-muted-foreground">Storage</span>
                    <span className="text-sm font-medium">{profile.stats.storageUsed} / {profile.stats.storageLimit}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-[#5b8fa3] h-2 rounded-full"
                      style={{ 
                        width: `${(parseFloat(profile.stats.storageUsed) / parseFloat(profile.stats.storageLimit)) * 100}%` 
                      }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Detailed Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Children */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-[#2c2c2c] flex items-center gap-2">
                    <Users className="w-5 h-5 text-[#ff9f7f]" />
                    My Children ({profile.children.length})
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-[#ff9f7f] text-[#ff9f7f] hover:bg-[#ff9f7f]/10"
                  >
                    <Baby className="w-4 h-4 mr-2" />
                    Add Child
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {profile.children.length === 0 ? (
                  <div className="text-center py-12">
                    <Baby className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-20" />
                    <p className="text-muted-foreground mb-4">No children added yet</p>
                    <Button className="bg-[#ff9f7f] hover:bg-[#ff8c66] text-white">
                      <Baby className="w-4 h-4 mr-2" />
                      Add Your First Child
                    </Button>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    {profile.children.map((child) => (
                      <Card key={child.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => onViewChild?.(child.id)}>
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3 mb-3">
                            <Avatar className="w-16 h-16">
                              <AvatarImage src={child.profilePicture} />
                              <AvatarFallback className="bg-[#ff9f7f] text-white text-lg">
                                {child.displayName.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-semibold text-[#2c2c2c] truncate">{child.displayName}</h4>
                              <p className="text-sm text-muted-foreground">{child.age} years old</p>
                            </div>
                          </div>
                          <div className="flex gap-4 text-sm">
                            <div>
                              <span className="text-muted-foreground">Memories:</span>
                              <span className="font-medium text-[#2c2c2c] ml-1">{child.memoriesCount}</span>
                            </div>
                            {child.lastMemory && (
                              <div>
                                <span className="text-muted-foreground">Last:</span>
                                <span className="font-medium text-[#2c2c2c] ml-1">
                                  {new Date(child.lastMemory).toLocaleDateString()}
                                </span>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* About Me */}
            <Card>
              <CardHeader>
                <CardTitle className="text-[#2c2c2c]">About Me</CardTitle>
                <CardDescription>Tell your children about yourself</CardDescription>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <Textarea
                    value={profile.bio || ''}
                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                    placeholder="Share something about yourself..."
                    className="min-h-[100px]"
                  />
                ) : (
                  <p className="text-muted-foreground leading-relaxed">
                    {profile.bio || 'No bio added yet. Click "Edit Profile" to add one!'}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Personal Details */}
            <Card>
              <CardHeader>
                <CardTitle className="text-[#2c2c2c]">Personal Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-medium text-[#2c2c2c] mb-2">
                      Date of Birth
                    </Label>
                    {isEditing ? (
                      <Input
                        type="date"
                        value={profile.dateOfBirth || ''}
                        onChange={(e) => setProfile({ ...profile, dateOfBirth: e.target.value })}
                      />
                    ) : (
                      <p className="text-muted-foreground">
                        {profile.dateOfBirth 
                          ? new Date(profile.dateOfBirth).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })
                          : 'Not specified'
                        }
                      </p>
                    )}
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-[#2c2c2c] mb-2">
                      Phone Number
                    </Label>
                    {isEditing ? (
                      <Input
                        type="tel"
                        value={profile.phone || ''}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                        placeholder="+1 (555) 123-4567"
                      />
                    ) : (
                      <p className="text-muted-foreground">{profile.phone || 'Not provided'}</p>
                    )}
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-[#2c2c2c] mb-2">
                      Gender
                    </Label>
                    {isEditing ? (
                      <Input
                        value={profile.gender || ''}
                        onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
                        placeholder="Optional"
                      />
                    ) : (
                      <p className="text-muted-foreground">{profile.gender || 'Not specified'}</p>
                    )}
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-[#2c2c2c] mb-2">
                      Pronouns
                    </Label>
                    {isEditing ? (
                      <Input
                        value={profile.pronouns || ''}
                        onChange={(e) => setProfile({ ...profile, pronouns: e.target.value })}
                        placeholder="e.g., she/her, he/him, they/them"
                      />
                    ) : (
                      <p className="text-muted-foreground">{profile.pronouns || 'Not specified'}</p>
                    )}
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-[#2c2c2c] mb-2">
                      Relationship
                    </Label>
                    {isEditing ? (
                      <Input
                        value={profile.relationship || ''}
                        onChange={(e) => setProfile({ ...profile, relationship: e.target.value })}
                        placeholder="e.g., Mother, Father, Guardian"
                      />
                    ) : (
                      <p className="text-muted-foreground">{profile.relationship || 'Not specified'}</p>
                    )}
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-[#2c2c2c] mb-2">
                      Location
                    </Label>
                    {isEditing ? (
                      <Input
                        value={profile.location || ''}
                        onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                        placeholder="City, Country"
                      />
                    ) : (
                      <p className="text-muted-foreground">{profile.location || 'Not specified'}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Professional Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-[#2c2c2c]">Professional Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-medium text-[#2c2c2c] mb-2">
                      Occupation
                    </Label>
                    {isEditing ? (
                      <Input
                        value={profile.occupation || ''}
                        onChange={(e) => setProfile({ ...profile, occupation: e.target.value })}
                        placeholder="Your job title"
                      />
                    ) : (
                      <p className="text-muted-foreground">{profile.occupation || 'Not specified'}</p>
                    )}
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-[#2c2c2c] mb-2">
                      Company
                    </Label>
                    {isEditing ? (
                      <Input
                        value={profile.company || ''}
                        onChange={(e) => setProfile({ ...profile, company: e.target.value })}
                        placeholder="Where you work"
                      />
                    ) : (
                      <p className="text-muted-foreground">{profile.company || 'Not specified'}</p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <Label className="text-sm font-medium text-[#2c2c2c] mb-2">
                      Education
                    </Label>
                    {isEditing ? (
                      <Input
                        value={profile.education || ''}
                        onChange={(e) => setProfile({ ...profile, education: e.target.value })}
                        placeholder="Your education background"
                      />
                    ) : (
                      <p className="text-muted-foreground">{profile.education || 'Not specified'}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Partner Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-[#2c2c2c]">Partner Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-medium text-[#2c2c2c] mb-2">
                      Partner Name
                    </Label>
                    {isEditing ? (
                      <Input
                        value={profile.partnerName || ''}
                        onChange={(e) => setProfile({ ...profile, partnerName: e.target.value })}
                        placeholder="Optional"
                      />
                    ) : (
                      <p className="text-muted-foreground">{profile.partnerName || 'Not specified'}</p>
                    )}
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-[#2c2c2c] mb-2">
                      Partner Email
                    </Label>
                    {isEditing ? (
                      <Input
                        type="email"
                        value={profile.partnerEmail || ''}
                        onChange={(e) => setProfile({ ...profile, partnerEmail: e.target.value })}
                        placeholder="partner@email.com"
                      />
                    ) : (
                      <p className="text-muted-foreground">{profile.partnerEmail || 'Not specified'}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Emergency Contact */}
            <Card>
              <CardHeader>
                <CardTitle className="text-[#2c2c2c] flex items-center gap-2">
                  <Shield className="w-5 h-5 text-[#5b8fa3]" />
                  Emergency Contact
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-medium text-[#2c2c2c] mb-2">
                      Contact Name
                    </Label>
                    {isEditing ? (
                      <Input
                        value={profile.emergencyContactName || ''}
                        onChange={(e) => setProfile({ ...profile, emergencyContactName: e.target.value })}
                        placeholder="Full name"
                      />
                    ) : (
                      <p className="text-muted-foreground">{profile.emergencyContactName || 'Not specified'}</p>
                    )}
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-[#2c2c2c] mb-2">
                      Contact Phone
                    </Label>
                    {isEditing ? (
                      <Input
                        type="tel"
                        value={profile.emergencyContactPhone || ''}
                        onChange={(e) => setProfile({ ...profile, emergencyContactPhone: e.target.value })}
                        placeholder="+1 (555) 123-4567"
                      />
                    ) : (
                      <p className="text-muted-foreground">{profile.emergencyContactPhone || 'Not specified'}</p>
                    )}
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-[#2c2c2c] mb-2">
                      Relationship
                    </Label>
                    {isEditing ? (
                      <Input
                        value={profile.emergencyContactRelationship || ''}
                        onChange={(e) => setProfile({ ...profile, emergencyContactRelationship: e.target.value })}
                        placeholder="e.g., Sibling, Friend"
                      />
                    ) : (
                      <p className="text-muted-foreground">{profile.emergencyContactRelationship || 'Not specified'}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Interests */}
            <Card>
              <CardHeader>
                <CardTitle className="text-[#2c2c2c]">Interests & Hobbies</CardTitle>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <Input
                    value={profile.interests?.join(', ') || ''}
                    onChange={(e) => setProfile({
                      ...profile,
                      interests: e.target.value.split(',').map(i => i.trim()).filter(Boolean)
                    })}
                    placeholder="Reading, Cooking, Travel... (comma separated)"
                  />
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {profile.interests && profile.interests.length > 0 ? (
                      profile.interests.map((interest, index) => (
                        <Badge key={index} variant="secondary" className="bg-[#5b8fa3]/10 text-[#5b8fa3] border-[#5b8fa3]/20">
                          {interest}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">No interests added yet</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Account Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-[#2c2c2c]">Account Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Account Created:</span>
                    <p className="font-medium text-[#2c2c2c] mt-1">
                      {new Date(profile.stats.accountCreated).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Last Active:</span>
                    <p className="font-medium text-[#2c2c2c] mt-1">
                      {new Date(profile.stats.lastActive).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}