import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { User, Lock } from 'lucide-react';
import { authAPI, userAPI, uploadAPI } from '../../services/endpoints';
import useAuth from '../../hooks/useAuth';
import { ListSkeleton } from '../../components/shared/Skeleton';
import ErrorState from '../../components/shared/ErrorState';
import { motion as Motion } from 'framer-motion';
import ProfileCard from '../../components/profile/ProfileCard';
import EditProfileModal from '../../components/profile/EditProfileModal';

const TABS = [
  { id: 'profile', label: 'Profile', Icon: User },
  { id: 'password', label: 'Password', Icon: Lock },
];

const inputClass =
  'w-full px-3 py-2.5 bg-ed-canvas border border-ed-rule text-ed-ink placeholder-ed-ink-soft/50 text-sm outline-none transition-colors focus:border-ed-wine focus:ring-1 focus:ring-ed-wine/20';

const AdminProfile = () => {
  const { user, refreshUser } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('profile');
  const [editOpen, setEditOpen] = useState(false);

  const { data: profileData, isLoading, isError, error } = useQuery({
    queryKey: ['adminProfile'],
    queryFn: async () => {
      const { data } = await authAPI.getProfile();
      return data;
    },
    staleTime: 30_000,
  });

  const profile = profileData?.data || user;

  const { register: registerPassword, handleSubmit: handleSubmitPassword, reset: resetPassword, formState: { errors: passwordErrors } } = useForm();

  const updateMutation = useMutation({
    mutationFn: (data) => userAPI.updateProfile({ name: data.name }),
    onSuccess: async () => {
      toast.success('Profile updated');
      await refreshUser();
      queryClient.invalidateQueries({ queryKey: ['adminProfile'] });
      setEditOpen(false);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update profile'),
  });

  const passwordMutation = useMutation({
    mutationFn: (data) => userAPI.changePassword(data),
    onSuccess: () => {
      toast.success('Password changed successfully');
      resetPassword();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to change password'),
  });

  const imageMutation = useMutation({
    mutationFn: (file) => uploadAPI.profileImage(file),
    onSuccess: async () => {
      toast.success('Profile photo updated');
      await refreshUser();
      queryClient.invalidateQueries({ queryKey: ['adminProfile'] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Upload failed'),
  });

  if (isLoading) return <div className="max-w-3xl mx-auto space-y-6"><ListSkeleton count={3} /></div>;
  if (isError) return <ErrorState message={error?.message || 'Failed to load profile'} onRetry={() => queryClient.invalidateQueries({ queryKey: ['adminProfile'] })} />;

  return (
    <Motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto">
      <header className="mb-6">
        <p className="text-[10px] uppercase tracking-[0.22em] text-ed-wine">Account</p>
        <h1 className="font-display text-3xl sm:text-4xl text-ed-ink mt-1">Admin Profile</h1>
        <p className="text-sm text-ed-ink-soft mt-1.5">
          Your identity, credentials, and account-level contact details.
        </p>
      </header>

      <ProfileCard
        name={profile?.name || user?.name}
        email={profile?.email || user?.email}
        phone={profile?.phone || user?.phone}
        avatarSrc={user?.profileImage}
        roleLabel="Admin"
        onEdit={() => setEditOpen(true)}
        onAvatarChange={(file) => imageMutation.mutate(file)}
        uploading={imageMutation.isPending}
      />

      {/* Tabs */}
      <div className="flex border border-ed-rule bg-ed-canvas mt-6" role="tablist" aria-label="Profile sections">
        {TABS.map((tab, i) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 flex-1 justify-center py-3 min-h-[44px] text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
              i > 0 ? 'border-l border-ed-rule' : ''
            } ${activeTab === tab.id ? 'bg-ed-wine text-ed-canvas' : 'text-ed-ink-soft hover:bg-ed-parchment'}`}
          >
            {tab.Icon && <tab.Icon size={14} />} {tab.label}
          </button>
        ))}
      </div>

      {/* Read-only account details */}
      {activeTab === 'profile' && (
        <section className="bg-ed-canvas border border-ed-rule mt-4">
          <div className="px-5 py-3 border-b border-ed-rule">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ed-ink-soft/70">
              Account Details
            </h3>
          </div>
          <dl>
            {[
              { label: 'Full Name', value: profile?.name || user?.name || '—' },
              { label: 'Email', value: profile?.email || user?.email || '—' },
              { label: 'Phone', value: profile?.phone || user?.phone || '—' },
            ].map((row) => (
              <div
                key={row.label}
                className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6 px-5 py-3.5 border-b border-ed-rule last:border-0"
              >
                <dt className="text-[10px] uppercase tracking-[0.16em] text-ed-ink-soft/70 sm:w-32 shrink-0">
                  {row.label}
                </dt>
                <dd className="text-sm text-ed-ink break-words">{row.value}</dd>
              </div>
            ))}
          </dl>
          <p className="px-5 py-3 text-[11px] text-ed-ink-soft/70 border-t border-ed-rule">
            Email and phone are managed at the account level — only your name can be changed here.
          </p>
        </section>
      )}

      {/* Password Form */}
      {activeTab === 'password' && (
        <section className="bg-ed-canvas border border-ed-rule mt-4">
          <div className="px-5 py-3 border-b border-ed-rule">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ed-ink-soft/70">
              Change Password
            </h3>
            <p className="text-[11px] text-ed-ink-soft/60 mt-1">
              You will remain logged in after changing your password.
            </p>
          </div>
          <form onSubmit={handleSubmitPassword((data) => passwordMutation.mutate(data))} className="p-5 space-y-4">
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ed-ink-soft/70 mb-1.5">
                Current Password
              </label>
              <input
                type="password"
                {...registerPassword('currentPassword', { required: 'Required' })}
                className={inputClass}
              />
              {passwordErrors.currentPassword && (
                <p className="text-red-600 text-xs mt-1">{passwordErrors.currentPassword.message}</p>
              )}
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ed-ink-soft/70 mb-1.5">
                New Password
              </label>
              <input
                type="password"
                {...registerPassword('newPassword', {
                  required: 'Required',
                  minLength: { value: 8, message: 'Min 8 characters' },
                  pattern: { value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, message: 'Must include uppercase, lowercase, and number' },
                })}
                className={inputClass}
              />
              {passwordErrors.newPassword && (
                <p className="text-red-600 text-xs mt-1">{passwordErrors.newPassword.message}</p>
              )}
            </div>
            <button
              type="submit"
              disabled={passwordMutation.isPending}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] bg-ed-wine text-ed-canvas text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-ed-ink transition-colors disabled:opacity-50"
            >
              <Lock size={14} /> {passwordMutation.isPending ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        </section>
      )}

      <EditProfileModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Update Profile"
        defaultValues={{ name: profile?.name || user?.name || '' }}
        fields={[
          {
            name: 'name',
            label: 'Full Name',
            placeholder: 'Your name',
            validation: {
              required: 'Name is required',
              minLength: { value: 2, message: 'Min 2 characters' },
              maxLength: { value: 50, message: 'Max 50 characters' },
            },
          },
          { name: 'email', label: 'Email', readOnly: true, readOnlyValue: profile?.email || user?.email, readOnlyNote: 'Email cannot be changed' },
          { name: 'phone', label: 'Phone', readOnly: true, readOnlyValue: profile?.phone || user?.phone || 'Not set', readOnlyNote: 'Phone cannot be changed here' },
        ]}
        isPending={updateMutation.isPending}
        onSubmit={(values) => updateMutation.mutateAsync({ name: values.name })}
      />
    </Motion.div>
  );
};

export default AdminProfile;
