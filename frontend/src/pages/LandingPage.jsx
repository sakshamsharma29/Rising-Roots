import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import CheckoutModal from '../components/CheckoutModal';
import { getGlobalMarketStatus } from '../utils/marketHours';

function LandingPage() {
  const [searchParams] = useSearchParams();
  const [selectedLeader, setSelectedLeader] = useState(null);
  const [showJoinModal, setShowJoinModal] = useState(searchParams.get('join') === 'true');
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [legalModal, setLegalModal] = useState(null); // 'privacy' | 'terms' | 'risk' | null

  // Global Market Status
  const [marketStatus, setMarketStatus] = useState(getGlobalMarketStatus());
  useEffect(() => {
    const timer = setInterval(() => {
      setMarketStatus(getGlobalMarketStatus());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Live Top Tickers
  const [tickerPrices, setTickerPrices] = useState({
    BTC: { price: 64520, change: 1.76 },
    ETH: { price: 2655, change: 1.85 },
    SOL: { price: 154.8, change: -1.53 },
    EURUSD: { price: 1.0845, change: 0.17 },
  });

  useEffect(() => {
    const fetchTickers = async () => {
      try {
        const res = await fetch('https://api.binance.com/api/v3/ticker/24hr');
        const data = await res.json();
        if (Array.isArray(data)) {
          const btc = data.find((d) => d.symbol === 'BTCUSDT');
          const eth = data.find((d) => d.symbol === 'ETHUSDT');
          const sol = data.find((d) => d.symbol === 'SOLUSDT');
          setTickerPrices((prev) => ({
            ...prev,
            ...(btc && { BTC: { price: parseFloat(btc.lastPrice), change: parseFloat(btc.priceChangePercent) } }),
            ...(eth && { ETH: { price: parseFloat(eth.lastPrice), change: parseFloat(eth.priceChangePercent) } }),
            ...(sol && { SOL: { price: parseFloat(sol.lastPrice), change: parseFloat(sol.priceChangePercent) } }),
          }));
        }
      } catch (e) {}
    };
    fetchTickers();
    const interval = setInterval(fetchTickers, 6000);
    return () => clearInterval(interval);
  }, []);

  const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '');

  useEffect(() => {
    if (searchParams.get('join') === 'true') {
      setShowJoinModal(true);
    }
  }, [searchParams]);

  // Join Request Form State
  const [reqName, setReqName] = useState('');
  const [reqEmail, setReqEmail] = useState('');
  const [reqInviteCode, setReqInviteCode] = useState('RR-GLOBAL-2026');
  const [reqPlan, setReqPlan] = useState('Pro Crypto & Forex');
  const [reqMessage, setReqMessage] = useState('');
  const [reqStatus, setReqStatus] = useState(null);
  const [reqLoading, setReqLoading] = useState(false);

  const handleSubmitJoinRequest = (e) => {
    e.preventDefault();
    if (!reqName || !reqEmail) return;

    setReqLoading(true);
    setReqStatus(null);

    fetch(`${API_URL}/api/requests/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: reqName,
        email: reqEmail,
        inviteCode: reqInviteCode,
        preferredPlan: reqPlan,
        message: reqMessage,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setReqStatus({ type: 'success', message: data.message });
          setReqName('');
          setReqEmail('');
          setReqMessage('');
        } else {
          setReqStatus({ type: 'error', message: data.message || 'Failed to submit request.' });
        }
      })
      .catch(() => {
        setReqStatus({ type: 'error', message: 'Failed to connect to server.' });
      })
      .finally(() => setReqLoading(false));
  };

  const capabilities = [
    {
      icon: '📈',
      title: 'Delta Option Chain',
      desc: 'Live BTC & ETH strikes, native Greeks (Delta/IV), Open Interest, and Max Pain analytics.',
    },
    {
      icon: '⚡',
      title: 'Multi-Asset Terminal',
      desc: '24/7 live price action across Crypto, Gold, Silver, Forex pairs, Nifty 50, and Sensex.',
    },
    {
      icon: '🔥',
      title: 'VIP Signals Room',
      desc: 'High-conviction desk setups with defined entry, invalidation stop-loss, and target levels.',
    },
    {
      icon: '🏆',
      title: 'Audited Track Record',
      desc: 'Transparent historical ledger backed by broker execution slips and verified profit proofs.',
    },
  ];

  const leadershipTeam = [
    {
      name: 'Devendra Singh Rajput',
      role: 'Co-Founder & Lead Desk Trader',
      badge: 'Co-Founder',
      initials: 'DR',
      gradient: 'from-amber-500 to-orange-500',
      bio: 'Specialist in European Options Greeks, volatility skew, and liquidity sweeps across Crypto and Indian derivatives.',
      fullBio:
        'Devendra leads proprietary order execution and quantitative derivatives trading at Rising Roots. With deep market experience across high-volatility crypto cycles and NSE options, his setups focus on delta-neutral risk framing and liquidity sweeps.',
      experience: '7+ Years Trading Derivatives',
      expertise: ['Crypto Options (BTC / ETH)', 'Implied Volatility (IV) Skew', 'NIFTY & BANKNIFTY Options', 'Order Flow & Liquidity Sweeps'],
      philosophy:
        'Preserve capital first, capture asymmetric gamma expansion second. Every position carries a pre-defined stop loss before execution.',
      linkedin: null,
    },
    {
      name: 'Anil Daksh',
      role: 'Co-Founder & Chief Market Strategist',
      badge: 'Co-Founder',
      initials: 'AD',
      gradient: 'from-blue-500 to-indigo-600',
      bio: 'Expert in institutional price action, cross-asset risk governance, and macro trend execution across Forex and Gold.',
      fullBio:
        'Anil oversees macro strategy, risk governance, and multi-asset correlation desks. His analytical framework combines global liquidity flows, rate differentials, and high-timeframe market structure.',
      experience: '8+ Years Multi-Asset Trading',
      expertise: ['Forex Majors (EUR/USD, GBP/USD)', 'Spot Gold & Silver', 'Institutional Market Structure', 'Portfolio Risk Governance'],
      philosophy:
        'Markets leave institutional footprints through volume anomalies. We execute alongside smart money rather than guessing tops or bottoms.',
      linkedin: null,
    },
    {
      name: 'Saksham Sharma',
      role: 'Quantitative Systems Architect',
      badge: 'Quant Dev',
      initials: 'SS',
      gradient: 'from-emerald-500 to-teal-500',
      bio: 'Architect behind real-time Delta Exchange API bridges, signal automation, and secure platform infrastructure.',
      fullBio:
        'Saksham engineers the low-latency data pipelines, Delta Exchange API integrations, automated notifications, and encrypted KYC infrastructure powering Rising Roots.',
      experience: 'Quant & Full-Stack Systems Engineer',
      expertise: ['Delta Exchange APIs', 'Real-Time Market Feeds', 'Automated Signal Pipelines', 'Encrypted KYC & Auth'],
      philosophy:
        'Clean code and resilient infrastructure turn raw market numbers into dependable, low-latency trading tools.',
      linkedin: 'https://linkedin.com/in/saksham-sharma',
    },
  ];

  const isLoggedIn = Boolean(localStorage.getItem('rr_auth') && localStorage.getItem('rr_token'));

  return (
    <div className="bg-gray-950 text-white min-h-screen font-sans antialiased selection:bg-emerald-500 selection:text-gray-950">
      {/* Slim Live Market Strip */}
      <div className="bg-gray-900/70 border-b border-gray-800/80 px-4 py-2 text-[11px] font-mono text-gray-400">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-emerald-400 font-bold tracking-wide">CRYPTO 24/7</span>
            <span className="text-gray-600">•</span>
            <span className="hidden sm:inline">{marketStatus.forex.statusText}</span>
          </div>

          <div className="flex items-center gap-5 overflow-x-auto">
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-gray-300 font-semibold">BTC</span>
              <span className="text-emerald-400">${tickerPrices.BTC.price.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-gray-300 font-semibold">ETH</span>
              <span className="text-emerald-400">${tickerPrices.ETH.price.toLocaleString()}</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-gray-300 font-semibold">SOL</span>
              <span className="text-emerald-400">${tickerPrices.SOL.price}</span>
            </div>
            <div className="hidden md:flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-gray-300 font-semibold">EUR/USD</span>
              <span className="text-sky-400">{tickerPrices.EURUSD.price}</span>
            </div>
          </div>

          <span className="hidden lg:inline text-amber-400 font-semibold">
            20% Off Code: ROOTS20
          </span>
        </div>
      </div>

      {/* Clean Sticky Navbar */}
      <header className="sticky top-0 z-30 bg-gray-950/90 backdrop-blur-md border-b border-gray-900">
        <nav className="max-w-7xl mx-auto px-6 lg:px-10 py-4 flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-green-500 to-emerald-400 flex items-center justify-center text-gray-950 font-black text-base shadow-lg shadow-emerald-500/20">
              RR
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">Rising Roots</span>
              <span className="text-[11px] text-emerald-400 font-medium block -mt-1">
                Crypto & Forex Intelligence
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm text-gray-400 font-medium">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <Link to="/history" className="hover:text-white transition-colors">
              Track Record
            </Link>
            <a href="#pricing" className="hover:text-white transition-colors">
              Pricing
            </a>
            <Link to="/about" className="hover:text-white transition-colors">
              About Desk
            </Link>
            <Link to="/contact" className="hover:text-white transition-colors">
              Query Desk
            </Link>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {isLoggedIn ? (
              <>
                <Link
                  to="/dashboard"
                  className="bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold px-4 py-2 rounded-xl text-xs transition-colors"
                >
                  Open Dashboard
                </Link>
                <button
                  onClick={() => {
                    localStorage.removeItem('rr_token');
                    localStorage.removeItem('rr_auth');
                    window.location.reload();
                  }}
                  className="bg-gray-900 hover:bg-rose-500/15 text-gray-300 hover:text-rose-400 border border-gray-800 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm text-gray-300 hover:text-white px-3 py-2 font-medium transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/login?mode=signup"
                  className="bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm transition-all shadow-lg shadow-emerald-500/20"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* Spacious Hero Section */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-7 space-y-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              24/7 Crypto Options & Global Forex Desk
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.1] tracking-tight text-white">
              Institutional Option Chains &{' '}
              <span className="text-emerald-400">Verified Signals</span>
            </h1>

            <p className="text-gray-400 text-base sm:text-lg max-w-xl leading-relaxed">
              Analyze live Delta Exchange BTC &amp; ETH option Greeks, track global commodities and indices, and follow a transparent desk track record — all in one terminal.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                to={isLoggedIn ? '/dashboard' : '/login?mode=signup'}
                className="bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-black px-7 py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/20"
              >
                {isLoggedIn ? 'Enter Trading Terminal →' : 'Create Free Account →'}
              </Link>
              <Link
                to="/history"
                className="bg-gray-900 hover:bg-gray-800 border border-gray-800 text-white font-semibold px-6 py-3.5 rounded-xl text-sm transition-colors"
              >
                View Past Trades (78.6% Win)
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-gray-900 max-w-lg">
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white">24/7</div>
                <div className="text-xs text-gray-500 mt-0.5">Crypto Markets</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-amber-400 font-mono">BTC / ETH</div>
                <div className="text-xs text-gray-500 mt-0.5">Live Option Greeks</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono">78.6%</div>
                <div className="text-xs text-gray-500 mt-0.5">Audited Win Rate</div>
              </div>
            </div>
          </div>

          {/* Right Desk Snapshot Card */}
          <div className="lg:col-span-5">
            <div className="bg-gray-900/90 border border-gray-800 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-gray-800 pb-4">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-gray-500 block">
                    Live Desk Snapshot
                  </span>
                  <span className="text-sm font-bold text-white">RR Intelligence Terminal</span>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  ● Live Feed
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-950 border border-gray-800/90 p-4 rounded-2xl">
                  <span className="text-xs text-gray-500 block">Bitcoin Spot</span>
                  <div className="text-xl sm:text-2xl font-extrabold text-white font-mono mt-1">
                    ${tickerPrices.BTC.price.toLocaleString()}
                  </div>
                  <span className={`text-[11px] font-mono mt-1 block ${tickerPrices.BTC.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {tickerPrices.BTC.change >= 0 ? '+' : ''}{tickerPrices.BTC.change}% (24h)
                  </span>
                </div>

                <div className="bg-gray-950 border border-gray-800/90 p-4 rounded-2xl">
                  <span className="text-xs text-gray-500 block">Ethereum Spot</span>
                  <div className="text-xl sm:text-2xl font-extrabold text-white font-mono mt-1">
                    ${tickerPrices.ETH.price.toLocaleString()}
                  </div>
                  <span className={`text-[11px] font-mono mt-1 block ${tickerPrices.ETH.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {tickerPrices.ETH.change >= 0 ? '+' : ''}{tickerPrices.ETH.change}% (24h)
                  </span>
                </div>
              </div>

              <div className="bg-gray-950 border border-gray-800/90 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-500 block">Options Volatility &amp; PCR</span>
                  <span className="text-sm font-bold text-amber-400 font-mono mt-0.5 block">
                    PCR 0.86 &bull; Max Pain $64,000
                  </span>
                </div>
                <Link
                  to={isLoggedIn ? '/dashboard/options' : '/login'}
                  className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  Open Chain →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Focused 4-Card Capabilities Section */}
      <section id="features" className="border-t border-gray-900 py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="max-w-2xl mb-14">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
              Core Platform
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
              Built for clarity, speed, and disciplined risk.
            </h2>
            <p className="text-gray-400 text-sm sm:text-base mt-3 leading-relaxed">
              Everything a trader needs without bloated widgets — real-time option surfaces, live charts, signals, and verified history.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {capabilities.map((item, idx) => (
              <div
                key={idx}
                className="bg-gray-900/70 border border-gray-800/90 hover:border-emerald-500/40 rounded-2xl p-6 transition-all space-y-3"
              >
                <div className="w-11 h-11 rounded-xl bg-gray-950 border border-gray-800 flex items-center justify-center text-xl">
                  {item.icon}
                </div>
                <h3 className="text-lg font-bold text-white">{item.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clean Pricing Section */}
      <section id="pricing" className="border-t border-gray-900 bg-gray-900/30 py-20 lg:py-24">
        <div className="max-w-6xl mx-auto px-6 lg:px-10">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
              Membership Plans
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
              Simple, transparent access tiers
            </h2>
            <p className="text-gray-400 text-sm sm:text-base mt-3">
              Use code <span className="text-emerald-400 font-mono font-bold">ROOTS20</span> at checkout for 20% off your first month.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 items-stretch">
            {/* Starter */}
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-8 flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Starter Pass
                </span>
                <h3 className="text-xl font-bold text-white mt-2">Crypto &amp; Forex Starter</h3>
                <div className="flex items-baseline gap-2 my-5">
                  <span className="text-4xl font-extrabold text-white">$29</span>
                  <span className="text-xs text-gray-400">/month (₹2,499)</span>
                </div>
                <ul className="space-y-3 pt-5 border-t border-gray-800 text-sm text-gray-300">
                  <li className="flex items-center gap-2.5"><span className="text-emerald-400">✓</span> 24/7 Live Market Feeds</li>
                  <li className="flex items-center gap-2.5"><span className="text-emerald-400">✓</span> Basic BTC &amp; ETH Option Chain</li>
                  <li className="flex items-center gap-2.5"><span className="text-emerald-400">✓</span> Multi-Asset Live Charts</li>
                </ul>
              </div>
              <button
                onClick={() => setCheckoutPlan({ id: 'starter', name: 'Crypto & Forex Starter', price: '$29' })}
                className="mt-8 w-full bg-gray-800 hover:bg-gray-700 text-white font-bold py-3 rounded-xl text-sm border border-gray-700 transition-colors cursor-pointer"
              >
                Choose Starter
              </button>
            </div>

            {/* Pro */}
            <div className="bg-gray-900 border-2 border-emerald-500/60 rounded-3xl p-8 flex flex-col justify-between relative shadow-2xl shadow-emerald-500/10">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-emerald-500 text-gray-950 font-black text-[11px] px-4 py-1 rounded-full uppercase tracking-wider">
                Most Popular
              </div>
              <div>
                <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                  Pro Trader Desk
                </span>
                <h3 className="text-xl font-bold text-white mt-2">Full Signals &amp; Option Desk</h3>
                <div className="flex items-baseline gap-2 my-5">
                  <span className="text-4xl font-black text-emerald-400">$79</span>
                  <span className="text-xs text-gray-400">/month (₹6,499)</span>
                </div>
                <ul className="space-y-3 pt-5 border-t border-gray-800 text-sm text-gray-200">
                  <li className="flex items-center gap-2.5"><span className="text-emerald-400">✓</span> Full Option Chain + Greeks</li>
                  <li className="flex items-center gap-2.5"><span className="text-emerald-400">✓</span> Max Pain &amp; PCR Analytics</li>
                  <li className="flex items-center gap-2.5"><span className="text-emerald-400">✓</span> Real-Time VIP Signals Room</li>
                  <li className="flex items-center gap-2.5"><span className="text-emerald-400">✓</span> Priority Desk Support</li>
                </ul>
              </div>
              <button
                onClick={() => setCheckoutPlan({ id: 'pro', name: 'Pro Signals & Option Desk', price: '$79' })}
                className="mt-8 w-full bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-black py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
              >
                Get Pro Desk →
              </button>
            </div>

            {/* VIP */}
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-8 flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-purple-400 uppercase tracking-wider">
                  Institutional VIP
                </span>
                <h3 className="text-xl font-bold text-white mt-2">Institutional VIP Desk</h3>
                <div className="flex items-baseline gap-2 my-5">
                  <span className="text-4xl font-extrabold text-white">$199</span>
                  <span className="text-xs text-gray-400">/month (₹15,999)</span>
                </div>
                <ul className="space-y-3 pt-5 border-t border-gray-800 text-sm text-gray-300">
                  <li className="flex items-center gap-2.5"><span className="text-purple-400">✓</span> Everything in Pro Included</li>
                  <li className="flex items-center gap-2.5"><span className="text-purple-400">✓</span> 1-on-1 Weekly Desk Mentorship</li>
                  <li className="flex items-center gap-2.5"><span className="text-purple-400">✓</span> Custom Risk &amp; Hedging Blueprint</li>
                  <li className="flex items-center gap-2.5"><span className="text-purple-400">✓</span> Direct Desk Consultation</li>
                </ul>
              </div>
              <button
                onClick={() => setCheckoutPlan({ id: 'vip', name: 'Institutional VIP Desk', price: '$199' })}
                className="mt-8 w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-xl text-sm transition-colors cursor-pointer"
              >
                Choose Institutional VIP
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Leadership Section (Synced with AboutUs Founders & LinkedIn Rules) */}
      <section id="team" className="border-t border-gray-900 py-20 lg:py-24">
        <div className="max-w-6xl mx-auto px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
                Desk Leadership
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
                Founders &amp; Core Team
              </h2>
            </div>
            <Link to="/about" className="text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors">
              Read Full Desk Story →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {leadershipTeam.map((member, index) => (
              <div
                key={index}
                onClick={() => setSelectedLeader(member)}
                className="bg-gray-900/80 border border-gray-800 hover:border-emerald-500/40 rounded-2xl p-6 cursor-pointer transition-all hover:-translate-y-1 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${member.gradient} flex items-center justify-center text-white font-extrabold text-lg shadow-lg`}>
                      {member.initials}
                    </div>
                    <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {member.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white">{member.name}</h3>
                  <p className="text-xs text-gray-400 font-medium mt-0.5 mb-3">{member.role}</p>
                  <p className="text-sm text-gray-400 leading-relaxed">{member.bio}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-gray-800/80 flex items-center justify-between text-xs font-semibold">
                  <span className="text-emerald-400">View Dossier →</span>
                  {member.linkedin && (
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-sky-400 hover:text-sky-300"
                    >
                      LinkedIn ↗
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership Dossier Modal */}
      {selectedLeader && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-gray-800 pb-4">
              <div className="flex items-center gap-3.5">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${selectedLeader.gradient} flex items-center justify-center text-white font-extrabold text-lg shrink-0`}>
                  {selectedLeader.initials}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{selectedLeader.name}</h3>
                  <p className="text-xs text-emerald-400 font-semibold">{selectedLeader.role}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedLeader(null)}
                className="text-gray-400 hover:text-white text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-sm text-gray-300 leading-relaxed">
              <p>{selectedLeader.fullBio}</p>

              <div>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                  Core Expertise ({selectedLeader.experience})
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedLeader.expertise.map((item, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-full text-xs bg-gray-950 border border-gray-800 text-gray-300"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-gray-950 border border-gray-800 rounded-2xl p-4 text-xs text-gray-400 italic">
                "{selectedLeader.philosophy}"
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-gray-800">
              {selectedLeader.linkedin ? (
                <a
                  href={selectedLeader.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-sky-400 hover:text-sky-300"
                >
                  LinkedIn Profile ↗
                </a>
              ) : (
                <span className="text-xs text-gray-500">Verified Desk Principal</span>
              )}
              <button
                onClick={() => setSelectedLeader(null)}
                className="bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold px-5 py-2 rounded-xl text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Join Request Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-gray-800 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">Request to Join Trading Desk</h3>
                <p className="text-xs text-gray-400 mt-1">Submit your request to join our private crypto &amp; forex desks.</p>
              </div>
              <button
                onClick={() => {
                  setShowJoinModal(false);
                  setReqStatus(null);
                }}
                className="text-gray-400 hover:text-white transition-colors cursor-pointer text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitJoinRequest} className="p-6 space-y-4">
              {reqStatus && (
                <div
                  className={`p-3 rounded-xl text-xs font-medium ${
                    reqStatus.type === 'success'
                      ? 'bg-green-500/10 border border-green-500/20 text-green-300'
                      : 'bg-rose-500/10 border border-rose-500/20 text-rose-300'
                  }`}
                >
                  {reqStatus.message}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Alex Mercer"
                    value={reqName}
                    onChange={(e) => setReqName(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 text-white rounded-xl px-3 py-2 text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="alex@example.com"
                    value={reqEmail}
                    onChange={(e) => setReqEmail(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 text-white rounded-xl px-3 py-2 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Invite Code</label>
                  <input
                    type="text"
                    placeholder="RR-GLOBAL-2026"
                    value={reqInviteCode}
                    onChange={(e) => setReqInviteCode(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 text-white rounded-xl px-3 py-2 text-sm focus:outline-none uppercase font-mono text-green-400 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Preferred Tier</label>
                  <select
                    value={reqPlan}
                    onChange={(e) => setReqPlan(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 text-white rounded-xl px-3 py-2 text-sm focus:outline-none"
                  >
                    <option value="Pro Crypto & Forex">Pro Trader ($79/mo)</option>
                    <option value="Institutional VIP Desk">Institutional VIP ($199/mo)</option>
                    <option value="Crypto Starter">Crypto Starter ($29/mo)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Message (Optional)</label>
                <textarea
                  rows="2"
                  placeholder="Tell us what markets you trade."
                  value={reqMessage}
                  onChange={(e) => setReqMessage(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 text-white rounded-xl px-3 py-2 text-sm focus:outline-none"
                ></textarea>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowJoinModal(false)}
                  className="px-4 py-2 text-xs text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reqLoading}
                  className="bg-green-500 hover:bg-green-400 text-gray-950 font-bold px-6 py-2.5 rounded-xl text-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  {reqLoading ? 'Submitting...' : 'Submit Join Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutPlan && (
        <CheckoutModal
          plan={checkoutPlan}
          initialPromo="ROOTS20"
          onClose={() => setCheckoutPlan(null)}
        />
      )}

      {/* Minimal Footer */}
      <footer className="border-t border-gray-900 py-10">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-green-500 to-emerald-400 flex items-center justify-center text-gray-950 font-black text-xs">
              RR
            </div>
            <span className="text-sm font-semibold text-gray-400">Rising Roots Intelligence</span>
          </div>

          <p className="text-xs text-gray-600">© 2026 Rising Roots. All rights reserved.</p>

          <div className="flex flex-wrap gap-5 text-xs text-gray-400 justify-center">
            <Link to="/about" className="hover:text-white transition-colors">
              About Us
            </Link>
            <Link to="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/history" className="hover:text-white transition-colors">
              Track Record
            </Link>
            <Link to="/contact" className="hover:text-white transition-colors">
              Query Desk
            </Link>
            <button onClick={() => setLegalModal('terms')} className="hover:text-white transition-colors cursor-pointer">
              Terms
            </button>
            <button onClick={() => setLegalModal('risk')} className="hover:text-amber-400 transition-colors cursor-pointer">
              Risk Disclosure
            </button>
          </div>
        </div>
      </footer>

      {/* Legal & Compliance Modal */}
      {legalModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h3 className="text-lg font-bold text-white">
                {legalModal === 'risk' && '⚠️ Institutional Risk Disclosure'}
                {legalModal === 'terms' && '📜 Terms of Service & Membership'}
                {legalModal === 'privacy' && '🛡️ Privacy Policy & Data Security'}
              </h3>
              <button
                onClick={() => setLegalModal(null)}
                className="text-gray-400 hover:text-white text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-gray-300 leading-relaxed max-h-[60vh] overflow-y-auto pr-2">
              {legalModal === 'risk' && (
                <>
                  <p className="font-bold text-amber-400">
                    High Risk Investment Warning (Crypto &amp; Forex Derivatives):
                  </p>
                  <p>
                    Trading foreign exchange (Forex), cryptocurrencies, options contracts, and perpetual futures carries substantial risk and may not suit all investors. Carefully consider your investment objectives, experience level, and risk appetite before participating.
                  </p>
                  <p>
                    <strong>Educational &amp; Analytical Platform:</strong> Rising Roots operates as a quantitative analytics tool, data terminal, and educational trading community. Past historical performance never guarantees future returns.
                  </p>
                </>
              )}

              {legalModal === 'terms' && (
                <>
                  <p className="font-bold text-white">Subscription &amp; Access Terms:</p>
                  <p>
                    Rising Roots provides subscription tiers for access to live option chains, streaming tickers, desk signals, and quantitative tools billed on a 30-day cycle.
                  </p>
                  <p>
                    <strong>Intellectual Property:</strong> Signals, mathematical models, and proprietary indicators inside the VIP Signals Room are licensed exclusively to paying members.
                  </p>
                </>
              )}
            </div>

            <div className="pt-3 border-t border-gray-800 flex justify-end">
              <button
                onClick={() => setLegalModal(null)}
                className="bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold px-5 py-2 rounded-xl text-xs cursor-pointer transition-all"
              >
                Understood &amp; Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LandingPage;
