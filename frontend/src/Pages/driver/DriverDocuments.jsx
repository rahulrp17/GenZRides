import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { FileText, Upload, CheckCircle, XCircle, Clock, AlertCircle, RefreshCw, Pencil } from 'lucide-react';
import { driverAPI, driverUploadAPI } from '../../services/endpoints';
import { CardSkeleton } from '../../components/shared/Skeleton';
import ErrorState from '../../components/shared/ErrorState';
import { motion as Motion } from 'framer-motion';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const documentTypes = [
  { key: 'profilePhoto', label: 'Profile Photo', accept: 'image/*' },
  { key: 'drivingLicense', label: 'Driving License', accept: 'image/*' },
  { key: 'aadhaarFront', label: 'Aadhaar Front', accept: 'image/*' },
  { key: 'aadhaarBack', label: 'Aadhaar Back', accept: 'image/*' },
  { key: 'rcBook', label: 'RC Book', accept: 'image/*' },
  { key: 'insurance', label: 'Insurance', accept: 'image/*' },
  { key: 'pollutionCertificate', label: 'Pollution Certificate', accept: 'image/*' },
];

const validateFile = (file) => {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) return 'Invalid file type. Use JPG, PNG, or WEBP.';
  if (file.size > MAX_FILE_SIZE) return 'File too large. Max size is 5MB.';
  return null;
};

/* Status palette on the editorial surface: amber = waiting, navy = in review,
   deep green = cleared, red = rejected. */
const tone = {
  Pending: { icon: Clock, text: 'text-amber-700', wash: 'bg-amber-500/[0.08]', rule: 'border-amber-500/30' },
  'Under Review': { icon: Clock, text: 'text-ed-navy', wash: 'bg-ed-navy/[0.06]', rule: 'border-ed-navy/25' },
  Verified: { icon: CheckCircle, text: 'text-emerald-700', wash: 'bg-emerald-700/[0.07]', rule: 'border-emerald-700/25' },
  Approved: { icon: CheckCircle, text: 'text-emerald-700', wash: 'bg-emerald-700/[0.07]', rule: 'border-emerald-700/25' },
  Rejected: { icon: XCircle, text: 'text-red-700', wash: 'bg-red-700/[0.07]', rule: 'border-red-700/25' },
};

