import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { Users, Eye, Ban, CheckCircle, Trash2, Search } from 'lucide-react';
import { adminAPI } from '../../services/endpoints';
import { TableSkeleton } from '../../components/shared/Skeleton';
import ErrorState from '../../components/shared/ErrorState';
import EmptyState from '../../components/shared/EmptyState';
import Pagination from '../../components/shared/Pagination';
import SearchBar from '../../components/shared/SearchBar';
import useDebounce from '../../hooks/useDebounce';
import Modal from '../../components/shared/Modal';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import GlassTable from '../../components/shared/GlassTable';
import Badge from '../../components/shared/Badge';
import { motion as Motion } from 'framer-motion';

const AVATAR_FALLBACK =
  'grid place-items-center w-8 h-8 rounded-full border border-ed-rule bg-ed-parchment text-ed-ink-soft/70 font-semibold text-[12px] shrink-0';

const ActionBtn = ({ onClick, label, icon: Icon, tone = 'neutral', disabled = false }) => {
  const tones = {
    neutral:
      'border-ed-rule bg-ed-canvas text-ed-ink-soft/70 hover:border-ed-ink/30 hover:text-ed-ink',
    danger:
      'border-ed-rule bg-ed-canvas text-ed-ink-soft/60 hover:border-red-300 hover:bg-red-50 hover:text-red-700',
    warm: 'border-ed-rule bg-ed-canvas text-amber-700 hover:border-amber-300 hover:bg-amber-50',
    good: 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
  };
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      disabled={disabled}
      className={`grid place-items-center w-8 h-8 rounded-[6px] border transition-colors disabled:opacity-40 ${tones[tone]}`}
    >
      {Icon && <Icon size={14} />}
    </button>
  );
};

