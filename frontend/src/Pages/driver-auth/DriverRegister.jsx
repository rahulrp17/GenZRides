import React, { useState, useEffect } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion as Motion } from 'framer-motion';
import { Loader2, Eye, EyeOff, Car, ChevronLeft, Upload, ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuth from '../../hooks/useAuth';
import SEO from '../../components/SEO';
import AuthSplit from '../../Component/Auth/AuthSplit';
import { authAPI, driverAPI, vehicleAPI, driverUploadAPI } from '../../services/endpoints';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const validateFile = (file) => {
  if (!file) return null;
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) return 'Invalid file type. Use JPG, PNG, or WEBP.';
  if (file.size > MAX_FILE_SIZE) return 'File too large. Max size is 5MB.';
  return null;
};

const DriverRegister = () => {
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [vehicles, setVehicles] = useState([]);
  const { user, loading: authLoading, login } = useAuth();
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  const [files, setFiles] = useState({
    aadhaarPhoto: null,
    aadhaarBackPhoto: null,
    drivingLicensePhoto: null,
    rcBookPhoto: null,
    pollutionCertificatePhoto: null,
    vehiclePhotos: [],
    profilePhotoFile: null,
    insuranceFile: null,
  });
  const [fileErrors, setFileErrors] = useState({});

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setError,
    setFocus,
    formState: { errors },
  } = useForm({ mode: 'onBlur' });

  // Field order per step — used to focus the first empty field when the
  // user tries to advance without completing the step.
  const STEP_FIELDS = {
    1: ['name', 'email', 'phone', 'password'],
    2: [
      'aadhaarNumber', 'licenseNumber', 'vehicleType', 'vehicleBrand',
      'vehicleModel', 'vehicleColor', 'vehicleYear', 'vehicleNumber', 'seats',
    ],
  };

  // Map backend uniqueness/validation failures onto the exact form field
  // and jump back to the step that owns it — backend messages already use
  // the exact wording ("... already exists" / "... already registered.").
  const mapFieldError = (message = '') => {
    if (/email already exists/i.test(message)) {
      setError('email', { type: 'server', message: 'Email already exists' });
      setStep(1);
      return true;
    }
    if (/phone number already exists/i.test(message)) {
      setError('phone', { type: 'server', message: 'Phone number already exists' });
      setStep(1);
      return true;
    }
    if (/aadhaar number already/i.test(message)) {
      setError('aadhaarNumber', { type: 'server', message: 'Aadhaar number already exists' });
      setStep(2);
      return true;
    }
    if (/license number already/i.test(message)) {
      setError('licenseNumber', { type: 'server', message: 'License number already exists' });
      setStep(2);
      return true;
    }
    if (/vehicle number already/i.test(message)) {
      setError('vehicleNumber', { type: 'server', message: 'Vehicle number already exists' });
      setStep(2);
      return true;
    }
    return false;
  };

  const watchAll = watch();

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const res = await vehicleAPI.getAll();
        const all = res.data?.vehicles || res.data?.data || (Array.isArray(res.data) ? res.data : []);
        setVehicles(all.filter((v) => v.isActive !== false));
      } catch {
        toast.error('Failed to load vehicle types');
      }
    };
    fetchVehicles();
  }, []);

  if (!authLoading && user) {
    if (user.role === 'driver') return <Navigate to="/driver/home" replace />;
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    return <Navigate to="/customer" replace />;
  }

  // Keep keyboard/cursor focus predictable: after advancing or going back,
  // land on the first field of the new step; when validation fails, jump to
  // the first offending field so the user sees the caret and the error.
  const focusFirstField = (targetStep) => {
    const first = STEP_FIELDS[targetStep]?.[0];
    if (first) {
      requestAnimationFrame(() => setFocus(first, { shouldSelect: false }));
    }
  };

  const validateStep = async () => {
    if (step === 1) {
      return await trigger(['name', 'email', 'phone', 'password']);
    }
    if (step === 2) {
      return await trigger([
        'aadhaarNumber', 'licenseNumber', 'vehicleType', 'vehicleBrand',
        'vehicleModel', 'vehicleColor', 'vehicleYear', 'vehicleNumber', 'seats',
      ]);
    }
    if (step === 3) {
      const newErrors = {};
      if (!files.aadhaarPhoto) newErrors.aadhaarPhoto = 'Aadhaar front photo is required';
      if (!files.aadhaarBackPhoto) newErrors.aadhaarBackPhoto = 'Aadhaar back photo is required';
      if (!files.drivingLicensePhoto) newErrors.drivingLicensePhoto = 'Driving license photo is required';
      if (!files.rcBookPhoto) newErrors.rcBookPhoto = 'RC book photo is required';
      if (!files.pollutionCertificatePhoto) newErrors.pollutionCertificatePhoto = 'Pollution certificate photo is required';
      if (files.vehiclePhotos.length === 0) newErrors.vehiclePhotos = 'At least one vehicle photo is required';
      setFileErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    }
    return true;
  };

  const handleNext = async () => {
    const valid = await validateStep();
    if (valid) {
      const next = step + 1;
      setStep(next);
      focusFirstField(next);
      return;
    }
    const firstInvalid = STEP_FIELDS[step]?.find((field) => errors[field]);
    if (firstInvalid) setFocus(firstInvalid);
  };

  const handleBack = () => {
    const prev = step - 1;
    setStep(prev);
    focusFirstField(prev);
  };

  const handleFileChange = (key, fileList) => {
    const file = fileList?.[0] || null;
    if (file) {
      const error = validateFile(file);
      if (error) {
        toast.error(error);
        setFileErrors((prev) => ({ ...prev, [key]: error }));
        return;
      }
      setFileErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (key === 'vehiclePhotos') {
      const validFiles = Array.from(fileList || []).filter((f) => {
        const err = validateFile(f);
        if (err) toast.error(err);
        return !err;
      });
      setFiles((prev) => ({ ...prev, vehiclePhotos: validFiles }));
      setFileErrors((prev) => {
        const next = { ...prev };
        delete next.vehiclePhotos;
        return next;
      });
    } else {
      setFiles((prev) => ({ ...prev, [key]: file }));
    }
  };

  const uploadDocuments = async () => {
    const uploadPromises = [];

    if (files.aadhaarPhoto) {
      uploadPromises.push(
        driverUploadAPI.uploadDocument('aadhaarFront', files.aadhaarPhoto).then(() => {
          toast.success('Aadhaar front uploaded');
        }).catch((err) => {
          toast.error('Aadhaar front upload failed');
          throw err;
        })
      );
    }

    if (files.aadhaarBackPhoto) {
      uploadPromises.push(
        driverUploadAPI.uploadDocument('aadhaarBack', files.aadhaarBackPhoto).then(() => {
          toast.success('Aadhaar back uploaded');
        }).catch((err) => {
          toast.error('Aadhaar back upload failed');
          throw err;
        })
      );
    }

    if (files.drivingLicensePhoto) {
      uploadPromises.push(
        driverUploadAPI.uploadDocument('drivingLicense', files.drivingLicensePhoto).then(() => {
          toast.success('Driving license uploaded');
        }).catch((err) => {
          toast.error('Driving license upload failed');
          throw err;
        })
      );
    }

    if (files.rcBookPhoto) {
      uploadPromises.push(
        driverUploadAPI.uploadDocument('rcBook', files.rcBookPhoto).then(() => {
          toast.success('RC book uploaded');
        }).catch((err) => {
          toast.error('RC book upload failed');
          throw err;
        })
      );
    }

    if (files.pollutionCertificatePhoto) {
      uploadPromises.push(
        driverUploadAPI.uploadDocument('pollutionCertificate', files.pollutionCertificatePhoto).then(() => {
          toast.success('Pollution certificate uploaded');
        }).catch((err) => {
          toast.error('Pollution certificate upload failed');
          throw err;
        })
      );
    }

    if (files.vehiclePhotos.length > 0) {
      uploadPromises.push(
        driverUploadAPI.uploadVehicleImages(files.vehiclePhotos).then(() => {
          toast.success('Vehicle photos uploaded');
        }).catch((err) => {
          toast.error('Vehicle photo upload failed');
          throw err;
        })
      );
    }

    if (files.profilePhotoFile) {
      uploadPromises.push(
        driverUploadAPI.uploadDocument('profilePhoto', files.profilePhotoFile).then(() => {
          toast.success('Profile photo uploaded');
        }).catch((err) => {
          toast.error('Profile photo upload failed');
          throw err;
        })
      );
    }

    if (files.insuranceFile) {
      uploadPromises.push(
        driverUploadAPI.uploadDocument('insurance', files.insuranceFile).then(() => {
          toast.success('Insurance uploaded');
        }).catch((err) => {
          toast.error('Insurance upload failed');
          throw err;
        })
      );
    }

    await Promise.all(uploadPromises);
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      // Step 1 — create the auth account. If the email/phone already exists
      // from an interrupted earlier attempt, recover by logging in with the
      // same credentials instead of failing with a false duplicate error.
      let authed = !!localStorage.getItem('accessToken');
      try {
        const authRes = await authAPI.registerDriver({
          name: data.name,
          email: data.email,
          phone: data.phone,
          password: data.password,
        });

        if (authRes.data?.accessToken) {
          localStorage.setItem('accessToken', authRes.data.accessToken);
          localStorage.setItem('refreshToken', authRes.data.refreshToken);
          authed = true;
        }
      } catch (regErr) {
        const regMsg = regErr?.response?.data?.message || regErr?.message || '';
        if (/email already exists|phone number already exists/i.test(regMsg)) {
          try {
            await login({ email: data.email, password: data.password });
            authed = true;
            toast.success('Account found. Continuing your registration...');
          } catch {
            mapFieldError(regMsg);
            throw regErr;
          }
        } else {
          throw regErr;
        }
      }

      if (!authed) {
        throw new Error('Registration failed. Please try again.');
      }

      await driverAPI.createProfile({
        aadhaarNumber: data.aadhaarNumber,
        licenseNumber: data.licenseNumber,
        vehicleType: data.vehicleType,
        vehicleBrand: data.vehicleBrand,
        vehicleModel: data.vehicleModel,
        vehicleColor: data.vehicleColor,
        vehicleYear: parseInt(data.vehicleYear),
        vehicleNumber: data.vehicleNumber,
        seats: parseInt(data.seats) || 4,
      });

      await uploadDocuments();

      toast.success('Registration successful! Your account will be reviewed shortly.');
      navigate('/driver/login');
    } catch (error) {
      const message = error?.response?.data?.message || error?.message || 'Registration failed';
      if (error?.response?.status === 401) {
        toast.error('Session expired. Please login and continue.');
        navigate('/driver/login');
        return;
      }
      mapFieldError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `w-full px-4 py-3 bg-white border rounded-[6px] font-editorial-body text-ed-ink caret-ed-wine placeholder-ed-ink-soft/50 outline-none transition-all duration-150 focus:bg-white focus:border-ed-wine focus:ring-2 focus:ring-ed-wine/30 focus:shadow-[0_0_0_3px_rgba(128,0,0,0.08)] ${
      errors[field] ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20' : 'border-ed-rule'
    }`;

  const labelClass = 'font-editorial-body text-sm font-semibold text-ed-ink mb-1.5 block';

  const renderStepIndicator = () => (
    <ol className="flex items-center justify-center gap-3 mb-8" aria-label="Registration progress">
      {[1, 2, 3, 4].map((s) => (
        <React.Fragment key={s}>
          <li
            aria-current={step === s ? 'step' : undefined}
            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
              step === s
                ? 'bg-ed-wine text-ed-canvas shadow-[0_0_0_4px_rgba(128,0,0,0.12)]'
                : step > s
                ? 'bg-ed-wine/10 text-ed-wine border border-ed-wine/40'
                : 'bg-white text-ed-ink-soft border border-ed-rule'
            }`}
          >
            {step > s ? '✓' : s}
          </li>
          {s < 4 && (
            <li aria-hidden className={`w-8 sm:w-12 h-0.5 ${step > s ? 'bg-ed-wine' : 'bg-ed-rule'}`} />
          )}
        </React.Fragment>
      ))}
    </ol>
  );

  const renderAccountStep = () => (
    <div className="space-y-5">
      <div>
        <label htmlFor="driver-name" className={labelClass}>Full Name</label>
        <input
          id="driver-name"
          type="text"
          autoComplete="name"
          placeholder="John Doe"
          className={inputClass('name')}
          {...register('name', {
            required: 'Name is required',
            minLength: { value: 2, message: 'Name must be at least 2 characters' },
            maxLength: { value: 50, message: 'Name must be less than 50 characters' },
          })}
        />
        {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
      </div>

      <div>
        <label htmlFor="driver-email" className={labelClass}>Email</label>
        <input
          id="driver-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className={inputClass('email')}
          {...register('email', {
            required: 'Email is required',
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: 'Enter a valid email address',
            },
          })}
        />
        {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
      </div>

      <div>
        <label htmlFor="driver-phone" className={labelClass}>Phone Number</label>
        <input
          id="driver-phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          className={inputClass('phone')}
          {...register('phone', {
            required: 'Phone number is required',
            pattern: {
              value: /^[6-9]\d{9}$/,
              message: 'Enter a valid 10-digit Indian phone number',
            },
          })}
        />
        <p className="font-editorial-body text-xs text-ed-ink-soft/70 mt-1">10-digit mobile number (without +91)</p>
        {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone.message}</p>}
      </div>

      <div>
        <label htmlFor="driver-password" className={labelClass}>Password</label>
        <div className="relative">
          <input
            id="driver-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="••••••••"
            className={`${inputClass('password')} pr-10`}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Password must be at least 8 characters' },
              pattern: {
                value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                message: 'Must contain uppercase, lowercase, and a digit',
              },
            })}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ed-ink-soft/70 hover:text-ed-wine transition-colors"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
      </div>
    </div>
  );

  const renderVehicleStep = () => (
    <div className="space-y-5">
      <div>
        <label htmlFor="driver-aadhaar" className={labelClass}>Aadhaar Number</label>
        <input
          id="driver-aadhaar"
          type="text"
          inputMode="numeric"
          placeholder="123456789012"
          maxLength={12}
          className={inputClass('aadhaarNumber')}
          {...register('aadhaarNumber', {
            required: 'Aadhaar number is required',
            pattern: {
              value: /^\d{12}$/,
              message: 'Must be exactly 12 digits',
            },
          })}
        />
        {errors.aadhaarNumber && <p className="text-red-400 text-xs mt-1">{errors.aadhaarNumber.message}</p>}
      </div>

      <div>
        <label htmlFor="driver-license" className={labelClass}>Driving License Number</label>
        <input
          id="driver-license"
          type="text"
          placeholder="TN38 20190001234"
          className={inputClass('licenseNumber')}
          {...register('licenseNumber', {
            required: 'License number is required',
            pattern: {
              // Indian driving licence: 2-letter state code, optional
              // 2-digit RTO code, 4-digit year, 7-digit serial —
              // separators (space/hyphen) optional.
              value: /^[A-Z]{2}[-\s]?(?:\d{2}[-\s]?)?\d{4}[-\s]?\d{7}$/i,
              message: 'Invalid format (e.g. TN38 20190001234)',
            },
          })}
        />
        {errors.licenseNumber && <p className="text-red-400 text-xs mt-1">{errors.licenseNumber.message}</p>}
      </div>

      <div>
        <label htmlFor="driver-vehicle-type" className={labelClass}>Vehicle Type</label>
        <select
          id="driver-vehicle-type"
          className={inputClass('vehicleType')}
          {...register('vehicleType', { required: 'Select a vehicle type' })}
        >
          <option value="" className="bg-white text-ed-ink">Select vehicle type</option>
          {vehicles.map((v) => (
            <option key={v._id} value={v._id} className="bg-white text-ed-ink">
              {v.name || v.type} — ₹{v.oneWayPerKm ?? '—'}/km
            </option>
          ))}
        </select>
        {errors.vehicleType && <p className="text-red-400 text-xs mt-1">{errors.vehicleType.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="driver-brand" className={labelClass}>Brand</label>
          <input
            id="driver-brand"
            type="text"
            placeholder="Maruti"
            className={inputClass('vehicleBrand')}
            {...register('vehicleBrand', { required: 'Brand is required' })}
          />
          {errors.vehicleBrand && <p className="text-red-400 text-xs mt-1">{errors.vehicleBrand.message}</p>}
        </div>
        <div>
          <label htmlFor="driver-model" className={labelClass}>Model</label>
          <input
            id="driver-model"
            type="text"
            placeholder="Swift"
            className={inputClass('vehicleModel')}
            {...register('vehicleModel', { required: 'Model is required' })}
          />
          {errors.vehicleModel && <p className="text-red-400 text-xs mt-1">{errors.vehicleModel.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="driver-color" className={labelClass}>Color</label>
          <input
            id="driver-color"
            type="text"
            placeholder="White"
            className={inputClass('vehicleColor')}
            {...register('vehicleColor', { required: 'Color is required' })}
          />
          {errors.vehicleColor && <p className="text-red-400 text-xs mt-1">{errors.vehicleColor.message}</p>}
        </div>
        <div>
          <label htmlFor="driver-year" className={labelClass}>Year</label>
          <input
            id="driver-year"
            type="number"
            inputMode="numeric"
            placeholder="2022"
            className={inputClass('vehicleYear')}
            {...register('vehicleYear', {
              required: 'Year is required',
              min: { value: 1990, message: 'Year must be 1990 or later' },
              max: { value: currentYear + 1, message: `Year must be ${currentYear + 1} or earlier` },
            })}
          />
          {errors.vehicleYear && <p className="text-red-400 text-xs mt-1">{errors.vehicleYear.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="driver-vehicle-number" className={labelClass}>Vehicle Number</label>
          <input
            id="driver-vehicle-number"
            type="text"
            placeholder="TN01AB1234"
            className={inputClass('vehicleNumber')}
            {...register('vehicleNumber', {
              required: 'Vehicle number is required',
              // Backend accepts the same Indian format (uppercase, optional
              // single spaces); normalize here so the payload always passes.
              setValueAs: (v) => String(v || '').toUpperCase().replace(/\s+/g, ''),
              pattern: {
                value: /^[A-Z]{2}\s?\d{1,2}\s?[A-Z]{1,2}\s?\d{4}$/i,
                message: 'Invalid format (e.g. TN01AB1234)',
              },
            })}
          />
          {errors.vehicleNumber && <p className="text-red-400 text-xs mt-1">{errors.vehicleNumber.message}</p>}
        </div>
        <div>
          <label htmlFor="driver-seats" className={labelClass}>Seats</label>
          <input
            id="driver-seats"
            type="number"
            inputMode="numeric"
            placeholder="4"
            className={inputClass('seats')}
            {...register('seats', {
              required: 'Seats is required',
              min: { value: 1, message: 'Minimum 1 seat' },
              max: { value: 10, message: 'Maximum 10 seats' },
            })}
          />
          {errors.seats && <p className="text-red-400 text-xs mt-1">{errors.seats.message}</p>}
        </div>
      </div>
    </div>
  );

  const renderDocumentUploadStep = () => (
    <div className="space-y-6">
      <p className="font-editorial-body text-sm text-ed-ink-soft">Upload clear photos of your documents and vehicle.</p>

      {/* Sticky, independently scrollable document list on desktop so the
          step header and Back/Next buttons stay visible while uploading. */}
      <div className="space-y-6 lg:sticky lg:top-6 lg:max-h-[62vh] lg:overflow-y-auto lg:overscroll-contain lg:rounded-[8px] lg:border lg:border-ed-rule lg:bg-ed-parchment/40 lg:p-4 [scrollbar-width:thin] ">
      <div>
        <p className={labelClass}>Aadhaar Front Photo</p>
        <label className="block border-2 border-dashed border-ed-rule rounded-[6px] p-6 text-center hover:border-ed-wine transition cursor-pointer">
          {files.aadhaarPhoto ? (
            <div className="space-y-2">
              <img src={URL.createObjectURL(files.aadhaarPhoto)} alt="Aadhaar front" className="w-full h-32 object-cover rounded-[6px] mx-auto" />
              <p className="font-editorial-body text-xs font-semibold text-emerald-700">✓ {files.aadhaarPhoto.name}</p>
            </div>
          ) : (
            <>
              <Upload size={28} className="mx-auto text-ed-ink-soft/60 mb-2" />
              <p className="font-editorial-body text-sm text-ed-ink-soft">Click to upload Aadhaar front</p>
              <p className="font-editorial-body text-xs text-ed-ink-soft/70 mt-1">JPG, PNG, WEBP (max 5MB)</p>
            </>
          )}
          <input type="file" accept="image/*" className="hidden"
            onChange={(e) => handleFileChange('aadhaarPhoto', e.target.files)} />
        </label>
        {(fileErrors.aadhaarPhoto || errors.aadhaarPhoto) && <p className="text-red-400 text-xs mt-1">{fileErrors.aadhaarPhoto || errors.aadhaarPhoto}</p>}
      </div>

      <div>
        <p className={labelClass}>Aadhaar Back Photo</p>
        <label className="block border-2 border-dashed border-ed-rule rounded-[6px] p-6 text-center hover:border-ed-wine transition cursor-pointer">
          {files.aadhaarBackPhoto ? (
            <div className="space-y-2">
              <img src={URL.createObjectURL(files.aadhaarBackPhoto)} alt="Aadhaar back" className="w-full h-32 object-cover rounded-[6px] mx-auto" />
              <p className="font-editorial-body text-xs font-semibold text-emerald-700">✓ {files.aadhaarBackPhoto.name}</p>
            </div>
          ) : (
            <>
              <Upload size={28} className="mx-auto text-ed-ink-soft/60 mb-2" />
              <p className="font-editorial-body text-sm text-ed-ink-soft">Click to upload Aadhaar back</p>
              <p className="font-editorial-body text-xs text-ed-ink-soft/70 mt-1">JPG, PNG, WEBP (max 5MB)</p>
            </>
          )}
          <input type="file" accept="image/*" className="hidden"
            onChange={(e) => handleFileChange('aadhaarBackPhoto', e.target.files)} />
        </label>
        {(fileErrors.aadhaarBackPhoto || errors.aadhaarBackPhoto) && <p className="text-red-400 text-xs mt-1">{fileErrors.aadhaarBackPhoto || errors.aadhaarBackPhoto}</p>}
      </div>

      <div>
        <p className={labelClass}>Driving License Photo</p>
        <label className="block border-2 border-dashed border-ed-rule rounded-[6px] p-6 text-center hover:border-ed-wine transition cursor-pointer">
          {files.drivingLicensePhoto ? (
            <div className="space-y-2">
              <img src={URL.createObjectURL(files.drivingLicensePhoto)} alt="License" className="w-full h-32 object-cover rounded-[6px] mx-auto" />
              <p className="font-editorial-body text-xs font-semibold text-emerald-700">✓ {files.drivingLicensePhoto.name}</p>
            </div>
          ) : (
            <>
              <Upload size={28} className="mx-auto text-ed-ink-soft/60 mb-2" />
              <p className="font-editorial-body text-sm text-ed-ink-soft">Click to upload driving license</p>
              <p className="font-editorial-body text-xs text-ed-ink-soft/70 mt-1">JPG, PNG, WEBP (max 5MB)</p>
            </>
          )}
          <input type="file" accept="image/*" className="hidden"
            onChange={(e) => handleFileChange('drivingLicensePhoto', e.target.files)} />
        </label>
        {(fileErrors.drivingLicensePhoto || errors.drivingLicensePhoto) && <p className="text-red-400 text-xs mt-1">{fileErrors.drivingLicensePhoto || errors.drivingLicensePhoto}</p>}
      </div>

      <div>
        <p className={labelClass}>RC Book Photo</p>
        <label className="block border-2 border-dashed border-ed-rule rounded-[6px] p-6 text-center hover:border-ed-wine transition cursor-pointer">
          {files.rcBookPhoto ? (
            <div className="space-y-2">
              <img src={URL.createObjectURL(files.rcBookPhoto)} alt="RC book" className="w-full h-32 object-cover rounded-[6px] mx-auto" />
              <p className="font-editorial-body text-xs font-semibold text-emerald-700">✓ {files.rcBookPhoto.name}</p>
            </div>
          ) : (
            <>
              <Upload size={28} className="mx-auto text-ed-ink-soft/60 mb-2" />
              <p className="font-editorial-body text-sm text-ed-ink-soft">Click to upload RC book</p>
              <p className="font-editorial-body text-xs text-ed-ink-soft/70 mt-1">JPG, PNG, WEBP (max 5MB)</p>
            </>
          )}
          <input type="file" accept="image/*" className="hidden"
            onChange={(e) => handleFileChange('rcBookPhoto', e.target.files)} />
        </label>
        {(fileErrors.rcBookPhoto || errors.rcBookPhoto) && <p className="text-red-400 text-xs mt-1">{fileErrors.rcBookPhoto || errors.rcBookPhoto}</p>}
      </div>

      <div>
        <p className={labelClass}>Pollution Certificate Photo</p>
        <label className="block border-2 border-dashed border-ed-rule rounded-[6px] p-6 text-center hover:border-ed-wine transition cursor-pointer">
          {files.pollutionCertificatePhoto ? (
            <div className="space-y-2">
              <img src={URL.createObjectURL(files.pollutionCertificatePhoto)} alt="Pollution certificate" className="w-full h-32 object-cover rounded-[6px] mx-auto" />
              <p className="font-editorial-body text-xs font-semibold text-emerald-700">✓ {files.pollutionCertificatePhoto.name}</p>
            </div>
          ) : (
            <>
              <Upload size={28} className="mx-auto text-ed-ink-soft/60 mb-2" />
              <p className="font-editorial-body text-sm text-ed-ink-soft">Click to upload pollution certificate</p>
              <p className="font-editorial-body text-xs text-ed-ink-soft/70 mt-1">JPG, PNG, WEBP (max 5MB)</p>
            </>
          )}
          <input type="file" accept="image/*" className="hidden"
            onChange={(e) => handleFileChange('pollutionCertificatePhoto', e.target.files)} />
        </label>
        {(fileErrors.pollutionCertificatePhoto || errors.pollutionCertificatePhoto) && <p className="text-red-400 text-xs mt-1">{fileErrors.pollutionCertificatePhoto || errors.pollutionCertificatePhoto}</p>}
      </div>

      <div>
        <p className={labelClass}>Vehicle Photos</p>
        <label className="block border-2 border-dashed border-ed-rule rounded-[6px] p-6 text-center hover:border-ed-wine transition cursor-pointer">
          {files.vehiclePhotos.length > 0 ? (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2 justify-center">
                {files.vehiclePhotos.map((f, i) => (
                  <div key={i} className="relative">
                    <img src={URL.createObjectURL(f)} alt={`Vehicle ${i + 1}`} className="w-20 h-20 object-cover rounded-[6px]" />
                  </div>
                ))}
              </div>
              <p className="font-editorial-body text-xs font-semibold text-emerald-700">✓ {files.vehiclePhotos.length} photo(s) selected</p>
            </div>
          ) : (
            <>
              <ImageIcon size={28} className="mx-auto text-ed-ink-soft/60 mb-2" />
              <p className="font-editorial-body text-sm text-ed-ink-soft">Click to upload vehicle photos</p>
              <p className="font-editorial-body text-xs text-ed-ink-soft/70 mt-1">JPG, PNG, WEBP (max 5MB each)</p>
            </>
          )}
          <input type="file" accept="image/*" multiple className="hidden"
            onChange={(e) => handleFileChange('vehiclePhotos', e.target.files)} />
        </label>
        {fileErrors.vehiclePhotos && <p className="text-red-400 text-xs mt-1">{fileErrors.vehiclePhotos}</p>}
      </div>

      <div>
        <p className={labelClass}>Profile Photo <span className="text-ed-ink-soft/60 hidden">(optional)</span></p>
        <label className="block border-2 border-dashed border-ed-rule rounded-[6px] p-6 text-center hover:border-ed-wine transition cursor-pointer">
          {files.profilePhotoFile ? (
            <div className="space-y-2">
              <img src={URL.createObjectURL(files.profilePhotoFile)} alt="Profile photo" className="w-full h-32 object-cover rounded-[6px] mx-auto" />
              <p className="font-editorial-body text-xs font-semibold text-emerald-700">✓ {files.profilePhotoFile.name}</p>
            </div>
          ) : (
            <>
              <Upload size={28} className="mx-auto text-ed-ink-soft/60 mb-2" />
              <p className="font-editorial-body text-sm text-ed-ink-soft">Click to upload profile photo</p>
              <p className="font-editorial-body text-xs text-ed-ink-soft/70 mt-1">JPG, PNG, WEBP (max 5MB)</p>
            </>
          )}
          <input type="file" accept="image/*" className="hidden"
            onChange={(e) => handleFileChange('profilePhotoFile', e.target.files)} />
        </label>
      </div>

      <div>
        <p className={labelClass}>Insurance <span className="text-ed-ink-soft/60 hidden">(optional)</span></p>
        <label className="block border-2 border-dashed border-ed-rule rounded-[6px] p-6 text-center hover:border-ed-wine transition cursor-pointer">
          {files.insuranceFile ? (
            <div className="space-y-2">
              <img src={URL.createObjectURL(files.insuranceFile)} alt="Insurance" className="w-full h-32 object-cover rounded-[6px] mx-auto" />
              <p className="font-editorial-body text-xs font-semibold text-emerald-700">✓ {files.insuranceFile.name}</p>
            </div>
          ) : (
            <>
              <Upload size={28} className="mx-auto text-ed-ink-soft/60 mb-2" />
              <p className="font-editorial-body text-sm text-ed-ink-soft">Click to upload insurance</p>
              <p className="font-editorial-body text-xs text-ed-ink-soft/70 mt-1">JPG, PNG, WEBP (max 5MB)</p>
            </>
          )}
          <input type="file" accept="image/*" className="hidden"
            onChange={(e) => handleFileChange('insuranceFile', e.target.files)} />
        </label>
      </div>
      </div>
    </div>
  );

  const renderReviewStep = () => {
    const selectedVehicle = vehicles.find((v) => v._id === watchAll.vehicleType);
    const rows = [
      ['Name', watchAll.name],
      ['Email', watchAll.email],
      ['Phone', watchAll.phone],
      ['Aadhaar', watchAll.aadhaarNumber ? `****${watchAll.aadhaarNumber.slice(-4)}` : '—'],
      ['License', watchAll.licenseNumber],
      ['Vehicle Type', selectedVehicle?.name || selectedVehicle?.type || '—'],
      ['Brand', watchAll.vehicleBrand],
      ['Model', watchAll.vehicleModel],
      ['Color', watchAll.vehicleColor],
      ['Year', watchAll.vehicleYear],
      ['Number', watchAll.vehicleNumber?.toUpperCase()],
      ['Seats', watchAll.seats],
      ['Aadhaar Front Photo', files.aadhaarPhoto ? files.aadhaarPhoto.name : '—'],
      ['Aadhaar Back Photo', files.aadhaarBackPhoto ? files.aadhaarBackPhoto.name : '—'],
      ['Driving License Photo', files.drivingLicensePhoto ? files.drivingLicensePhoto.name : '—'],
      ['RC Book Photo', files.rcBookPhoto ? files.rcBookPhoto.name : '—'],
      ['Pollution Certificate Photo', files.pollutionCertificatePhoto ? files.pollutionCertificatePhoto.name : '—'],
      ['Vehicle Photos', files.vehiclePhotos.length > 0 ? `${files.vehiclePhotos.length} photo(s)` : '—'],
      ['Profile Photo', files.profilePhotoFile ? files.profilePhotoFile.name : '—'],
      ['Insurance', files.insuranceFile ? files.insuranceFile.name : '—'],
    ];

    return (
      <div className="space-y-4">
        <h3 className="font-editorial text-ed-ink font-bold text-lg mb-4">Review everything before submitting</h3>
        <div className="bg-white border border-ed-rule rounded-[6px] overflow-hidden">
          {rows.map(([label, value], i) => (
            <div key={label} className={`flex justify-between gap-4 px-4 py-3 ${i < rows.length - 1 ? 'border-b border-ed-rule' : ''}`}>
              <span className="font-editorial-body text-ed-ink-soft text-sm">{label}</span>
              <span className="font-editorial-body text-ed-ink text-sm font-semibold text-right break-all">{value || '—'}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <AuthSplit eyebrow="Driver Onboarding">
      <SEO title="Driver Registration" description="Register as a GenZRides driver: flexible hours, fair commission, weekly payouts." path="/driver/register" noindex />
      <Motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full"
      >
        <Link to="/driver/continue" className="inline-flex items-center gap-1 font-editorial-body text-sm font-semibold text-ed-ink-soft hover:text-ed-wine mb-6 transition-colors">
          <ChevronLeft size={16} /> Back
        </Link>

        <div className="border border-ed-rule bg-ed-canvas rounded-[10px] p-6 sm:p-8 shadow-[0_20px_60px_rgba(26,26,26,0.08)]">
          <div className="flex items-start gap-3 mb-2">
            <div className="w-11 h-11 shrink-0 rounded-[8px] bg-ed-wine flex items-center justify-center">
              <Car size={22} className="text-ed-canvas" />
            </div>
            <div className="min-w-0">
              <h1 className="font-editorial text-2xl font-bold text-ed-ink tracking-tight">Driver Registration</h1>
              <p className="font-editorial-mono text-ed-wine text-[10px] uppercase tracking-[0.22em] mt-0.5">Step {step} of 4</p>
            </div>
          </div>
          <p className="font-editorial-body text-ed-ink-soft text-sm mt-1 mb-6">
            {step === 1 && 'Create your account to get started'}
            {step === 2 && 'Enter your vehicle and document details'}
            {step === 3 && 'Upload your photos'}
            {step === 4 && 'Review everything before submitting'}
          </p>

          {renderStepIndicator()}

          <form onSubmit={handleSubmit(onSubmit)}>
            {step === 1 && renderAccountStep()}
            {step === 2 && renderVehicleStep()}
            {step === 3 && renderDocumentUploadStep()}
            {step === 4 && renderReviewStep()}

            <div className="flex items-center gap-3 mt-8">
              {step > 1 && (
                <button type="button" onClick={handleBack} className="flex-1 border border-ed-rule bg-white text-ed-ink py-3 rounded-[6px] font-editorial-body font-semibold hover:bg-ed-parchment transition-colors">
                  Previous
                </button>
              )}

              {step < 4 ? (
                <button type="button" onClick={handleNext} className={`flex-1 bg-ed-wine text-ed-canvas py-3 rounded-[6px] font-editorial-body font-semibold hover:bg-ed-ink transition-colors ${step === 1 ? 'w-full' : ''}`}>
                  Next
                </button>
              ) : (
                <button type="submit" disabled={isSubmitting} className="flex-1 bg-ed-wine text-ed-canvas py-3 rounded-[6px] font-editorial-body font-semibold hover:bg-ed-ink transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                  {isSubmitting && <Loader2 size={18} className="animate-spin" />}
                  {isSubmitting ? 'Submitting...' : 'Submit Registration'}
                </button>
              )}
            </div>
          </form>
        </div>

        <p className="text-center font-editorial-body text-xs text-ed-ink-soft/70 mt-6">After registration, your account will be reviewed by our team.</p>
      </Motion.div>
    </AuthSplit>
  );
};

export default DriverRegister;