const Chip = ({ status, size = 'sm' }) => {
  const cfg = tone[status] || tone.Pending;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[3px] border px-1.5 py-0.5 text-[10px] font-semibold ${cfg.text} ${cfg.wash} ${cfg.rule}`}
    >
      <Icon size={size === 'sm' ? 11 : 13} />
      {status}
    </span>
  );
};

const DriverDocuments = () => {
  const queryClient = useQueryClient();
  const [, setUploadProgress] = useState({});
  const [uploadErrors, setUploadErrors] = useState({});

  const { data: profile, isLoading, isError, error } = useQuery({
    queryKey: ['driverProfile'],
    queryFn: async () => {
      const { data } = await driverAPI.getProfile();
      return data;
    },
    staleTime: 60_000,
  });

  const uploadMutation = useMutation({
    mutationFn: ({ type, file }) => driverUploadAPI.uploadDocument(type, file),
    onMutate: ({ type }) => {
      setUploadProgress((prev) => ({ ...prev, [type]: 0 }));
      setUploadErrors((prev) => {
        const next = { ...prev };
        delete next[type];
        return next;
      });
    },
    onSuccess: () => {
      toast.success('Document uploaded');
      queryClient.invalidateQueries({ queryKey: ['driverProfile'] });
      setUploadProgress({});
    },
    onError: (err, variables) => {
      const msg = err.response?.data?.message || 'Upload failed';
      toast.error(msg);
      setUploadErrors((prev) => ({ ...prev, [variables?.type || 'unknown']: msg }));
      setUploadProgress({});
    },
  });

  if (isError) {
    return (
      <ErrorState
        message={error?.message || 'Failed to load documents'}
        onRetry={() => queryClient.invalidateQueries({ queryKey: ['driverProfile'] })}
      />
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-5">
        <CardSkeleton />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  const documents = profile?.data?.documents || {};
  const verificationStatus = documents.documentVerification || 'Pending';
  const approvalStatus = profile?.data?.approvalStatus || 'Pending';

  // Upload reality: the verification flag only flips when an admin acts,
  // so derive what the driver actually sees from uploaded files.
  const uploadedCount = documentTypes.filter((d) => !!documents[d.key]).length;
  const docsComplete = uploadedCount >= documentTypes.length;

  // Docs display: an admin-approved driver shows Approved everywhere;
  // otherwise Verified/Rejected come from admin review, and the rest
  // mirrors upload reality (never a stale "Pending").
  const docsDisplay =
    approvalStatus === 'Approved'
      ? 'Approved'
      : verificationStatus === 'Verified'
        ? 'Verified'
        : verificationStatus === 'Rejected'
          ? 'Rejected'
          : docsComplete
            ? 'Under Review'
            : 'Pending';

  // Overall: admin approval turns everything Approved; a rejection
  // anywhere wins; otherwise mirror upload reality.
  const overallStatus =
    approvalStatus === 'Approved'
      ? 'Approved'
      : approvalStatus === 'Rejected' || verificationStatus === 'Rejected'
        ? 'Rejected'
        : docsComplete
          ? 'Under Review'
          : verificationStatus === 'Verified'
            ? approvalStatus
            : 'Pending';

  const overall = tone[overallStatus] || tone.Pending;
  const OverallIcon = overall.icon;
  const uploadedPct = Math.round((uploadedCount / documentTypes.length) * 100);

  const handleUpload = (doc) => {
    const error = validateFile(doc.file);
    if (error) {
      setUploadErrors((prev) => ({ ...prev, [doc.key]: error }));
      toast.error(error);
      return;
    }
    uploadMutation.mutate({ type: doc.key, file: doc.file }, {
      onMutate: () => {
        setUploadProgress((prev) => ({ ...prev, [doc.key]: 0 }));
        setUploadErrors((prev) => {
          const next = { ...prev };
          delete next[doc.key];
          return next;
        });
      },
    });
  };

  const clearError = (key) => {
    setUploadErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  return (
    <Motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="min-w-0 space-y-5"
    >
      {/* Masthead — same shape as the dashboard, earnings and wallet pages. */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ed-rule pb-4">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-ed-wine">Verification</p>
          <h1 className="mt-0.5 font-editorial text-2xl font-semibold leading-tight text-ed-ink sm:text-[28px]">
            Documents
          </h1>
          <p className="mt-1 text-[12px] text-ed-ink-soft/60">
            Verify your identity to start accepting rides.
          </p>
        </div>
        <Chip status={overallStatus} size="md" />
      </div>

      {/* Status band: overall result, upload progress and the two admin flags
          as one card instead of a floating glass hero. */}
      <section className="relative overflow-hidden rounded-[10px] border border-ed-rule bg-ed-parchment px-5 py-5 min-w-0">
        <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-ed-wine" />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-[8px] border ${overall.rule} ${overall.wash}`}>
              <OverallIcon size={20} className={overall.text} />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-ed-ink-soft/60">Overall status</p>
              <p className={`font-editorial text-xl font-semibold leading-tight ${overall.text}`}>
                {overallStatus}
              </p>
            </div>
          </div>
          {overallStatus === 'Approved' && (
            <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-[5px] border border-emerald-700/25 bg-emerald-700/[0.07] px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
              <CheckCircle size={12} /> Ready to drive
            </span>
          )}
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="text-ed-ink-soft/70">Documents uploaded</span>
            <span className="font-semibold tabular-nums text-ed-ink">
              {uploadedCount}/{documentTypes.length}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-ed-ink/10">
            <div
              className="h-full rounded-full bg-ed-wine transition-all duration-500"
              style={{ width: `${uploadedPct}%` }}
            />
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {[
            { term: 'Docs', value: docsDisplay },
            { term: 'Approval', value: approvalStatus },
          ].map((row) => {
            const cfg = tone[row.value] || tone.Pending;
            const Icon = cfg.icon;
            return (
              <div
                key={row.term}
                className="flex min-w-0 items-center gap-2.5 rounded-[6px] border border-ed-rule bg-ed-canvas px-3.5 py-2.5"
              >
                <Icon size={14} className={`shrink-0 ${cfg.text}`} />
                <div className="min-w-0 flex-1">
                  <dt className="text-[10px] font-semibold text-ed-ink-soft/50">{row.term}</dt>
                  <dd className={`mt-0.5 truncate text-[13px] font-semibold ${cfg.text}`}>
                    {row.value}
                  </dd>
                </div>
              </div>
            );
          })}
        </dl>
      </section>

      {documents.rejectionReason && verificationStatus === 'Rejected' && (
        <div className="flex gap-3 rounded-[10px] border border-red-700/25 bg-red-700/[0.05] p-4">
          <XCircle size={18} className="mt-0.5 shrink-0 text-red-700" />
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-red-700">Rejection reason</p>
            <p className="mt-1 break-words text-[12px] text-ed-ink-soft/80">
              {documents.rejectionReason}
            </p>
            <p className="mt-2 text-[11px] text-ed-ink-soft/50">
              Fix the issue above and re-upload the document.
            </p>
          </div>
        </div>
      )}

      {/* One bordered card per document. Thumbnails sit on a rule-bordered
          frame; the footer action is a quiet outlined button. */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {documentTypes.map((doc) => {
          const hasDoc = documents[doc.key];
          const isUploading = uploadMutation.isPending && uploadMutation.variables?.type === doc.key;
          const error = uploadErrors[doc.key];

          return (
            <section
              key={doc.key}
              className="flex min-w-0 flex-col overflow-hidden rounded-[10px] border border-ed-rule bg-ed-canvas"
            >
              <div className="flex items-center justify-between gap-2 border-b border-ed-rule px-4 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[5px] border border-ed-rule bg-ed-parchment/60">
                    <FileText size={15} className="text-ed-ink-soft/50" />
                  </span>
                  <h2 className="truncate text-[13px] font-semibold text-ed-ink">{doc.label}</h2>
                </div>
                {hasDoc ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-[3px] border border-ed-rule bg-ed-parchment/60 px-1.5 py-0.5 text-[10px] font-semibold text-ed-ink-soft/80">
                    <CheckCircle size={11} /> Uploaded
                  </span>
                ) : (
                  <Chip status="Pending" />
                )}
              </div>

              <div className="flex flex-1 flex-col gap-3 p-4">
                {hasDoc ? (
                  <>
                    <a
                      href={hasDoc}
                      target="_blank"
                      rel="noreferrer"
                      className="block overflow-hidden rounded-[6px] border border-ed-rule bg-ed-parchment/40"
                    >
                      <img
                        src={hasDoc}
                        alt={doc.label}
                        loading="lazy"
                        className="h-32 w-full object-cover transition-transform duration-500 hover:scale-[1.03] sm:h-36"
                      />
                    </a>
                    <div className="mt-auto flex justify-end">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] border border-ed-rule bg-ed-canvas px-3 py-1.5 text-[11px] font-semibold text-ed-ink-soft transition-colors hover:bg-ed-parchment hover:text-ed-ink">
                        <Pencil size={11} /> Replace
                        <input
                          type="file"
                          accept={doc.accept}
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleUpload({ key: doc.key, file });
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>
                  </>
                ) : error ? (
                  <>
                    <div className="flex items-start gap-2 rounded-[6px] border border-red-700/25 bg-red-700/[0.05] p-2.5 text-[12px] text-red-700">
                      <AlertCircle size={13} className="mt-0.5 shrink-0" />
                      <span className="flex-1">{error}</span>
                    </div>
                    <div className="mt-auto flex gap-2">
                      <label className="flex-1 cursor-pointer">
                        <span className="flex items-center justify-center gap-1.5 rounded-[5px] border border-dashed border-red-700/35 px-3 py-2 text-[11px] font-semibold text-red-700 transition-colors hover:border-red-700/60">
                          <RefreshCw size={12} /> Retry
                        </span>
                        <input
                          type="file"
                          accept={doc.accept}
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              clearError(doc.key);
                              handleUpload({ key: doc.key, file });
                            }
                          }}
                        />
                      </label>
                      <button
                        onClick={() => clearError(doc.key)}
                        className="rounded-[5px] border border-ed-rule px-3 py-2 text-[11px] font-semibold text-ed-ink-soft transition-colors hover:bg-ed-parchment hover:text-ed-ink"
                      >
                        Dismiss
                      </button>
                    </div>
                  </>
                ) : (
                  <label className="block cursor-pointer">
                    <span className="flex flex-col items-center justify-center rounded-[6px] border border-dashed border-ed-rule px-4 py-6 text-center transition-colors hover:border-ed-wine/40 hover:bg-ed-parchment/40">
                      <Upload size={20} className="mb-2 text-ed-ink-soft/40" />
                      <span className="text-[12px] font-medium text-ed-ink-soft">Click to upload</span>
                      <span className="mt-1 text-[10px] text-ed-ink-soft/50">JPG, PNG, WEBP (max 5MB)</span>
                    </span>
                    <input
                      type="file"
                      accept={doc.accept}
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUpload({ key: doc.key, file });
                      }}
                    />
                  </label>
                )}

                {isUploading && (
                  <p className="flex items-center justify-center gap-2 text-[11px] text-ed-ink-soft/60">
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-ed-rule border-t-ed-wine" />
                    Uploading…
                  </p>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </Motion.div>
  );
};

export default DriverDocuments;