const ManageCustomers = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  // Debounce typing → one request per pause, not one per keystroke.
  const debouncedSearch = useDebounce(search, 300);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [actionDialog, setActionDialog] = useState({ open: false, action: null, id: null, title: '', message: '' });
  const queryClient = useQueryClient();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['adminCustomers', page, debouncedSearch],
    queryFn: async () => {
      const { data } = await adminAPI.getCustomers({ page, limit: 10, search: debouncedSearch });
      return data;
    },
    staleTime: 30_000,
  });

  const blockMutation = useMutation({
    mutationFn: (id) => adminAPI.blockCustomer(id),
    onSuccess: () => { toast.success('Customer blocked'); queryClient.invalidateQueries({ queryKey: ['adminCustomers'] }); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed'),
  });

  const unblockMutation = useMutation({
    mutationFn: (id) => adminAPI.unblockCustomer(id),
    onSuccess: () => { toast.success('Customer unblocked'); queryClient.invalidateQueries({ queryKey: ['adminCustomers'] }); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => adminAPI.deleteCustomer(id),
    onSuccess: () => { toast.success('Customer deleted'); queryClient.invalidateQueries({ queryKey: ['adminCustomers'] }); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed'),
  });

  const customers = data?.customers || [];
  const pagination = data || {};

  if (isError) return <ErrorState message={error?.message || 'Failed to load customers'} onRetry={() => queryClient.invalidateQueries({ queryKey: ['adminCustomers'] })} />;

  const handleAction = (action, id) => {
    const actions = {
      block: { title: 'Block Customer', message: 'This customer will not be able to use the platform.' },
      unblock: { title: 'Unblock Customer', message: 'Restore this customer\'s access.' },
      delete: { title: 'Delete Customer', message: 'This action cannot be undone.' },
    };
    setActionDialog({ open: true, action, id, ...actions[action] });
  };

  const confirmAction = () => {
    if (actionDialog.action === 'block') blockMutation.mutate(actionDialog.id);
    else if (actionDialog.action === 'unblock') unblockMutation.mutate(actionDialog.id);
    else if (actionDialog.action === 'delete') deleteMutation.mutate(actionDialog.id);
  };

  const activeCount = customers.filter((c) => !c.isBlocked).length;
  const blockedCount = customers.length - activeCount;

  const Avatar = ({ c }) =>
    c.profileImage ? (
      <img src={c.profileImage} alt={c.name} className="w-8 h-8 rounded-full object-cover border border-ed-rule shrink-0" />
    ) : (
      <span className={AVATAR_FALLBACK}>{c.name?.charAt(0)?.toUpperCase() || 'C'}</span>
    );

  return (
    <Motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="space-y-4">
      {/* Masthead */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ed-rule pb-4">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-ed-wine">Rider base</p>
          <h1 className="font-editorial text-2xl sm:text-[28px] font-semibold text-ed-ink leading-tight mt-0.5">
            Customers
          </h1>
          <p className="text-[12px] text-ed-ink-soft/70 mt-1 tabular-nums">
            {pagination.total != null ? `${pagination.total} accounts` : `${customers.length} on this page`}
            {' · '}
            {activeCount} active, {blockedCount} blocked
          </p>
        </div>
        <div className="w-full sm:w-72">
          <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search customers…" />
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : customers.length === 0 ? (
        <EmptyState icon={Users} title="No customers found" description="No customers match your search." />
      ) : (
        <>
          {/* Desktop ledger */}
          <div className="hidden md:block">
            <GlassTable
              minWidth="720px"
              rowKey={(c) => c._id}
              columns={[
                {
                  header: 'Customer',
                  cell: (c) => (
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar c={c} />
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-ed-ink truncate">{c.name}</p>
                        <p className="text-[11px] text-ed-ink-soft/60 truncate">{c.email}</p>
                      </div>
                    </div>
                  ),
                },
                {
                  header: 'Phone',
                  cell: (c) => (
                    <span className="text-[13px] tabular-nums text-ed-ink-soft/80">{c.phone || '—'}</span>
                  ),
                },
                {
                  header: 'Joined',
                  cell: (c) => (
                    <span className="text-[12px] tabular-nums text-ed-ink-soft/70">
                      {c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-IN') : '—'}
                    </span>
                  ),
                },
                {
                  header: 'Status',
                  cell: (c) => (
                    <Badge variant={c.isBlocked ? 'danger' : 'success'}>
                      {c.isBlocked ? 'Blocked' : 'Active'}
                    </Badge>
                  ),
                },
                {
                  header: 'Actions',
                  tdClassName: 'text-right',
                  thClassName: 'text-right',
                  cell: (c) => (
                    <span className="inline-flex items-center justify-end gap-1">
                      <ActionBtn onClick={() => setSelectedCustomer(c)} label="View details" icon={Eye} />
                      <ActionBtn
                        onClick={() => handleAction(c.isBlocked ? 'unblock' : 'block', c._id)}
                        label={c.isBlocked ? 'Unblock customer' : 'Block customer'}
                        icon={c.isBlocked ? CheckCircle : Ban}
                        tone={c.isBlocked ? 'good' : 'warm'}
                      />
                      <ActionBtn
                        onClick={() => handleAction('delete', c._id)}
                        label="Delete customer"
                        icon={Trash2}
                        tone="danger"
                      />
                    </span>
                  ),
                },
              ]}
              rows={customers}
            />
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-2.5">
            {customers.map((c) => (
              <div key={c._id} className="rounded-[10px] border border-ed-rule bg-ed-canvas p-3.5 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-2 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <Avatar c={c} />
                    <span className="font-semibold text-[13px] text-ed-ink truncate">{c.name}</span>
                  </div>
                  <Badge variant={c.isBlocked ? 'danger' : 'success'}>
                    {c.isBlocked ? 'Blocked' : 'Active'}
                  </Badge>
                </div>
                <p className="text-[12px] text-ed-ink-soft/80 mb-0.5 truncate">{c.email}</p>
                <p className="text-[11px] text-ed-ink-soft/60 tabular-nums">
                  {c.phone || '—'}
                  {c.createdAt ? ` · joined ${new Date(c.createdAt).toLocaleDateString('en-IN')}` : ''}
                </p>
                <button
                  onClick={() => setSelectedCustomer(c)}
                  className="w-full mt-2.5 rounded-[6px] border border-ed-rule bg-ed-canvas py-2 text-[12px] font-semibold text-ed-ink-soft/80 flex items-center justify-center gap-2 hover:border-ed-ink/30 hover:text-ed-ink transition-colors"
                >
                  <Eye size={13} /> View details
                </button>
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => handleAction(c.isBlocked ? 'unblock' : 'block', c._id)}
                    className={`flex-1 rounded-[6px] border py-2 text-[12px] font-semibold ${
                      c.isBlocked
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-amber-200 bg-amber-50 text-amber-800'
                    }`}
                  >
                    {c.isBlocked ? 'Unblock' : 'Block'}
                  </button>
                  <button
                    onClick={() => handleAction('delete', c._id)}
                    aria-label="Delete customer"
                    className="grid place-items-center w-10 rounded-[6px] border border-red-200 bg-red-50 text-red-700"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-1">
            <Pagination page={pagination.page || 1} totalPages={pagination.totalPages || 1} onPageChange={setPage} />
          </div>
        </>
      )}

      <Modal isOpen={!!selectedCustomer} onClose={() => setSelectedCustomer(null)} title="Customer Details">
        {selectedCustomer && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {selectedCustomer.profileImage ? (
                <img
                  src={selectedCustomer.profileImage}
                  alt={selectedCustomer.name}
                  className="w-14 h-14 rounded-full object-cover border border-ed-rule"
                />
              ) : (
                <span className="grid place-items-center w-14 h-14 rounded-full border border-ed-rule bg-ed-parchment text-ed-wine font-semibold text-lg">
                  {selectedCustomer.name?.charAt(0)?.toUpperCase() || 'C'}
                </span>
              )}
              <div className="min-w-0">
                <p className="font-editorial text-lg font-semibold text-ed-ink truncate">{selectedCustomer.name}</p>
                <Badge variant={selectedCustomer.isBlocked ? 'danger' : 'success'}>
                  {selectedCustomer.isBlocked ? 'Blocked' : 'Active'}
                </Badge>
              </div>
            </div>

            <dl className="border border-ed-rule">
              {[
                { label: 'Email', value: selectedCustomer.email || '—' },
                { label: 'Phone', value: selectedCustomer.phone || '—' },
                {
                  label: 'Joined',
                  value: selectedCustomer.createdAt
                    ? new Date(selectedCustomer.createdAt).toLocaleDateString('en-IN')
                    : '—',
                },
              ].map((row, i) => (
                <div
                  key={row.label}
                  className={`flex flex-col sm:flex-row gap-1 sm:gap-5 px-4 py-3 sm:items-baseline ${
                    i > 0 ? 'border-t border-ed-rule' : ''
                  }`}
                >
                  <dt className="text-[10px] uppercase tracking-[0.16em] text-ed-ink-soft/70 sm:w-24 shrink-0">
                    {row.label}
                  </dt>
                  <dd className="text-sm text-ed-ink break-words">{row.value}</dd>
                </div>
              ))}
            </dl>

            <div className="flex gap-2 pt-1">
              <button
                onClick={() => { setSelectedCustomer(null); handleAction(selectedCustomer.isBlocked ? 'unblock' : 'block', selectedCustomer._id); }}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 min-h-[44px] border border-ed-rule text-ed-ink-soft text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-ed-parchment transition-colors"
              >
                {selectedCustomer.isBlocked ? <CheckCircle size={14} /> : <Ban size={14} />}
                {selectedCustomer.isBlocked ? 'Unblock' : 'Block'}
              </button>
              <button
                onClick={() => { setSelectedCustomer(null); handleAction('delete', selectedCustomer._id); }}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 min-h-[44px] bg-ed-wine text-ed-canvas text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-ed-ink transition-colors"
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={actionDialog.open}
        onClose={() => setActionDialog({ open: false })}
        onConfirm={confirmAction}
        title={actionDialog.title}
        message={actionDialog.message}
        confirmText={actionDialog.action === 'delete' ? 'Delete' : actionDialog.action === 'block' ? 'Block' : 'Unblock'}
        variant={actionDialog.action === 'delete' ? 'danger' : actionDialog.action === 'block' ? 'warning' : 'success'}
      />
    </Motion.div>
  );
};

export default ManageCustomers;
