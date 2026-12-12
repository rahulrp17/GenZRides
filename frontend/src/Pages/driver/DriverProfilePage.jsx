import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { motion as Motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { User, Lock, Car } from 'lucide-react';
import { driverAPI, userAPI, uploadAPI, vehicleAPI } from '../../services/endpoints';
import useAuth from '../../hooks/useAuth';
import { CardSkeleton } from '../../components/shared/Skeleton';
import ErrorState from '../../components/shared/ErrorState';
import ProfileCard from '../../components/profile/ProfileCard';
import ProfileTabs from '../../components/profile/ProfileTabs';
import { LedgerPanel, LedgerRows, LedgerGrid } from '../../components/profile/ProfileLedger';
import EditProfileModal from '../../components/profile/EditProfileModal';

const TABS = [
  { id: 'profile', label: 'Profile', Icon: User },
  { id: 'vehicle', label: 'Vehicle', Icon: Car },
  { id: 'password', label: 'Password', Icon: Lock },
];

const STATUS_TONE = {
  Pending: 'border-amber-300 bg-amber-50 text-amber-800',
  Approved: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  Rejected: 'border-red-300 bg-red-50 text-red-700',
};

const MAX_YEAR = new Date().getFullYear() + 1;

const inputClass =
  'w-full px-3 py-2.5 bg-ed-canvas border border-ed-rule text-ed-ink placeholder-ed-ink-soft/50 text-sm outline-none transition-colors focus:border-ed-wine focus:ring-1 focus:ring-ed-wine/20';

const DriverProfile = () => {
  const { user, refreshUser } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('profile');
  const [editOpen, setEditOpen] = useState(false);

  const { data: profile, isLoading, isError, error } = useQuery({
    queryKey: ['driverProfile'],
    queryFn: async () => {
      const { data } = await driverAPI.getProfile();
      return data;
    },
    staleTime: 60_000,
  });

  // Live trip counts (completed/decided) — the profile doc counters only
  // ever counted completions, so Trips must come from statistics.
  const { data: statistics } = useQuery({
    queryKey: ['driverStats'],
    queryFn: async () => {
      const { data } = await driverAPI.getStatistics();
      return data;
    },
    staleTime: 30_000,
  });

  // Cab-type options for the vehicle-type select (pre-selected below).
  const { data: vehicleTypesData } = useQuery({
    queryKey: ['vehicleTypes'],
    queryFn: async () => {
      const { data } = await vehicleAPI.getAll();
      return data;
    },
    staleTime: 5 * 60_000,
  });

  const { register: registerPassword, handleSubmit: handleSubmitPassword, reset: resetPassword, formState: { errors: passwordErrors } } = useForm();

  const updateMutation = useMutation({
    mutationFn: async ({ name, vehicle }) => {
      // Two backend-supported updates: user name + driver vehicle fields.
      const calls = [];
      if (name !== undefined) calls.push(userAPI.updateProfile({ name }));
      if (vehicle && Object.keys(vehicle).length > 0) calls.push(driverAPI.updateProfile(vehicle));
      await Promise.all(calls);
    },
    onSuccess: async () => {
      toast.success('Profile updated');
      await refreshUser();
      queryClient.invalidateQueries({ queryKey: ['driverProfile'] });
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
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Upload failed'),
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 pt-2 sm:pt-4">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }
  if (isError) return <ErrorState message={error?.message || 'Failed to load profile'} onRetry={() => queryClient.invalidateQueries({ queryKey: ['driverProfile'] })} />;

  const d = profile?.data || {};
  const vehicleType = typeof d.vehicleType === 'object' ? d.vehicleType : null;
  const statsData = statistics?.data || {};
  // Decided trips (completed + cancelled) from live statistics — the
  // profile-doc totalTrips historically counted completions only.
  const tripsCompleted = statsData.completedTrips ?? d.completedTrips ?? 0;
  const tripsTotal = statsData.totalTrips ?? d.totalTrips ?? 0;
  const vehicleOptions = (vehicleTypesData?.vehicles || [])
    .filter((v) => v.isActive !== false)
    .map((v) => ({ value: v._id, label: `${v.name}${v.seats ? ` — ${v.seats} seats` : ''}` }));

  const badges = [];
  if (d.approvalStatus) {
    badges.push({ label: d.approvalStatus, className: STATUS_TONE[d.approvalStatus] });
  }
  if (d.isOnline) badges.push({ label: 'Online', className: 'border-emerald-300 bg-emerald-50 text-emerald-800' });
  if (d.documents?.documentVerification && d.documents.documentVerification !== 'Pending') {
    badges.push({ label: `Docs: ${d.documents.documentVerification}` });
  }

  const stats = [];
  if (d.rating != null) stats.push({ label: 'Rating', value: Number(d.rating).toFixed(1) });
  stats.push({ label: 'Trips', value: `${tripsCompleted}/${tripsTotal}` });
  if (vehicleType?.seats) stats.push({ label: 'Seats', value: vehicleType.seats });
  if (vehicleType?.name) stats.push({ label: 'Cab Type', value: vehicleType.name });

  const editDefaults = {
    name: user?.name || '',
    vehicleType: vehicleType?._id || (typeof d.vehicleType === 'string' ? d.vehicleType : '') || '',
    vehicleBrand: d.vehicleBrand || '',
    vehicleModel: d.vehicleModel || '',
    vehicleColor: d.vehicleColor || '',
    vehicleYear: d.vehicleYear ?? '',
  };

  return (
    <Motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto">
      <header className="mb-6">
        <p className="text-[10px] uppercase tracking-[0.22em] text-ed-wine">Driver record</p>
        <h1 className="font-display text-3xl sm:text-4xl text-ed-ink mt-1">Driver Profile</h1>
        <p className="text-sm text-ed-ink-soft mt-1.5">
          Identity, vehicle assignment, and sign-in credentials.
        </p>
      </header>

      <ProfileCard
        name={user?.name}
        email={user?.email}
        phone={user?.phone}
        avatarSrc={user?.profileImage || d.documents?.profilePhoto}
        roleLabel="Driver"
        badges={badges}
        stats={stats}
        onEdit={() => setEditOpen(true)}
        onAvatarChange={(file) => imageMutation.mutate(file)}
        uploading={imageMutation.isPending}
      />

      <div className="mt-6">
        <ProfileTabs tabs={TABS} active={activeTab} onChange={setActiveTab} />
      </div>

      {/* Account details (read-only, from backend) */}
      {activeTab === 'profile' && (
        <LedgerPanel
          title="Account Details"
          footnote="License and identity details are verified by support — only name and vehicle info can be edited here."
          className="mt-4"
        >
          <LedgerRows
            rows={[
              { label: 'Full Name', value: user?.name || '—' },
              { label: 'Email', value: user?.email || '—' },
              { label: 'Phone', value: user?.phone || '—', mono: true },
              { label: 'License Number', value: d.licenseNumber || '—', mono: true },
              {
                label: 'Aadhaar',
                value: d.aadhaarNumber ? `**** **** ${String(d.aadhaarNumber).slice(-4)}` : '—',
                mono: true,
              },
            ]}
          />
        </LedgerPanel>
      )}

      {/* Vehicle details (read-only snapshot; editable fields live in Update Profile) */}
      {activeTab === 'vehicle' && (
        <div className="mt-4 space-y-4">
          {vehicleType && (
            <div className="bg-ed-canvas border border-ed-rule border-l-[3px] border-l-ed-wine px-5 py-4">
              <p className="text-[10px] uppercase tracking-[0.16em] text-ed-ink-soft/70">Assigned Cab Type</p>
              <p className="font-display text-xl text-ed-ink mt-1">{vehicleType.name || 'N/A'}</p>
              {vehicleType.seats && (
                <p className="text-[11px] text-ed-ink-soft/70 mt-0.5">{vehicleType.seats} seats</p>
              )}
            </div>
          )}
          <LedgerPanel title="Vehicle Details">
            <LedgerGrid
              rows={[
                { label: 'Brand', value: d.vehicleBrand || '—' },
                { label: 'Model', value: d.vehicleModel || '—' },
                { label: 'Color', value: d.vehicleColor || '—' },
                { label: 'Year', value: d.vehicleYear || '—' },
                { label: 'Vehicle Number', value: d.vehicleNumber || '—' },
                { label: 'Seats', value: d.seats ?? '—' },
              ]}
            />
          </LedgerPanel>
        </div>
      )}

      {/* Password */}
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
        defaultValues={editDefaults}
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
          {
            name: 'vehicleType',
            label: 'Cab Type',
            type: 'select',
            options: vehicleOptions,
            hint: vehicleType?.name ? `Currently: ${vehicleType.name} — changing cab type updates your fare slab` : 'Changing cab type updates your fare slab',
            validation: { required: 'Please choose your cab type' },
          },
          {
            name: 'vehicleBrand',
            label: 'Vehicle Brand',
            placeholder: 'e.g. Maruti',
            validation: { required: 'Brand is required' },
          },
          {
            name: 'vehicleModel',
            label: 'Vehicle Model',
            placeholder: 'e.g. Swift',
            validation: { required: 'Model is required' },
          },
          {
            name: 'vehicleColor',
            label: 'Vehicle Color',
            placeholder: 'e.g. White',
            validation: { required: 'Color is required' },
          },
          {
            name: 'vehicleYear',
            label: 'Vehicle Year',
            type: 'number',
            placeholder: `1990–${MAX_YEAR}`,
            validation: {
              required: 'Year is required',
              min: { value: 1990, message: 'Must be 1990 or later' },
              max: { value: MAX_YEAR, message: `Must be ${MAX_YEAR} or earlier` },
            },
          },
          { name: 'vehicleNumber', label: 'Vehicle Number', readOnly: true, readOnlyValue: d.vehicleNumber || '—', readOnlyNote: 'Set at registration — contact support to change' },
        ]}
        isPending={updateMutation.isPending}
        onSubmit={(values) =>
          updateMutation.mutateAsync({
            name: values.name,
            vehicle: {
              vehicleType: values.vehicleType,
              vehicleBrand: values.vehicleBrand,
              vehicleModel: values.vehicleModel,
              vehicleColor: values.vehicleColor,
              vehicleYear: values.vehicleYear,
            },
          })
        }
      />
    </Motion.div>
  );
};

export default DriverProfile;
