import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { User, Lock } from 'lucide-react';
import { userAPI, uploadAPI } from '../../services/endpoints';
import useAuth from '../../hooks/useAuth';
import { motion as Motion } from 'framer-motion';
import ProfileCard from '../../components/profile/ProfileCard';
import ProfileTabs from '../../components/profile/ProfileTabs';
import { LedgerPanel, LedgerRows } from '../../components/profile/ProfileLedger';
import EditProfileModal from '../../components/profile/EditProfileModal';

const TABS = [
  { id: 'profile', label: 'Profile', Icon: User },
  { id: 'password', label: 'Password', Icon: Lock },
];

const inputClass =
  'w-full px-3 py-2.5 bg-ed-canvas border border-ed-rule text-ed-ink placeholder-ed-ink-soft/50 text-sm outline-none transition-colors focus:border-ed-wine focus:ring-1 focus:ring-ed-wine/20';

const Profile = () => {
  const { user, refreshUser } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('profile');
  const [editOpen, setEditOpen] = useState(false);

  const { register: registerPassword, handleSubmit: handleSubmitPassword, reset: resetPassword, formState: { errors: passwordErrors } } = useForm();

  const updateMutation = useMutation({
    mutationFn: (data) => userAPI.updateProfile({ name: data.name }),
    onSuccess: async () => {
      toast.success('Profile updated');
      await refreshUser();
      queryClient.invalidateQueries({ queryKey: ['customerProfile'] });
      setEditOpen(false);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update profile'),
  });

  const passwordMutation = useMutation({
    mutationFn: (data) => userAPI.changePassword(data),
    onSuccess: () => {
      toast.success('Password changed');
      resetPassword();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to change password'),
  });

  const imageMutation = useMutation({
    mutationFn: (file) => uploadAPI.profileImage(file),
    onSuccess: async () => {
      toast.success('Profile photo updated');
      await refreshUser();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Upload failed'),
  });

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : null;

  return (
    <Motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto">
      <header className="mb-6">
        <p className="text-[10px] uppercase tracking-[0.22em] text-ed-wine">Account</p>
        <h1 className="font-display text-3xl sm:text-4xl text-ed-ink mt-1">Profile Settings</h1>
        <p className="text-sm text-ed-ink-soft mt-1.5">
          Your contact details and sign-in credentials.
        </p>
      </header>

      <ProfileCard
        name={user?.name}
        email={user?.email}
        phone={user?.phone}
        avatarSrc={user?.profileImage}
        roleLabel="Customer"
        stats={memberSince ? [{ label: 'Member since', value: memberSince }] : []}
        onEdit={() => setEditOpen(true)}
        onAvatarChange={(file) => imageMutation.mutate(file)}
        uploading={imageMutation.isPending}
      />

      <div className="mt-6">
        <ProfileTabs tabs={TABS} active={activeTab} onChange={setActiveTab} />
      </div>

      {activeTab === 'profile' && (
        <LedgerPanel
          title="Account Details"
          footnote="Email and phone are managed by support — only your name can be changed here."
          className="mt-4"
        >
          <LedgerRows
            rows={[
              { label: 'Full Name', value: user?.name || '—' },
              { label: 'Email', value: user?.email || '—' },
              { label: 'Phone', value: user?.phone || '—', mono: true },
            ]}
          />
        </LedgerPanel>
      )}

      {activeTab === 'password' && (
        <LedgerPanel
          title="Change Password"
          description="You will remain logged in after changing your password."
          className="mt-4"
        >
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
        </LedgerPanel>
      )}

      <EditProfileModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Update Profile"
        defaultValues={{ name: user?.name || '' }}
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
          { name: 'email', label: 'Email', readOnly: true, readOnlyValue: user?.email, readOnlyNote: 'Email cannot be changed' },
          { name: 'phone', label: 'Phone', readOnly: true, readOnlyValue: user?.phone || 'Not set', readOnlyNote: 'Phone cannot be changed here' },
        ]}
        isPending={updateMutation.isPending}
        onSubmit={(values) => updateMutation.mutateAsync({ name: values.name })}
      />
    </Motion.div>
  );
};

export default Profile;
