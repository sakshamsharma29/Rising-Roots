import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function CheckoutModal({ plan, onClose, initialPromo = '' }) {
  const navigate = useNavigate();
  const existingAuth = JSON.parse(localStorage.getItem('rr_auth') || '{}');

  const [promoCode, setPromoCode] = useState(initialPromo || 'ROOTS20');
  const [promoApplied, setPromoApplied] = useState((initialPromo || 'ROOTS20').toUpperCase() === 'ROOTS20');
  const [discountPercent, setDiscountPercent] = useState(
    (initialPromo || 'ROOTS20').toUpperCase() === 'ROOTS20' ? 20 : 0
  );
  const [promoError, setPromoError] = useState('');

  const [customerName, setCustomerName] = useState(existingAuth.name || '');
  const [customerEmail, setCustomerEmail] = useState(existingAuth.email || '');
  const [customerPhone, setCustomerPhone] = useState(existingAuth.phone || '');
  const [notes, setNotes] = useState('');

  const [requestState, setRequestState] = useState('form'); // 'form' | 'submitting' | 'success'
  const [errorMsg, setErrorMsg] = useState('');

  if (!plan) return null;

  // Calculate pricing safely
  const rawUsd = parseInt(String(plan.price || '79').replace(/[^0-9]/g, ''), 10) || 79;
  const currentDiscount = promoApplied ? discountPercent : 0;
  const finalUsd = Math.round(rawUsd * (1 - currentDiscount / 100));
  const inrMap = { 29: 2499, 79: 6499, 199: 15999 };
  const rawInr = inrMap[rawUsd] || rawUsd * 82;
  const finalInr = Math.round(rawInr * (1 - currentDiscount / 100));

  const handleApplyPromo = (e) => {
    e.preventDefault();
    setPromoError('');
    const code = promoCode.trim().toUpperCase();
    if (code === 'ROOTS20' || code === 'PRO20' || code === 'WELCOME20') {
      setPromoApplied(true);
      setDiscountPercent(20);
    } else if (code === 'ROOTS50' || code === 'ALPHA50') {
      setPromoApplied(true);
      setDiscountPercent(50);
    } else {
      setPromoApplied(false);
      setDiscountPercent(0);
      setPromoError('Invalid coupon. Try ROOTS20 for 20% off.');
    }
  };

  const handleSubmitActivationRequest = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!customerName.trim() || !customerEmail.trim() || !customerPhone.trim()) {
      setErrorMsg('Full name, email, and WhatsApp/phone number are required.');
      return;
    }

    setRequestState('submitting');
    const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '');

    try {
      const res = await fetch(`${API_URL}/api/queries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: customerName.trim(),
          email: customerEmail.trim(),
          phone: customerPhone.trim(),
          subject: `Plan Activation Request: ${plan.name} ($${finalUsd}/mo)`,
          marketInterest: 'Membership & Billing',
          message: `Requested Plan: ${plan.name}\nQuoted Price: $${finalUsd}/mo (₹${finalInr.toLocaleString('en-IN')})\nPromo Applied: ${promoApplied ? `${promoCode.toUpperCase()} (${currentDiscount}% off)` : 'None'}\n\nNotes: ${notes.trim() || 'Please share official payment details to activate my membership.'}`,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setRequestState('success');
      } else {
        setErrorMsg(data.message || 'Could not submit activation request.');
        setRequestState('form');
      }
    } catch (err) {
      setErrorMsg('Network error connecting to desk server. Please try again.');
      setRequestState('form');
    }
  };

  const handleCloseAfterSuccess = () => {
    if (onClose) onClose();
    if (localStorage.getItem('rr_token')) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative">
        <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-green-400 to-cyan-400"></div>

        {/* Header */}
        <div className="p-6 border-b border-gray-800 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white">Plan Activation &amp; Onboarding</h3>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                Desk Assisted
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Submit your plan request — our desk will send your official payment link &amp; activate access.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors cursor-pointer text-xl p-1"
          >
            ✕
          </button>
        </div>

        <div className="p-6 max-h-[82vh] overflow-y-auto space-y-5">
          {requestState === 'success' ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-3xl text-emerald-400 mx-auto">
                ✓
              </div>
              <h4 className="text-xl font-extrabold text-white">Activation Request Logged!</h4>
              <p className="text-sm text-gray-400 max-w-sm mx-auto leading-relaxed">
                We have emailed a confirmation to <span className="text-white font-semibold">{customerEmail}</span>. Our desk team will message you on WhatsApp/Email with the official payment link to activate <strong className="text-emerald-400">{plan.name}</strong>.
              </p>
              <button
                onClick={handleCloseAfterSuccess}
                className="bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-black px-6 py-3 rounded-xl text-sm transition-all cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <>
              {/* Plan & Promo Summary */}
              <div className="bg-gray-950 border border-gray-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500 block">
                      Selected Tier
                    </span>
                    <span className="text-base font-bold text-white">{plan.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-black text-emerald-400 font-mono">
                      ${finalUsd}
                      <span className="text-xs text-gray-400 font-normal">/mo</span>
                    </span>
                    <span className="block text-[11px] text-gray-400 font-mono">
                      ₹{finalInr.toLocaleString('en-IN')}/mo
                    </span>
                  </div>
                </div>

                {/* Promo Code Input */}
                <form onSubmit={handleApplyPromo} className="flex gap-2 pt-2 border-t border-gray-800/80">
                  <input
                    type="text"
                    placeholder="Promo code (e.g. ROOTS20)"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="flex-1 bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white font-mono uppercase focus:border-emerald-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-gray-800 hover:bg-gray-700 text-white font-bold px-4 py-2 rounded-xl text-xs border border-gray-700 cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
                {promoError && <p className="text-[11px] text-rose-400">{promoError}</p>}
                {promoApplied && (
                  <p className="text-[11px] text-emerald-400 font-semibold">
                    ✓ Promo {promoCode.toUpperCase()} applied ({currentDiscount}% discount locked)
                  </p>
                )}
              </div>

              <div className="bg-amber-500/10 border border-amber-500/25 rounded-xl p-3 text-xs text-amber-200 leading-relaxed">
                <strong>Direct Desk Billing:</strong> Automated online gateway checkout is being finalized. Submit your details below and we will share your verified UPI / payment link directly.
              </div>

              {errorMsg && (
                <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 text-xs text-rose-300">
                  {errorMsg}
                </div>
              )}

              {/* Customer Contact Form */}
              <form onSubmit={handleSubmitActivationRequest} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-400 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="Your full name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-400 mb-1">Phone / WhatsApp *</label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Registered Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Preferred Payment Method / Note (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. UPI / Bank Transfer / USDT"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={requestState === 'submitting'}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-gray-950 font-black py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
                >
                  {requestState === 'submitting'
                    ? 'Submitting Request...'
                    : `Request Plan Activation ($${finalUsd}/mo) →`}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default CheckoutModal;
