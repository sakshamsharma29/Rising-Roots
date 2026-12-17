import React, { useState, useEffect } from 'react';

function Profile() {
  const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '');
  const token = localStorage.getItem('rr_token');
  const initialUser = JSON.parse(localStorage.getItem('rr_auth') || '{}');

  const [user, setUser] = useState(initialUser);
  const [name, setName] = useState(initialUser.name || 'Trader');
  const [phone, setPhone] = useState(initialUser.phone || '');
  const [city, setCity] = useState(initialUser.city || '');
  const [email] = useState(initialUser.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [apiKey] = useState('rr_live_98a7f123b456c7890ef');
  const [saved, setSaved] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState('');

  // KYC Re-submission States
  const [idType, setIdType] = useState(initialUser.idType || 'PAN Card');
  const [idNumber, setIdNumber] = useState(initialUser.idNumber || '');
  const [idDocumentUrl, setIdDocumentUrl] = useState(initialUser.idDocumentUrl || '');
  const [idDocumentBackUrl, setIdDocumentBackUrl] = useState(initialUser.idDocumentBackUrl || '');
  const [idFileName, setIdFileName] = useState('');
  const [idBackFileName, setIdBackFileName] = useState('');
  const [kycSubmitting, setKycSubmitting] = useState(false);
  const [kycMsg, setKycMsg] = useState(null);

  // Fetch latest authenticated user details from API
  useEffect(() => {
    if (!token) return;
    fetch(`${API_URL}/api/auth/me`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.user) {
          setUser(data.user);
          if (data.user.name) setName(data.user.name);
          if (data.user.phone) setPhone(data.user.phone);
          if (data.user.city) setCity(data.user.city);
          if (data.user.idType) setIdType(data.user.idType);
          if (data.user.idNumber) setIdNumber(data.user.idNumber);
          if (data.user.idDocumentUrl) setIdDocumentUrl(data.user.idDocumentUrl);
          if (data.user.idDocumentBackUrl) setIdDocumentBackUrl(data.user.idDocumentBackUrl);
          localStorage.setItem('rr_auth', JSON.stringify({ ...initialUser, ...data.user }));
        }
      })
      .catch(() => {});
  }, [token]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ name, phone, city }),
      });
      const data = await res.json();
      if (data.success && data.user) {
        const updated = { ...user, ...data.user, name, phone, city };
        localStorage.setItem('rr_auth', JSON.stringify(updated));
        setUser(updated);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (err) {
      console.error('Failed to save profile:', err);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword) {
      setPasswordMsg('Please enter your current password.');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setPasswordMsg('Password must be at least 6 characters.');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/auth/password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (data.success) {
        setPasswordMsg('Password updated successfully!');
        setCurrentPassword('');
        setNewPassword('');
      } else {
        setPasswordMsg(data.message || 'Failed to update password.');
      }
    } catch (err) {
      setPasswordMsg('Server unreachable while updating password.');
    }
    setTimeout(() => setPasswordMsg(''), 4000);
  };

  const handleKycFileUpload = (e, isBack = false) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      setKycMsg({ type: 'error', text: 'Document file size must be under 8MB.' });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (isBack) {
        setIdDocumentBackUrl(reader.result);
        setIdBackFileName(file.name);
      } else {
        setIdDocumentUrl(reader.result);
        setIdFileName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitKyc = async (e) => {
    e.preventDefault();
    if (!idNumber.trim()) {
      setKycMsg({ type: 'error', text: 'Government ID number is required.' });
      return;
    }

    setKycSubmitting(true);
    setKycMsg(null);
    try {
      const res = await fetch(`${API_URL}/api/auth/kyc`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({
          idType,
          idNumber: idNumber.toUpperCase().trim(),
          idDocumentUrl,
          idDocumentBackUrl,
        }),
      });
      const data = await res.json();
      if (data.success && data.user) {
        const updated = {
          ...user,
          ...data.user,
          kycStatus: 'Pending',
          kycRejectionReason: '',
          idDocumentUrl,
          idDocumentBackUrl,
        };
        localStorage.setItem('rr_auth', JSON.stringify(updated));
        setUser(updated);
        setKycMsg({ type: 'success', text: 'KYC documents submitted! Status is now Pending Review.' });
      } else {
        setKycMsg({ type: 'error', text: data.message || 'Failed to submit KYC.' });
      }
    } catch (err) {
      setKycMsg({ type: 'error', text: 'Network error submitting KYC documents.' });
    } finally {
      setKycSubmitting(false);
    }
  };

  const getInitials = () => {
    if (name) {
      const parts = name.split(' ');
      if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
      return name.substring(0, 2).toUpperCase();
    }
    return 'RR';
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      {/* Profile Header Card */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-900 to-gray-800 border border-gray-800 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-green-500 to-emerald-400 flex items-center justify-center text-gray-950 font-black text-2xl shadow-lg shadow-emerald-500/20 shrink-0">
            {getInitials()}
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{name || 'Account Profile'}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 uppercase tracking-wider">
                {user.role === 'admin' ? 'Owner / Admin' : 'Subscriber'}
              </span>
            </div>
            <p className="text-gray-400 text-xs sm:text-sm font-mono mt-1">{email}</p>
          </div>
        </div>

        {/* Role / KYC Compliance Badge Card */}
        {user.role === 'admin' ? (
          <div className="bg-gray-950 border border-emerald-500/30 rounded-2xl p-3.5 flex items-center gap-3">
            <span className="text-2xl">🛡️</span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Desk Authority</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
                  ✓ Compliance Officer
                </span>
              </div>
              <p className="text-xs text-gray-300 font-mono mt-0.5">
                Owner &amp; Member KYC Reviewer
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-gray-950 border border-gray-800 rounded-2xl p-3.5 flex items-center gap-3">
            <span className="text-2xl">🪪</span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">KYC Verification</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                  user.kycStatus === 'Verified'
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : user.kycStatus === 'Rejected'
                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                }`}>
                  {user.kycStatus === 'Verified' ? '✓ Verified' : user.kycStatus === 'Rejected' ? '✕ Action Required' : '⏳ Pending Review'}
                </span>
              </div>
              <p className="text-xs text-gray-300 font-mono mt-0.5">
                {user.idType || 'Government ID'}: {user.idNumber ? `${user.idNumber.substring(0, 4)}••••` : 'Not Uploaded'}
              </p>
            </div>
          </div>
        )}
      </div>

      {saved && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-2xl text-sm font-medium flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
          Profile personal details saved successfully!
        </div>
      )}

      {/* Account Info Form */}
      <form onSubmit={handleSaveProfile} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
        <h3 className="text-base font-bold text-white border-b border-gray-800 pb-3 flex items-center gap-2">
          <span>👤</span> Personal & Contact Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">Registered Email (Read-only)</label>
            <input
              type="email"
              value={email}
              disabled
              className="w-full bg-gray-950/60 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-400 cursor-not-allowed font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">Phone / WhatsApp Number</label>
            <input
              type="tel"
              placeholder="+91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">City / Location</label>
            <input
              type="text"
              placeholder="e.g. Mumbai, Maharashtra"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold px-6 py-2.5 rounded-xl text-xs sm:text-sm transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
          >
            Save Profile Details
          </button>
        </div>
      </form>

      {/* KYC Verification & Re-submission (Members Only — Admin audits KYC inside Members) */}
      {user.role !== 'admin' && (
      <form onSubmit={handleSubmitKyc} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 sm:p-8 space-y-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-800 pb-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <span>🪪</span> Government ID & KYC Verification
          </h3>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold border self-start sm:self-auto ${
              user.kycStatus === 'Verified'
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : user.kycStatus === 'Rejected'
                ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
            }`}
          >
            {user.kycStatus === 'Verified'
              ? '✓ Verified'
              : user.kycStatus === 'Rejected'
              ? '✕ Rejected — Re-upload Required'
              : '⏳ Pending Review'}
          </span>
        </div>

        {user.kycStatus === 'Rejected' && (
          <div className="bg-rose-950/30 border border-rose-500/30 rounded-xl p-4 text-xs text-rose-200 space-y-1">
            <div className="font-bold text-rose-400 uppercase tracking-wider">Compliance Rejection Reason</div>
            <p className="italic">
              "{user.kycRejectionReason || 'Document image was blurry, truncated, or mismatched registered details.'}"
            </p>
            <p className="text-rose-200/80 pt-1">
              Please verify your ID number and upload clear front/back document photos below to resubmit for approval.
            </p>
          </div>
        )}

        {kycMsg && (
          <div
            className={`p-3 rounded-xl text-xs font-semibold border ${
              kycMsg.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
            }`}
          >
            {kycMsg.text}
          </div>
        )}

        {user.kycStatus === 'Verified' ? (
          <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-xl p-4 text-xs text-emerald-200">
            Your identity has been verified using <strong>{user.idType || 'Government ID'}</strong> (
            <span className="font-mono">{user.idNumber ? `${user.idNumber.substring(0, 4)}••••` : 'Verified'}</span>). No further action is required.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">Government ID Type</label>
                <select
                  value={idType}
                  onChange={(e) => setIdType(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value="PAN Card">PAN Card</option>
                  <option value="Aadhaar Card">Aadhaar Card</option>
                  <option value="Passport">Passport</option>
                  <option value="Driving License">Driving License</option>
                  <option value="Voter ID">Voter ID</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">ID Number</label>
                <input
                  type="text"
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value.toUpperCase())}
                  placeholder="Enter ID Number"
                  required
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-white font-mono uppercase focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">Front Document Photo (PNG/JPG)</label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => handleKycFileUpload(e, false)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-gray-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-emerald-500/10 file:text-emerald-400 hover:file:bg-emerald-500/20"
                />
                {(idFileName || idDocumentUrl) && (
                  <p className="text-[11px] text-emerald-400 mt-1 truncate">
                    ✓ {idFileName || 'Front document attached'}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">Back Document Photo (Optional)</label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => handleKycFileUpload(e, true)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-gray-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-emerald-500/10 file:text-emerald-400 hover:file:bg-emerald-500/20"
                />
                {(idBackFileName || idDocumentBackUrl) && (
                  <p className="text-[11px] text-emerald-400 mt-1 truncate">
                    ✓ {idBackFileName || 'Back document attached'}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={kycSubmitting}
                className={`font-bold px-6 py-2.5 rounded-xl text-xs sm:text-sm transition-all cursor-pointer ${
                  user.kycStatus === 'Rejected'
                    ? 'bg-rose-500 hover:bg-rose-400 text-gray-950 shadow-lg shadow-rose-500/20'
                    : 'bg-amber-500 hover:bg-amber-400 text-gray-950 shadow-lg shadow-amber-500/20'
                }`}
              >
                {kycSubmitting
                  ? 'Uploading KYC...'
                  : user.kycStatus === 'Rejected'
                  ? 'Re-submit KYC Documents →'
                  : 'Update KYC Documents'}
              </button>
            </div>
          </>
        )}
      </form>
      )}

      {/* Security & Password */}
      <form onSubmit={handleUpdatePassword} autoComplete="off" className="bg-gray-900 border border-gray-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
        <h3 className="text-base font-bold text-white border-b border-gray-800 pb-3 flex items-center gap-2">
          <span>🔒</span> Security & Account Password
        </h3>

        {passwordMsg && (
          <div className="p-3 rounded-xl text-xs font-semibold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            {passwordMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">Current Password</label>
            <input
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">New Password</label>
            <input
              type="password"
              autoComplete="new-password"
              placeholder="Min. 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="bg-gray-800 hover:bg-gray-700 text-white font-semibold px-6 py-2.5 rounded-xl text-xs sm:text-sm border border-gray-700 transition-colors cursor-pointer"
          >
            Update Password
          </button>
        </div>
      </form>

      {/* API Key Credentials */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 sm:p-8 space-y-4 shadow-xl">
        <h3 className="text-base font-bold text-white border-b border-gray-800 pb-3 flex items-center gap-2">
          <span>⚡</span> Trader Desk API Credentials
        </h3>
        <p className="text-xs text-gray-400">Use this secret key to authenticate custom trading bot integrations or exchange webhook notifications.</p>

        <div className="flex items-center gap-3">
          <input
            type="text"
            readOnly
            value={apiKey}
            className="flex-1 bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-xs font-mono text-emerald-400"
          />
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(apiKey);
              alert('API Key copied to clipboard!');
            }}
            className="bg-gray-800 hover:bg-gray-700 text-white font-semibold px-4 py-2.5 rounded-xl text-xs border border-gray-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            Copy Key
          </button>
        </div>
      </div>
    </div>
  );
}

export default Profile;
