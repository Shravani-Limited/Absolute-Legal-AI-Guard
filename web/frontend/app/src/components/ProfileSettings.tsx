import React, { useState, useEffect } from 'react';
import { User, Mail, Lock, Bell, Upload, Check } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FormField } from '@/components/FormField';
import { PasswordStrengthIndicator } from '@/components/PasswordStrengthIndicator';
import { LoadingButton } from '@/components/LoadingButton';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useFormValidation } from '@/hooks/useFormValidation';
import { showSuccessToast, showErrorToast } from '@/utils/toast';
import { z } from 'zod';

/**
 * ProfileSettings component
 * 
 * Complete profile management interface
 * 
 * Features:
 * - Basic info editing (name, email)
 * - Avatar upload (max 2MB, jpg/png/gif)
 * - Password change with strength validation
 * - Notification preferences
 * - localStorage persistence
 * 
 * @example
 * ```tsx
 * <ProfileSettings />
 * ```
 */

interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
}

interface UserPreferences {
  emailNotifications: boolean;
  marketingEmails: boolean;
  weeklyReports: boolean;
  complianceAlerts: boolean;
}

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[a-z]/, 'Password must contain a lowercase letter')
    .regex(/\d/, 'Password must contain a number'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export const ProfileSettings: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile>({
    id: '1',
    name: '',
    email: '',
    createdAt: new Date().toISOString(),
  });
  
  const [preferences, setPreferences] = useState<UserPreferences>({
    emailNotifications: true,
    marketingEmails: false,
    weeklyReports: true,
    complianceAlerts: true,
  });

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  // Load profile from localStorage
  useEffect(() => {
    const storedProfile = localStorage.getItem('user:profile');
    const storedPreferences = localStorage.getItem('user:preferences');
    
    if (storedProfile) {
      try {
        setProfile(JSON.parse(storedProfile));
      } catch (error) {
        console.error('Failed to load profile:', error);
      }
    }
    
    if (storedPreferences) {
      try {
        setPreferences(JSON.parse(storedPreferences));
      } catch (error) {
        console.error('Failed to load preferences:', error);
      }
    }
  }, []);

  // Profile form validation
  const profileForm = useFormValidation({
    initialValues: {
      name: profile.name,
      email: profile.email,
    },
    schema: profileSchema,
    onSubmit: async (values) => {
      const updatedProfile = { ...profile, ...values };
      setProfile(updatedProfile);
      localStorage.setItem('user:profile', JSON.stringify(updatedProfile));
      showSuccessToast({
        title: 'Profile Updated',
        description: 'Your profile has been saved successfully.',
      });
    },
  });

  // Password form validation
  const passwordForm = useFormValidation({
    initialValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
    schema: passwordSchema,
    onSubmit: async (values) => {
      // In a real app, this would call an API
      // For now, just simulate success
      showSuccessToast({
        title: 'Password Changed',
        description: 'Your password has been updated successfully.',
      });
      passwordForm.reset();
    },
  });

  // Handle avatar upload
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      showErrorToast({
        title: 'Invalid File Type',
        description: 'Please upload a JPG, PNG, or GIF image.',
      });
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      showErrorToast({
        title: 'File Too Large',
        description: 'Please upload an image smaller than 2MB.',
      });
      return;
    }

    setIsUploadingAvatar(true);

    // Convert to base64
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setAvatarPreview(base64);
      
      // Save to profile
      const updatedProfile = { ...profile, avatar: base64 };
      setProfile(updatedProfile);
      localStorage.setItem('user:profile', JSON.stringify(updatedProfile));
      
      setIsUploadingAvatar(false);
      showSuccessToast({
        title: 'Avatar Updated',
        description: 'Your profile picture has been updated.',
      });
    };
    
    reader.onerror = () => {
      setIsUploadingAvatar(false);
      showErrorToast({
        title: 'Upload Failed',
        description: 'Failed to upload avatar. Please try again.',
      });
    };
    
    reader.readAsDataURL(file);
  };

  // Handle preference toggle
  const handlePreferenceToggle = (key: keyof UserPreferences) => {
    const updated = { ...preferences, [key]: !preferences[key] };
    setPreferences(updated);
    localStorage.setItem('user:preferences', JSON.stringify(updated));
    showSuccessToast({
      title: 'Preferences Updated',
      description: 'Your notification preferences have been saved.',
    });
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Profile Settings</h1>
        <p className="text-muted-foreground mt-2">
          Manage your account settings and preferences
        </p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="password">Password</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          {/* Avatar Section */}
          <Card>
            <CardHeader>
              <CardTitle>Profile Picture</CardTitle>
              <CardDescription>
                Upload a profile picture (JPG, PNG, or GIF, max 2MB)
              </CardDescription>
            </CardHeader>
            <CardContent className="flex items-center gap-6">
              <Avatar className="h-24 w-24">
                <AvatarImage src={avatarPreview || profile.avatar} />
                <AvatarFallback>
                  {profile.name.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
              <div>
                <input
                  type="file"
                  id="avatar-upload"
                  accept="image/jpeg,image/png,image/gif"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
                <LoadingButton
                  loading={isUploadingAvatar}
                  onClick={() => document.getElementById('avatar-upload')?.click()}
                  variant="outline"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Photo
                </LoadingButton>
                <p className="text-xs text-muted-foreground mt-2">
                  JPG, PNG or GIF. Max 2MB.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Basic Info Section */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>
                Update your name and email address
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={profileForm.handleSubmit} className="space-y-4">
                <FormField
                  name="name"
                  label="Full Name"
                  type="text"
                  value={profileForm.values.name}
                  onChange={profileForm.handleChange('name')}
                  onBlur={profileForm.handleBlur('name')}
                  error={profileForm.touched.name ? profileForm.errors.name : undefined}
                  isValid={profileForm.touched.name && !profileForm.errors.name}
                />

                <FormField
                  name="email"
                  label="Email Address"
                  type="email"
                  value={profileForm.values.email}
                  onChange={profileForm.handleChange('email')}
                  onBlur={profileForm.handleBlur('email')}
                  error={profileForm.touched.email ? profileForm.errors.email : undefined}
                  isValid={profileForm.touched.email && !profileForm.errors.email}
                  helpText="We'll never share your email with anyone else"
                />

                <LoadingButton
                  type="submit"
                  loading={profileForm.isSubmitting}
                  disabled={!profileForm.isValid}
                >
                  <Check className="h-4 w-4 mr-2" />
                  Save Changes
                </LoadingButton>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Password Tab */}
        <TabsContent value="password">
          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>
                Update your password to keep your account secure
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={passwordForm.handleSubmit} className="space-y-4">
                <FormField
                  name="currentPassword"
                  label="Current Password"
                  type="password"
                  value={passwordForm.values.currentPassword}
                  onChange={passwordForm.handleChange('currentPassword')}
                  onBlur={passwordForm.handleBlur('currentPassword')}
                  error={passwordForm.touched.currentPassword ? passwordForm.errors.currentPassword : undefined}
                />

                <FormField
                  name="newPassword"
                  label="New Password"
                  type="password"
                  value={passwordForm.values.newPassword}
                  onChange={passwordForm.handleChange('newPassword')}
                  onBlur={passwordForm.handleBlur('newPassword')}
                  error={passwordForm.touched.newPassword ? passwordForm.errors.newPassword : undefined}
                />

                {passwordForm.values.newPassword && (
                  <PasswordStrengthIndicator password={passwordForm.values.newPassword} />
                )}

                <FormField
                  name="confirmPassword"
                  label="Confirm New Password"
                  type="password"
                  value={passwordForm.values.confirmPassword}
                  onChange={passwordForm.handleChange('confirmPassword')}
                  onBlur={passwordForm.handleBlur('confirmPassword')}
                  error={passwordForm.touched.confirmPassword ? passwordForm.errors.confirmPassword : undefined}
                />

                <LoadingButton
                  type="submit"
                  loading={passwordForm.isSubmitting}
                  disabled={!passwordForm.isValid}
                >
                  <Lock className="h-4 w-4 mr-2" />
                  Update Password
                </LoadingButton>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Preferences Tab */}
        <TabsContent value="preferences">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Choose what notifications you want to receive
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="emailNotifications">Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive email notifications for important updates
                  </p>
                </div>
                <Switch
                  id="emailNotifications"
                  checked={preferences.emailNotifications}
                  onCheckedChange={() => handlePreferenceToggle('emailNotifications')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="marketingEmails">Marketing Emails</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive emails about new features and updates
                  </p>
                </div>
                <Switch
                  id="marketingEmails"
                  checked={preferences.marketingEmails}
                  onCheckedChange={() => handlePreferenceToggle('marketingEmails')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="weeklyReports">Weekly Reports</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive weekly compliance reports via email
                  </p>
                </div>
                <Switch
                  id="weeklyReports"
                  checked={preferences.weeklyReports}
                  onCheckedChange={() => handlePreferenceToggle('weeklyReports')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="complianceAlerts">Compliance Alerts</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive alerts about compliance issues
                  </p>
                </div>
                <Switch
                  id="complianceAlerts"
                  checked={preferences.complianceAlerts}
                  onCheckedChange={() => handlePreferenceToggle('complianceAlerts')}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
