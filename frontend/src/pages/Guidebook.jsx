import React, { useState, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';

const memberChapters = [
  {
    id: 'public-tour',
    icon: '🌐',
    badge: 'Before Login',
    title: '1. Exploring Rising Roots Without an Account',
    summary: 'You do not need to register first to understand the platform or verify our desk performance.',
    steps: [
      {
        heading: 'Homepage (/)',
        detail:
          'See live crypto and forex prices at the top strip. Inside the hero preview box, switch between "Live Markets", "Option Chain", and "Recent Wins". Use the "Apply ROOTS20 (20% OFF)" toggle in Pricing to compare discounted monthly rates, or click any Founder card to read their background.',
      },
      {
        heading: 'Public Track Record (/history)',
        detail:
          'View our closed trades, Win Rate (78.6%), Risk-to-Reward ratio, and real uploaded broker profit screenshots. Click any trade screenshot thumbnail to zoom in and verify the trade.',
      },
      {
        heading: 'About Desk (/about) & Privacy Policy (/privacy)',
        detail:
          'Read about Co-Founders Devendra Singh Rajput and Anil Daksh, our risk-first rules, and how your personal KYC documents are kept private under FIU-IND guidelines.',
      },
      {
        heading: 'Query Desk (/contact)',
        detail:
          'Have a question before joining? Fill out Name, Email, Phone/WhatsApp, and Message on the Contact page. You will get an instant confirmation email and a reply from our team within ~2 hours.',
      },
    ],
  },
  {
    id: 'signup-kyc',
    icon: '🪪',
    badge: 'Step 1',
    title: '2. Creating Your Account & Uploading KYC ID Proof',
    summary: 'Every trader completes basic identity verification (KYC) during sign-up for compliance safety.',
    steps: [
      {
        heading: 'Open the Sign-Up Form',
        detail:
          'Click "Get Started" or "Start Free Account" on the homepage (opens /login?mode=signup).',
      },
      {
        heading: 'Fill Personal Details',
        detail:
          'Enter your Full Name, active Phone / WhatsApp number, City/State, Email Address, and create a Password (minimum 6 characters).',
      },
      {
        heading: 'Upload Government ID (Required)',
        detail:
          'Choose your ID type (PAN Card, Aadhaar Card, Passport, Driving License, or Voter ID) and type the exact ID number. Attach a clear photo or PDF of the front side (maximum 8 MB). For Aadhaar Card or Driving License, you can also attach the back side showing your address.',
      },
      {
        heading: 'Confirmation Email',
        detail:
          'After clicking "Create Account", you are logged into your dashboard immediately. Check your email inbox for "Welcome to Rising Roots — KYC Documents Received" from risingroots.desk@gmail.com (if you do not see it in Primary, check Spam/Promotions once and click "Not Spam").',
      },
    ],
  },
  {
    id: 'login-password',
    icon: '🔐',
    badge: 'Account Access',
    title: '3. Signing In, Changing Password & Forgot Password (Email OTP)',
    summary: 'How to log back in, recover a forgotten password in 60 seconds, or update your password.',
    steps: [
      {
        heading: 'Normal Sign In (/login)',
        detail:
          'Enter your registered Email and Password and click "Sign In to Dashboard". Make sure you spell your registered email correctly—wrong emails or wrong passwords will show "Invalid email or password."',
      },
      {
        heading: 'Forgot Password? (6-Digit Email Code)',
        detail:
          'On the Sign In screen, click "Forgot password?" right above the Password input box. Type your registered email and click "Send 6-Digit Reset Code". Check your inbox (and Spam folder once) for the 6-digit code—it stays valid for 15 minutes. Enter the 6-digit code and your new password (min 6 characters) to reset.',
      },
      {
        heading: 'Changing Password While Logged In',
        detail:
          'Click your name/initials in the upper-right corner to open your Profile (/dashboard/profile). Scroll to "Security & Account Password", enter your Current Password and New Password, and click "Update Password".',
      },
    ],
  },
  {
    id: 'navigation',
    icon: '☰',
    badge: 'Layout Guide',
    title: '4. Using the Hamburger Menu (☰), Search Bar & Top Header',
    summary: 'The dashboard gives you full screen width; all pages open neatly from the top-left menu.',
    steps: [
      {
        heading: 'Top-Left Hamburger Button (☰)',
        detail:
          'Click the 3 horizontal lines (☰) next to the RR logo at the top-left to slide open the navigation drawer. Click any page to jump there; the menu closes automatically (or press Esc / click ✕ / click outside).',
      },
      {
        heading: 'Top Search Bar',
        detail:
          'Type any trading symbol (for example, BTC or RELIANCE) in the top search bar to jump straight to your Trade Journal filtered by that symbol.',
      },
      {
        heading: 'Top-Right Profile & Logout',
        detail:
          'Click your avatar/name at the top right anytime to open your Profile & KYC status page. Use the "Logout" button next to it when leaving a shared computer.',
      },
    ],
  },
  {
    id: 'kyc-status',
    icon: '✅',
    badge: 'Important',
    title: '5. KYC Status Guide: Pending, Verified & What to Do If Rejected',
    summary: 'Track your verification status on your dashboard and re-upload documents in seconds if rejected.',
    steps: [
      {
        heading: '⏳ Pending Review (Amber Banner)',
        detail:
          'Your ID has been uploaded and is in the review queue. You can still browse live charts and explore the portal while our team reviews your document.',
      },
      {
        heading: '✓ Verified (Green Banner)',
        detail:
          'Our compliance team approved your ID. You will receive a "KYC Verification Approved" email and see the green Verified badge on your Dashboard and Profile.',
      },
      {
        heading: '✕ Rejected / Action Required (Red Banner)',
        detail:
          'If your photo was blurry, cropped, or did not match your ID number, you will receive an email with the exact reason—and a red banner on your dashboard showing that reason. Click "Re-upload KYC Document →" (or open top-right Profile → Government ID & KYC Verification), fix your ID number or upload clear Front/Back photos (max 8 MB), and click "Re-submit KYC Documents →". Your status turns back to Pending Review right away.',
      },
    ],
  },
  {
    id: 'trading-tools',
    icon: '📊',
    badge: 'Core Tools',
    title: '6. How to Use Every Trading Tool Inside the Member Portal',
    summary: 'Clear explanation of each tool inside the ☰ menu.',
    steps: [
      {
        heading: 'My Subscription (/dashboard)',
        detail:
          'Your home screen after login. Shows live global market hours, your KYC status banner, current plan tier, quick buttons to Option Chain / Terminal / VIP Signals, and recent desk signals.',
      },
      {
        heading: 'Trading Terminal (/dashboard/terminal)',
        detail:
          'Watch 24/7 live prices and charts across Crypto (BTC, ETH, SOL), Gold, Silver, Forex pairs, NIFTY 50, and SENSEX, alongside global market session timings.',
      },
      {
        heading: 'Option Chain (/dashboard/options)',
        detail:
          'Switch between BTC and ETH Delta Exchange option chains. View Call vs Put strikes, Bid/Ask prices, Implied Volatility (IV%), Greeks (Delta, Theta, Gamma), Open Interest bars, Put-Call Ratio (PCR), and Max Pain level.',
      },
      {
        heading: 'VIP Signals Room (/dashboard/signals)',
        detail:
          'Read real-time trade setups posted by the Rising Roots desk, including Asset, Direction (LONG/SHORT), Entry Price, Target Price, Stop-Loss, and trade logic. Filter by market category.',
      },
      {
        heading: 'Track Record & History (/dashboard/history)',
        detail:
          'Browse past closed desk trades, filter by Win/Loss or Market, and click attached screenshots to inspect profit/broker execution proofs.',
      },
      {
        heading: 'Trade Journal (/dashboard/trades) & Portfolio (/dashboard/portfolio)',
        detail:
          'Log your own personal trades with entry, stop-loss, and target prices, close trades to track your personal P&L, and compare your win rate against community stats.',
      },
      {
        heading: 'AI Insights (/dashboard/ai)',
        detail:
          'Ask questions about market setups, volatility, or risk management using the built-in AI assistant.',
      },
    ],
  },
  {
    id: 'plans-billing',
    icon: '💳',
    badge: 'Membership',
    title: '7. Plans, Promo Codes & How Membership Activation Works',
    summary: 'How to choose a plan, apply ROOTS20, and request activation from the desk.',
    steps: [
      {
        heading: 'Choosing a Plan & Promo Code',
        detail:
          'Open ☰ → Pricing Plans (or click "Upgrade / Renew Plan" on your dashboard). Pick Starter ($29/mo), Full Signals & Option Desk ($79/mo), or Institutional VIP ($199/mo). Type ROOTS20 and click Apply for 20% off.',
      },
      {
        heading: 'Requesting Activation (Desk-Assisted Billing)',
        detail:
          'Enter your Name, Phone / WhatsApp, Registered Email, and preferred payment method (such as UPI, Bank Transfer, or USDT), then click "Request Plan Activation".',
      },
      {
        heading: 'Confirmation & Activation',
        detail:
          'You will get a confirmation email immediately, and our desk team will contact you via WhatsApp or Email with the official payment link. Once payment is confirmed, Admin activates your plan and your expiry date extends right away.',
      },
    ],
  },
];

const adminChapters = [
  {
    id: 'admin-login',
    icon: '🛡️',
    badge: 'Admin Access',
    title: '1. Admin Login, Security & Navigation',
    summary: 'How Admin privileges work and how to protect the Owner account.',
    steps: [
      {
        heading: 'Strict Dedicated Admin Email',
        detail:
          'Only the dedicated ADMIN_EMAIL (risingroots.desk@gmail.com) gets the Admin Console when signing in at /login. Even if a regular user signs up with the word "admin" in their email, the server locks them strictly to a regular Member role.',
      },
      {
        heading: 'Rotating Admin Password',
        detail:
          'To change your Admin password anytime, click your name at the top-right corner (Profile) → scroll to "Security & Account Password" → enter Current Password & New Password → click "Update Password".',
      },
      {
        heading: 'Admin Menu (☰ Hamburger)',
        detail:
          'Click ☰ at the top-left to access Dashboard, Members, Queries & Inbox, VIP Signals Room, Track Record & History, Subscriptions, Pricing Plans, Analytics, and Settings.',
      },
    ],
  },
  {
    id: 'admin-kyc',
    icon: '🪪',
    badge: 'Daily Task',
    title: '2. Auditing Member KYC & Managing Members (/dashboard/members)',
    summary: 'Approve or reject uploaded ID documents with 1 click—automated emails fire automatically.',
    steps: [
      {
        heading: 'Opening & Filtering Members',
        detail:
          'Open ☰ → Members. Use the top search bar or filter dropdowns (Status: Active/Expired, KYC: Pending/Verified/Rejected) to find anyone quickly.',
      },
      {
        heading: 'Viewing & Approving KYC Proofs',
        detail:
          'Click the member\'s KYC proof button to open the full-resolution document viewer (Front and Back sides). Check that the photo is clear and matches the typed ID number, then click "Approve". The member status turns Verified and they receive a "KYC Verification Approved" email automatically.',
      },
      {
        heading: 'Rejecting Blurry or Mismatched KYC',
        detail:
          'Click "Reject" and type a clear, polite reason (for example: "PAN card photo is blurry and corner is cut off. Please upload a clearer photo"). The member gets an email with your exact reason AND sees a red "Re-upload KYC Document" banner on their dashboard.',
      },
      {
        heading: 'Other Quick Actions',
        detail:
          'You can also approve/reject pending Join Requests at the top, click the WhatsApp icon to message a member, toggle Active/Expired status, or click "+ Add Member" in the header to add a member manually.',
      },
    ],
  },
  {
    id: 'admin-queries',
    icon: '✉️',
    badge: 'Support & Leads',
    title: '3. Replying to Queries & Plan Activation Requests (/dashboard/queries)',
    summary: 'All Contact Us messages, About Desk inquiries, and Plan Checkout requests land here.',
    steps: [
      {
        heading: 'Where Inquiries Come From',
        detail:
          'Whenever someone submits a Contact Us form, an About Desk form, or clicks "Request Plan Activation" on a Pricing plan, you get an instant "[Desk Alert]" email in risingroots.desk@gmail.com AND the message appears inside ☰ → Queries & Inbox.',
      },
      {
        heading: 'Filtering & Reading Details',
        detail:
          'Filter by "New", "Contacted", or "Resolved", or search by name, email, phone, or subject. Click any card on the left to view full details, market interest, and phone number on the right.',
      },
      {
        heading: 'Replying by Branded Email or WhatsApp',
        detail:
          'Click "WhatsApp ↗" to chat directly on WhatsApp, OR type your response in the "Reply via Dedicated Desk Email" box, choose "Mark as Contacted" or "Mark as Resolved", and click "Send Email Reply →". Your reply is emailed from risingroots.desk@gmail.com and saved in Desk Notes automatically.',
      },
      {
        heading: 'Saving Notes & Cleaning Test Queries',
        detail:
          'Use "Status & Desk Notes" to save private follow-up notes (not visible to users), or click "Delete" to remove test/spam entries.',
      },
    ],
  },
  {
    id: 'admin-signals',
    icon: '🔥',
    badge: 'Signals Desk',
    title: '4. Publishing VIP Signals & Broadcasts (/dashboard/signals)',
    summary: 'Post trade setups and desk alerts directly to all subscribers in real time.',
    steps: [
      {
        heading: 'Creating a VIP Signal',
        detail:
          'Open ☰ → VIP Signals Room (or use "Send Broadcast" on the Admin Dashboard). Click to create a new signal and fill in Title, Asset, Direction (LONG/SHORT), Entry Price, Target Price, Stop-Loss, Category, and Rationale. You can also pin important setups.',
      },
      {
        heading: 'Managing Live Feed',
        detail:
          'Published signals appear immediately for all logged-in members. You can delete old or completed signals anytime using the delete button on the signal card.',
      },
    ],
  },
  {
    id: 'admin-history',
    icon: '🏆',
    badge: 'Track Record',
    title: '5. Uploading Closed Trades & Profit Screenshots (/dashboard/history)',
    summary: 'Keep the public Track Record updated with verified closed trades and broker slips.',
    steps: [
      {
        heading: 'Logging a Closed Trade',
        detail:
          'Open ☰ → Track Record & History and click "+ Log Closed Trade". Enter Symbol, Market, Direction, Entry Price, Exit Price, Target, Stop-Loss, Return %, Dollar P&L, Risk:Reward, Outcome (Win/Loss), Holding Period, and Rationale.',
      },
      {
        heading: 'Attaching Profit Screenshots',
        detail:
          'Upload a PNG, JPG, or WEBP screenshot (max 10 MB) and select the Broker Name. Preview the thumbnail before saving. Once saved, it shows up immediately on the public /history page and in the Homepage "Recent Wins" preview tab.',
      },
    ],
  },
  {
    id: 'admin-subscriptions',
    icon: '💳',
    badge: 'Billing & Expiry',
    title: '6. Activating & Renewing Member Plans (/dashboard/subscriptions)',
    summary: 'Activate paid members after collecting payment via UPI, Bank Transfer, or Payment Link.',
    steps: [
      {
        heading: 'Renewing / Activating After Payment',
        detail:
          'Once a user submits a Plan Activation Request in Queries & Inbox and completes payment with you, open ☰ → Subscriptions. Find that member, select their Plan Tier and duration (e.g., 30 days, 90 days, 365 days), and click Renew / Activate.',
      },
      {
        heading: 'Automatic Expiry Check',
        detail:
          'The backend automatically checks expiration dates once every 24 hours and switches overdue subscriptions to "Expired" until renewed.',
      },
    ],
  },
  {
    id: 'admin-emails',
    icon: '📧',
    badge: 'System Mailer',
    title: '7. How Automated Emails Work (risingroots.desk@gmail.com)',
    summary: 'Understanding every automatic email the website sends on your behalf.',
    steps: [
      {
        heading: 'All 7 Automatic Emails',
        detail:
          '1) Welcome & KYC Received (to new user) • 2) New Registration Alert (to Admin) • 3) KYC Resubmission Alert (to Admin) • 4) KYC Approved / Rejected with Reason (to user) • 5) Query / Plan Request Confirmation (to user) + Alert (to Admin) • 6) Admin Query Reply (to user) • 7) 6-Digit Forgot Password OTP (to user).',
      },
      {
        heading: 'Viewing Sent History & Limits',
        detail:
          'Every email sent by the website is dispatched through your Google Apps Script HTTPS Relay and appears in risingroots.desk@gmail.com → Sent folder. Free Gmail accounts allow roughly 100 automated emails per day (upgradeable to a custom domain + Resend API anytime later as traffic grows).',
      },
    ],
  },
];

export default function Guidebook() {
  const location = useLocation();
  const isDashboardRoute = location.pathname.startsWith('/dashboard');

  const authData = JSON.parse(localStorage.getItem('rr_auth') || '{}');
  const hasToken = Boolean(localStorage.getItem('rr_token'));
  const isLoggedIn = Boolean(hasToken && (authData.email || authData.name));
  const isAdmin = isLoggedIn && authData.role === 'admin';

  const [activeBook, setActiveBook] = useState(isAdmin ? 'admin' : 'member');
  const [searchQuery, setSearchQuery] = useState('');

  const activeChapters = activeBook === 'admin' && isAdmin ? adminChapters : memberChapters;

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeChapters;

    return activeChapters
      .map((chap) => {
        const chapMatch =
          chap.title.toLowerCase().includes(q) || chap.summary.toLowerCase().includes(q);
        const matchingSteps = chap.steps.filter(
          (s) => s.heading.toLowerCase().includes(q) || s.detail.toLowerCase().includes(q)
        );
        if (chapMatch) return chap;
        if (matchingSteps.length > 0) return { ...chap, steps: matchingSteps };
        return null;
      })
      .filter(Boolean);
  }, [activeChapters, searchQuery]);

  const content = (
    <div className="max-w-5xl mx-auto space-y-8 pb-16 print:text-black print:bg-white">
      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-gray-900 via-gray-900 to-emerald-950/30 border border-gray-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl print:border-gray-300">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider">
            <span>📘</span> Complete Step-by-Step Directory
          </span>
          <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight print:text-black">
            Rising Roots Handbook &amp; User Guide
          </h1>
          <p className="text-sm text-gray-300 max-w-2xl leading-relaxed print:text-gray-700">
            Simple, clear instructions covering every button, form, verification rule, and trading tool — written so both first-time visitors and desk operators understand everything effortlessly.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-black px-5 py-3 rounded-xl text-xs sm:text-sm transition-all shadow-lg shadow-emerald-500/20 cursor-pointer shrink-0 print:hidden"
        >
          🖨️ Print / Save as PDF
        </button>
      </div>

      {/* Role Book Selector + Live Search */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between print:hidden">
        <div className="flex items-center gap-2 bg-gray-900 border border-gray-800 p-1.5 rounded-2xl self-start">
          <button
            type="button"
            onClick={() => setActiveBook('member')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeBook === 'member' || !isAdmin
                ? 'bg-emerald-500 text-gray-950 shadow'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            👤 Member &amp; Visitor Guide
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setActiveBook('admin')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeBook === 'admin'
                  ? 'bg-amber-500 text-gray-950 shadow'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              🛡️ Admin Operations Manual
            </button>
          )}
        </div>

        <div className="relative w-full sm:w-80">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search any topic (e.g. KYC, OTP, PDF)..."
            className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white focus:border-emerald-500 focus:outline-none placeholder-gray-500"
          />
        </div>
      </div>

      {!isAdmin && (
        <div className="bg-gray-900/70 border border-gray-800 rounded-2xl px-4 py-3 text-xs text-gray-400 flex flex-wrap items-center justify-between gap-2 print:hidden">
          <span>
            Viewing the <strong className="text-emerald-400">Public Member &amp; Visitor Guide</strong>. Ready to join?
          </span>
          <div className="flex items-center gap-3">
            <Link to="/login?mode=signup" className="text-emerald-400 hover:text-emerald-300 font-bold">
              Create Free Account →
            </Link>
            <Link to="/contact" className="text-sky-400 hover:text-sky-300 font-bold">
              Ask a Question →
            </Link>
          </div>
        </div>
      )}

      {/* Quick Jump Table of Contents */}
      {!searchQuery.trim() && (
        <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-5 space-y-3 print:hidden">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">
            Quick Directory — Jump to Chapter
          </div>
          <div className="flex flex-wrap gap-2">
            {activeChapters.map((c) => (
              <a
                key={c.id}
                href={`#${c.id}`}
                className="px-3 py-1.5 rounded-xl bg-gray-950 border border-gray-800 hover:border-emerald-500/40 text-xs text-gray-300 hover:text-white transition-colors flex items-center gap-1.5"
              >
                <span>{c.icon}</span>
                <span>{c.title}</span>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Chapters List */}
      {filteredChapters.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-10 text-center space-y-2">
          <div className="text-3xl">🔍</div>
          <h3 className="text-base font-bold text-white">No matching guide section found</h3>
          <p className="text-xs text-gray-400">Try searching words like "KYC", "password", "signals", or "payment".</p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredChapters.map((chapter) => (
            <section
              key={chapter.id}
              id={chapter.id}
              className="bg-gray-900/90 border border-gray-800 rounded-3xl p-6 sm:p-8 space-y-5 shadow-lg print:border-gray-300 print:break-inside-avoid"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-800 pb-4 print:border-gray-300">
                <div className="flex items-start sm:items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-gray-950 border border-gray-800 flex items-center justify-center text-2xl shrink-0">
                    {chapter.icon}
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-extrabold text-white print:text-black">
                      {chapter.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-400 mt-0.5 print:text-gray-700">
                      {chapter.summary}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 self-start sm:self-auto shrink-0">
                  {chapter.badge}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {chapter.steps.map((step, idx) => (
                  <div
                    key={idx}
                    className="bg-gray-950/90 border border-gray-800/90 rounded-2xl p-4 sm:p-5 space-y-1.5 print:border-gray-300"
                  >
                    <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2 print:text-black">
                      <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-400 text-[11px] font-black flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span>{step.heading}</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-300 leading-relaxed pl-7 print:text-gray-800">
                      {step.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );

  if (isDashboardRoute) {
    return content;
  }

  return (
    <div className="bg-gray-950 min-h-screen text-white font-sans antialiased">
      {/* Public Top Navbar */}
      <nav className="flex items-center justify-between px-6 lg:px-16 py-4 border-b border-gray-900 sticky top-0 bg-gray-950/90 backdrop-blur-md z-30 print:hidden">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-green-500 to-emerald-400 flex items-center justify-center text-gray-950 font-black text-xl shadow-lg shadow-green-500/20">
            RR
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-white">Rising Roots</span>
            <span className="text-xs text-green-400 font-medium block -mt-1">Platform Handbook</span>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-6 text-sm text-gray-400 font-medium">
          <Link to="/" className="hover:text-white transition-colors">Home</Link>
          <Link to="/guide" className="text-emerald-400 font-bold">Guidebook</Link>
          <Link to="/history" className="hover:text-white transition-colors">Track Record</Link>
          <Link to="/about" className="hover:text-white transition-colors">About Us</Link>
          <Link to="/contact" className="hover:text-white transition-colors">Query Desk</Link>
        </div>

        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <Link
              to="/dashboard"
              className="bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold px-4 py-2 rounded-xl text-xs transition-colors"
            >
              Open Dashboard →
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-xs text-gray-300 hover:text-white px-3 py-2 font-medium">
                Sign In
              </Link>
              <Link
                to="/login?mode=signup"
                className="bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold px-4 py-2 rounded-xl text-xs transition-colors"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      <main className="px-4 sm:px-6 py-10">{content}</main>
    </div>
  );
}
