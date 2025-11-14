import { useState, useEffect } from 'react';
import { Camera, Mail, Calendar, Heart, MapPin, Palette, Gift, Users, Upload, Edit2, Save, X } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { projectId } from '../utils/supabase/info';

interface ChildProfileProps {
  accessToken: string;
  userId: string;
  onBack: () => void;
}

interface ChildProfileData {
  // Basic Info
  id: string;
  displayName: string;
  email?: string;
  dateOfBirth: string;
  age: number;
  
  // Profile Details
  profilePicture?: string;
  favoriteColor?: string;
  nickname?: string;
  bio?: string;
  
  // Demographics
  gender?: string;
  pronouns?: string;
  location?: string;
  timezone?: string;
  
  // Interests & Preferences
  hobbies?: string[];
  favoriteSubjects?: string[];
  dreamJob?: string;
  favoriteBook?: string;
  favoriteMovie?: string;
  favoriteFood?: string;
  
  // Relationships
  parents: {
    id: string;
    name: string;
    email: string;
    relationship: string; // 'mother', 'father', 'guardian'
    profilePicture?: string;
  }[];
  
  // Activity Stats
  stats: {
    memoriesReceived: number;
    memoriesUnlocked: number;
    memoriesScheduled: number;
    lastActive: string;
    accountCreated: string;
  };
}

