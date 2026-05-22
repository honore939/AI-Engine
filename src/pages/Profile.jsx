import { useState, useRef } from 'react';
import { Camera, Key, User, Building, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../services/api';
import { API_BASE } from '../services/baseUrl';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user = {}, kuvugururaMakuru } = useAuth();
  const avatarInputRef = useRef(null);
  const [activeTab, setActiveTab] = useState('profile');
  const [saving, setSaving] = useState(false);

  const nameParts = (user.amazina || '').split(' ');
  const [profileData, setProfileData] = useState({
    firstName: nameParts[0] || '',
    lastName:  nameParts.slice(1).join(' ') || '',
    email:     user.email    || '',
    phone:     user.telefoni || '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword:     '',
    confirmPassword: '',
  });

  const avatarUrl = user.avatarUrl
    ? `${API_BASE}${user.avatarUrl}`
    : null;

  async function handleProfileSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('fullName', `${profileData.firstName} ${profileData.lastName}`.trim());
      fd.append('phone', profileData.phone);
      const res = await authApi.updateProfile(fd);
      if (res.ok) {
        localStorage.setItem('user', JSON.stringify(res.user));
        kuvugururaMakuru(res.user);
        toast.success('Profile updated!');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  }

  async function handleAvatarChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('avatar', file);
      const res = await authApi.updateProfile(fd);
      if (res.ok) {
        localStorage.setItem('user', JSON.stringify(res.user));
        kuvugururaMakuru(res.user);
        toast.success('Profile photo updated!');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to upload photo.');
    }
  }

  async function handlePasswordChange(e) {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword)
      return toast.error('New passwords do not match!');
    if (passwordData.newPassword.length < 8)
      return toast.error('Password must be at least 8 characters.');
    setSaving(true);
    try {
      await authApi.changePassword(passwordData.currentPassword, passwordData.newPassword);
      toast.success('Password changed successfully!');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.message || 'Failed to change password.');
    } finally {
      setSaving(false);
    }
  }

  const tabs = [
    { id: 'profile',  label: 'Profile Info' },
    { id: 'security', label: 'Security' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Account Settings</h1>

      {/* Tab bar */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === t.id
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
              }`}>
              {t.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        {/* Avatar card */}
        <Card className="lg:col-span-1">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="relative mx-auto h-32 w-32">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={user.amazina || 'Profile'}
                    className="h-full w-full rounded-full object-cover" />
                ) : (
                  <div className="h-full w-full rounded-full bg-blue-600 text-white flex items-center justify-center text-4xl font-bold">
                    {(user.amazina || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                <button type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  className="absolute bottom-0 right-0 rounded-full bg-blue-600 p-2 text-white hover:bg-blue-700 shadow-md transition-colors"
                  title="Change photo">
                  <Camera className="h-4 w-4" />
                </button>
                <input ref={avatarInputRef} type="file" accept="image/*"
                  className="hidden" onChange={handleAvatarChange} />
              </div>
              <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
                {user.amazina || 'User'}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
              <span className="mt-1 inline-block rounded-full bg-blue-100 dark:bg-blue-900/40 px-3 py-0.5 text-xs font-medium text-blue-700 dark:text-blue-300 capitalize">
                {user.role || 'User'}
              </span>
              <p className="mt-3 text-xs text-gray-400">Click the camera icon to update your photo</p>
            </div>
          </CardContent>
        </Card>

        {/* Main panel */}
        <div className="space-y-6 lg:col-span-2">

          {activeTab === 'profile' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5 text-blue-600" /> Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleProfileSave} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">First Name</label>
                      <input type="text" className="input mt-0"
                        value={profileData.firstName}
                        onChange={e => setProfileData(p => ({ ...p, firstName: e.target.value }))} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Last Name</label>
                      <input type="text" className="input mt-0"
                        value={profileData.lastName}
                        onChange={e => setProfileData(p => ({ ...p, lastName: e.target.value }))} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                    <input type="email" className="input mt-0" value={profileData.email} readOnly
                      title="Email cannot be changed"
                      style={{ cursor: 'not-allowed', opacity: 0.7 }} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone (WhatsApp)</label>
                    <input type="tel" className="input mt-0"
                      value={profileData.phone}
                      onChange={e => setProfileData(p => ({ ...p, phone: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role</label>
                    <input type="text" className="input mt-0" value={user.role || ''} readOnly
                      style={{ cursor: 'not-allowed', opacity: 0.7 }} />
                  </div>
                  <Button type="submit" variant="primary" disabled={saving}>
                    <Save className="h-4 w-4 mr-1" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {activeTab === 'security' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="h-5 w-5 text-blue-600" /> Change Password
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Current Password</label>
                    <input type="password" className="input mt-0"
                      value={passwordData.currentPassword}
                      onChange={e => setPasswordData(p => ({ ...p, currentPassword: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">New Password</label>
                    <input type="password" className="input mt-0"
                      value={passwordData.newPassword}
                      onChange={e => setPasswordData(p => ({ ...p, newPassword: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Confirm New Password</label>
                    <input type="password" className="input mt-0"
                      value={passwordData.confirmPassword}
                      onChange={e => setPasswordData(p => ({ ...p, confirmPassword: e.target.value }))} />
                  </div>
                  <Button type="submit" variant="primary" disabled={saving}>
                    {saving ? 'Saving...' : 'Change Password'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
