import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { motion as Motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { Wallet, ArrowUpRight, ArrowDownLeft, Plus } from 'lucide-react';
import { driverAPI } from '../../services/endpoints';
import { TableSkeleton, CardSkeleton } from '../../components/shared/Skeleton';
import ErrorState from '../../components/shared/ErrorState';
import EmptyState from '../../components/shared/EmptyState';
import Pagination from '../../components/shared/Pagination';
import Modal from '../../components/shared/Modal';

const DriverWallet = () => {
  const [page, setPage] = useState(1);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const queryClient = useQueryClient();

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const { data: wallet, isLoading: loadingWallet, isError: walletError, error: walletErr } = useQuery({
    queryKey: ['driverWallet'],
    queryFn: async () => {
      const { data } = await driverAPI.getWallet();
      return data;
    },
    staleTime: 30_000,
  });

  const { data: transactions, isLoading: loadingTx, isError: txError, error: txErr } = useQuery({
    queryKey: ['walletHistory', page],
    queryFn: async () => {
      const { data } = await driverAPI.getWalletHistory({ page, limit: 15 });
      return data;
    },
    staleTime: 30_000,
  });

  const withdrawMutation = useMutation({
    mutationFn: (data) => driverAPI.requestWithdrawal(data),
    onSuccess: () => {
      toast.success('Withdrawal request submitted');
      queryClient.invalidateQueries({ queryKey: ['driverWallet'] });
      queryClient.invalidateQueries({ queryKey: ['walletHistory'] });
      setShowWithdraw(false);
      reset();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed'),
  });

  const walletData = wallet?.data || {};
  const txList = transactions?.data?.transactions || transactions?.transactions || [];
  const pagination = transactions?.pagination || {};

  const typeColors = {
    Ride: 'bg-emerald-700/[0.08] text-emerald-700',
    Tip: 'bg-amber-500/[0.10] text-amber-700',
    Bonus: 'bg-ed-navy/[0.08] text-ed-navy',
    Withdrawal: 'bg-red-700/[0.08] text-red-700',
    Adjustment: 'bg-ed-parchment text-ed-ink-soft/70',
    Refund: 'bg-ed-wine/[0.08] text-ed-wine',
  };

  const inr = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

  return (
    <Motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5 min-w-0">
      {/* Masthead */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ed-rule pb-4">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-ed-wine">Payouts</p>
          <h1 className="mt-0.5 font-editorial text-2xl font-semibold leading-tight text-ed-ink sm:text-[28px]">
            Wallet
          </h1>
        </div>
        <button
          onClick={() => setShowWithdraw(true)}
          className="inline-flex items-center gap-1.5 rounded-[6px] bg-ed-wine px-3.5 py-2 text-[12px] font-semibold text-ed-canvas transition-colors hover:bg-ed-ink"
        >
          <Plus size={14} /> Withdraw
        </button>
      </div>

      {walletError || txError ? (
        <ErrorState message={walletErr?.message || txErr?.message || 'Failed to load wallet'} onRetry={() => { queryClient.invalidateQueries({ queryKey: ['driverWallet'] }); queryClient.invalidateQueries({ queryKey: ['walletHistory'] }); }} />
      ) : (
        <>
          {/* Balance — editorial hero, matching the dashboard and earnings page. */}
          {loadingWallet ? (
            <CardSkeleton />
          ) : (
            <section className="relative overflow-hidden rounded-[10px] border border-ed-rule bg-ed-parchment px-5 py-5 min-w-0">
              <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-ed-wine" />
              <p className="text-[11px] font-medium text-ed-ink-soft/70">Available balance</p>
              <p className="mt-2 font-editorial text-4xl font-semibold leading-none tabular-nums text-ed-ink">
                {inr(walletData.balance)}
              </p>
              <dl className="mt-4 grid grid-cols-3 gap-x-6 gap-y-2 text-[12px]">
                {[
                  { label: 'Lifetime', value: inr(walletData.lifetimeEarnings) },
                  { label: 'Withdrawn', value: inr(walletData.totalWithdrawn) },
                  { label: 'Pending', value: inr(walletData.pendingWithdrawal) },
                ].map((r) => (
                  <div key={r.label} className="min-w-0">
                    <dt className="truncate text-ed-ink-soft/60">{r.label}</dt>
                    <dd className="mt-0.5 truncate font-editorial text-[15px] font-semibold tabular-nums text-ed-ink">
                      {r.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {/* Transactions */}
          <section className="overflow-hidden rounded-[10px] border border-ed-rule bg-ed-canvas">
            <div className="flex items-center justify-between gap-3 border-b border-ed-rule px-4 py-3">
              <h2 className="font-editorial text-[15px] font-semibold leading-none text-ed-ink">
                Transactions
              </h2>
              <Wallet size={15} className="shrink-0 text-ed-ink-soft/40" />
            </div>
            {loadingTx ? (
              <div className="p-6"><TableSkeleton rows={5} cols={4} /></div>
            ) : txList.length === 0 ? (
              <EmptyState icon={Wallet} title="No transactions" description="Your wallet transactions will appear here." />
            ) : (
              <>
                <div className="divide-y divide-ed-rule/70">
                  {txList.map((tx, i) => (
                    <div key={tx._id || i} className="flex items-center justify-between gap-3 px-4 py-3 min-w-0 transition-colors hover:bg-[#faf9f5]">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] border border-ed-rule ${typeColors[tx.type] || 'bg-ed-parchment text-ed-ink-soft/70'}`}>
                          {['Withdrawal'].includes(tx.type) ? <ArrowUpRight size={16} /> : <ArrowDownLeft size={16} />}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-ed-ink">{tx.type}</p>
                          <p className="max-w-[40vw] truncate text-[11px] text-ed-ink-soft/60 sm:max-w-none">{tx.description || 'N/A'}</p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className={`text-[13px] font-semibold tabular-nums ${tx.amount > 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                          {tx.amount > 0 ? '+' : '−'}₹{Number(Math.abs(tx.amount ?? 0)).toLocaleString('en-IN')}
                        </p>
                        <p className="text-[11px] text-ed-ink-soft/60">
                          {new Date(tx.createdAt).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <Pagination page={pagination.page || 1} totalPages={pagination.totalPages || 1} onPageChange={setPage} />
              </>
            )}
          </section>
        </>
      )}

      {/* Withdraw Modal */}
      <Modal isOpen={showWithdraw} onClose={() => setShowWithdraw(false)} title="Request Withdrawal">
        <form onSubmit={handleSubmit((data) => withdrawMutation.mutate(data))} className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] font-semibold text-ed-ink-soft/70 mb-1">Amount (₹)</label>
            <input
              type="number"
              min="1"
              {...register('amount', { required: 'Required', min: { value: 1, message: 'Min ₹1' } })}
              className="w-full px-3.5 py-2.5 bg-ed-canvas border border-ed-rule text-ed-ink text-sm rounded-[6px] focus:ring-2 focus:ring-ed-wine/20 focus:border-ed-wine outline-none"
            />
            {errors.amount && <p className="text-red-600 text-xs mt-1">{errors.amount.message}</p>}
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] font-semibold text-ed-ink-soft/70 mb-1">Bank Name</label>
            <input
              {...register('bankName', { required: 'Required' })}
              className="w-full px-3.5 py-2.5 bg-ed-canvas border border-ed-rule text-ed-ink text-sm rounded-[6px] focus:ring-2 focus:ring-ed-wine/20 focus:border-ed-wine outline-none"
            />
            {errors.bankName && <p className="text-red-600 text-xs mt-1">{errors.bankName.message}</p>}
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] font-semibold text-ed-ink-soft/70 mb-1">Account Holder</label>
            <input
              {...register('accountHolder', { required: 'Required' })}
              className="w-full px-3.5 py-2.5 bg-ed-canvas border border-ed-rule text-ed-ink text-sm rounded-[6px] focus:ring-2 focus:ring-ed-wine/20 focus:border-ed-wine outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] font-semibold text-ed-ink-soft/70 mb-1">Account Number</label>
            <input
              {...register('accountNumber', { required: 'Required' })}
              className="w-full px-3.5 py-2.5 bg-ed-canvas border border-ed-rule text-ed-ink text-sm rounded-[6px] focus:ring-2 focus:ring-ed-wine/20 focus:border-ed-wine outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] font-semibold text-ed-ink-soft/70 mb-1">IFSC Code</label>
            <input
              {...register('ifscCode', { required: 'Required', pattern: { value: /^[A-Z]{4}0[A-Z0-9]{6}$/, message: 'Invalid IFSC' } })}
              placeholder="XXXX0XXXXXX"
              className="w-full px-3.5 py-2.5 bg-ed-canvas border border-ed-rule text-ed-ink text-sm placeholder:text-ed-ink-soft/40 rounded-[6px] uppercase focus:ring-2 focus:ring-ed-wine/20 focus:border-ed-wine outline-none"
            />
            {errors.ifscCode && <p className="text-red-600 text-xs mt-1">{errors.ifscCode.message}</p>}
          </div>
          <button
            type="submit"
            disabled={withdrawMutation.isPending}
            className="w-full py-2.5 min-h-[44px] bg-ed-wine text-ed-canvas rounded-[6px] font-semibold text-sm hover:bg-ed-wine/90 transition-colors disabled:opacity-50"
          >
            {withdrawMutation.isPending ? 'Processing...' : 'Submit Request'}
          </button>
        </form>
      </Modal>
    </Motion.div>
  );
};

export default DriverWallet;