export function ChildProfile({ accessToken, userId, onBack }: ChildProfileProps) {
  const [profile, setProfile] = useState<ChildProfileData | null>(null);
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
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/get-child-profile`,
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
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/update-child-profile`,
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

  const calculateAge = (dateOfBirth: string): number => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f5f1]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ff9f7f] mx-auto mb-4"></div>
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
                className="border-[#ff9f7f] text-[#ff9f7f] hover:bg-[#ff9f7f]/10"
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
                  className="bg-[#ff9f7f] hover:bg-[#ff8c66] text-white"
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
                      <AvatarFallback className="bg-[#ff9f7f] text-white text-3xl">
                        {profile.displayName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {isEditing && (
                      <label className="absolute bottom-0 right-0 w-10 h-10 bg-[#ff9f7f] rounded-full flex items-center justify-center cursor-pointer hover:bg-[#ff8c66] transition-colors">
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
                      {profile.nickname && (
                        <p className="text-sm text-muted-foreground mb-2">
                          "{profile.nickname}"
                        </p>
                      )}
                    </>
                  )}

                  <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mt-3">
                    <Calendar className="w-4 h-4" />
                    <span>{calculateAge(profile.dateOfBirth)} years old</span>
                  </div>

                  {profile.pronouns && (
                    <Badge variant="secondary" className="mt-2">
                      {profile.pronouns}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-[#2c2c2c] flex items-center gap-2">
                  <Heart className="w-5 h-5 text-[#ff9f7f]" />
                  Memory Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total Received</span>
                  <span className="font-semibold text-[#2c2c2c]">{profile.stats.memoriesReceived}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Unlocked</span>
                  <span className="font-semibold text-[#ff9f7f]">{profile.stats.memoriesUnlocked}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Scheduled</span>
                  <span className="font-semibold text-[#5b8fa3]">{profile.stats.memoriesScheduled}</span>
                </div>
              </CardContent>
            </Card>

            {/* Parents */}
            <Card>
              <CardHeader>
                <CardTitle className="text-[#2c2c2c] flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#5b8fa3]" />
                  My Parents
                </CardTitle>
              </CardHeader>
              <CardContent>
                {profile.parents.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No parents connected yet
                  </p>
                ) : (
                  <div className="space-y-3">
                    {profile.parents.map((parent) => (
                      <div key={parent.id} className="flex items-center gap-3 p-3 bg-[#f8f5f1] rounded-lg">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={parent.profilePicture} />
                          <AvatarFallback className="bg-[#5b8fa3] text-white">
                            {parent.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-[#2c2c2c] truncate">{parent.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{parent.email}</p>
                          <Badge variant="outline" className="mt-1 text-xs">
                            {parent.relationship}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Detailed Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* About Me */}
            <Card>
              <CardHeader>
                <CardTitle className="text-[#2c2c2c]">About Me</CardTitle>
                <CardDescription>Tell us about yourself</CardDescription>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <Textarea
                    value={profile.bio || ''}
                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                    placeholder="Write a little bit about yourself..."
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
                    <Label className="text-sm font-medium text-[#2c2c2c] mb-2 flex items-center gap-2">
                      <Mail className="w-4 h-4 text-[#5b8fa3]" />
                      Email
                    </Label>
                    {isEditing ? (
                      <Input
                        type="email"
                        value={profile.email || ''}
                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                        placeholder="Optional"
                      />
                    ) : (
                      <p className="text-muted-foreground">{profile.email || 'Not provided'}</p>
                    )}
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-[#2c2c2c] mb-2 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#5b8fa3]" />
                      Date of Birth
                    </Label>
                    {isEditing ? (
                      <Input
                        type="date"
                        value={profile.dateOfBirth}
                        onChange={(e) => setProfile({ ...profile, dateOfBirth: e.target.value })}
                      />
                    ) : (
                      <p className="text-muted-foreground">
                        {new Date(profile.dateOfBirth).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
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
                    <Label className="text-sm font-medium text-[#2c2c2c] mb-2 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#5b8fa3]" />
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

                  <div>
                    <Label className="text-sm font-medium text-[#2c2c2c] mb-2 flex items-center gap-2">
                      <Palette className="w-4 h-4 text-[#ff9f7f]" />
                      Favorite Color
                    </Label>
                    {isEditing ? (
                      <Input
                        value={profile.favoriteColor || ''}
                        onChange={(e) => setProfile({ ...profile, favoriteColor: e.target.value })}
                        placeholder="Your favorite color"
                      />
                    ) : (
                      <p className="text-muted-foreground">{profile.favoriteColor || 'Not specified'}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Interests & Hobbies */}
            <Card>
              <CardHeader>
                <CardTitle className="text-[#2c2c2c] flex items-center gap-2">
                  <Gift className="w-5 h-5 text-[#ff9f7f]" />
                  Interests & Favorites
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <Label className="text-sm font-medium text-[#2c2c2c] mb-2">
                      Hobbies
                    </Label>
                    {isEditing ? (
                      <Input
                        value={profile.hobbies?.join(', ') || ''}
                        onChange={(e) => setProfile({
                          ...profile,
                          hobbies: e.target.value.split(',').map(h => h.trim()).filter(Boolean)
                        })}
                        placeholder="Reading, Sports, Music... (comma separated)"
                      />
                    ) : (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {profile.hobbies && profile.hobbies.length > 0 ? (
                          profile.hobbies.map((hobby, index) => (
                            <Badge key={index} variant="secondary" className="bg-[#ff9f7f]/10 text-[#ff9f7f] border-[#ff9f7f]/20">
                              {hobby}
                            </Badge>
                          ))
                        ) : (
                          <p className="text-sm text-muted-foreground">No hobbies added yet</p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-[#2c2c2c] mb-2">
                        Dream Job
                      </Label>
                      {isEditing ? (
                        <Input
                          value={profile.dreamJob || ''}
                          onChange={(e) => setProfile({ ...profile, dreamJob: e.target.value })}
                          placeholder="What do you want to be?"
                        />
                      ) : (
                        <p className="text-muted-foreground">{profile.dreamJob || 'Not specified'}</p>
                      )}
                    </div>

                    <div>
                      <Label className="text-sm font-medium text-[#2c2c2c] mb-2">
                        Favorite Book
                      </Label>
                      {isEditing ? (
                        <Input
                          value={profile.favoriteBook || ''}
                          onChange={(e) => setProfile({ ...profile, favoriteBook: e.target.value })}
                          placeholder="Your favorite book"
                        />
                      ) : (
                        <p className="text-muted-foreground">{profile.favoriteBook || 'Not specified'}</p>
                      )}
                    </div>

                    <div>
                      <Label className="text-sm font-medium text-[#2c2c2c] mb-2">
                        Favorite Movie
                      </Label>
                      {isEditing ? (
                        <Input
                          value={profile.favoriteMovie || ''}
                          onChange={(e) => setProfile({ ...profile, favoriteMovie: e.target.value })}
                          placeholder="Your favorite movie"
                        />
                      ) : (
                        <p className="text-muted-foreground">{profile.favoriteMovie || 'Not specified'}</p>
                      )}
                    </div>

                    <div>
                      <Label className="text-sm font-medium text-[#2c2c2c] mb-2">
                        Favorite Food
                      </Label>
                      {isEditing ? (
                        <Input
                          value={profile.favoriteFood || ''}
                          onChange={(e) => setProfile({ ...profile, favoriteFood: e.target.value })}
                          placeholder="Your favorite food"
                        />
                      ) : (
                        <p className="text-muted-foreground">{profile.favoriteFood || 'Not specified'}</p>
                      )}
                    </div>
                  </div>
                </div>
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