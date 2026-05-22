import { useState, useRef } from 'react';
import { Eye, EyeOff, UserPlus, CheckCircle, KeyRound, Camera, Upload, User } from 'lucide-react';
import CameraCapture from './CameraCapture';
import { API_BASE } from '../../services/baseUrl';

export default function RegisterForm({ onSwitchToLogin }) {
  const [step, setStep] = useState('form');
  const [pendingUserId, setPendingUserId] = useState(null);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'employee',
    businessName: '',
  });

  function set(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  function handleCameraCapture(base64) {
    setShowCamera(false);
    const arr = base64.split(',');
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) u8arr[n] = bstr.charCodeAt(n);
    const file = new File([u8arr], 'avatar.jpg', { type: mime });
    setAvatarFile(file);
    setAvatarPreview(base64);
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.');
    if (form.password.length < 8) return setError('Password must be at least 8 characters.');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('fullName', form.fullName);
      fd.append('email', form.email);
      fd.append('phone', form.phone);
      fd.append('password', form.password);
      fd.append('role', form.role);
      if (form.role === 'admin') {
        fd.append('business', JSON.stringify({ name: form.businessName }));
      } else {
        fd.append('business', form.businessName);
      }
      if (avatarFile) fd.append('avatar', avatarFile);

      const r = await fetch(`${API_BASE}/api/auth/register`, { method: 'POST', body: fd });
      const data = await r.json();
      if (!r.ok) throw new Error(data.message || 'Registration failed.');

      if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        window.location.reload();
        return;
      }
      if (data.pending) {
        setPendingUserId(data.userId);
        setStep('verify');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e) {
    e.preventDefault();
    setError('');
    if (code.length !== 4) return setError('Enter the 4-digit code from your admin.');
    setLoading(true);
    try {
      const r = await fetch(`${API_BASE}/api/auth/verify-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: pendingUserId, code }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.message || 'Verification failed.');
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setStep('done');
      setTimeout(() => window.location.reload(), 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (step === 'done') {
    return (
      <div className="text-center py-12">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Account Verified!</h2>
        <p className="text-gray-500 mt-2">Redirecting to your dashboard...</p>
      </div>
    );
  }

  if (step === 'verify') {
    return (
      <form onSubmit={handleVerify} className="space-y-6">
        <div className="text-center">
          <KeyRound className="h-12 w-12 text-primary-600 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Enter Verification Code</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
            Your admin has received a 4-digit code via WhatsApp. Ask them for it.
          </p>
        </div>
        {error && <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">{error}</div>}
        <input
          maxLength={4}
          value={code}
          onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
          placeholder="_ _ _ _"
          className="w-full text-center text-3xl font-bold tracking-widest px-4 py-4 border-2 border-primary-300 rounded-xl focus:outline-none focus:border-primary-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
        />
        <button
          type="submit"
          className="w-full py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Verifying...' : 'Verify & Activate Account'}
        </button>
      </form>
    );
  }

  return (
    <>
      {showCamera && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 w-full max-w-md mx-4">
            <CameraCapture onImageCapture={handleCameraCapture} onClose={() => setShowCamera(false)} />
          </div>
        </div>
      )}

      <form onSubmit={handleRegister} className="space-y-4">
        <div className="text-center mb-2">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Create Account</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Join OptiFinance today</p>
        </div>

        {/* Avatar picker */}
        <div className="flex flex-col items-center gap-2">
          <div className="relative h-24 w-24">
            {avatarPreview ? (
              <img src={avatarPreview} alt="Avatar" className="h-full w-full rounded-full object-cover border-4 border-primary-200" />
            ) : (
              <div className="h-full w-full rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center border-4 border-dashed border-gray-300 dark:border-gray-600">
                <User className="h-10 w-10 text-gray-400" />
              </div>
            )}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Profile photo (optional)</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
            >
              <Upload className="h-3 w-3" /> Upload
            </button>
            <button
              type="button"
              onClick={() => setShowCamera(true)}
              className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
            >
              <Camera className="h-3 w-3" /> Camera
            </button>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />
        </div>

        {error && <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">{error}</div>}

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
          <input required value={form.fullName} onChange={e => set('fullName', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
          <input type="email" required value={form.email} onChange={e => set('email', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone (WhatsApp)</label>
          <input type="tel" required value={form.phone} onChange={e => set('phone', e.target.value)}
            placeholder="+250..."
            className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role</label>
          <select value={form.role} onChange={e => set('role', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
            <option value="admin">Admin (Business Owner)</option>
            <option value="manager">Manager</option>
            <option value="employee">Employee</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {form.role === 'admin' ? 'Business Name' : 'Business Name to Join'}
          </label>
          <input required value={form.businessName} onChange={e => set('businessName', e.target.value)}
            placeholder={form.role === 'admin' ? 'My Business Ltd' : 'Enter your business name'}
            className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
          <div className="relative">
            <input type={showPw ? 'text' : 'password'} required value={form.password} onChange={e => set('password', e.target.value)}
              className="w-full px-3 py-2 pr-10 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Confirm Password</label>
          <input type="password" required value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
        </div>

        <button type="submit"
          className="w-full flex items-center justify-center gap-2 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors">
          <UserPlus className="h-4 w-4" />
          {loading ? 'Creating Account...' : 'Create Account'}
        </button>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
          Already have an account?{' '}
          <button type="button" onClick={onSwitchToLogin} className="text-primary-600 hover:underline font-medium">
            Sign in
          </button>
        </p>
      </form>
    </>
  );
}
