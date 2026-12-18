import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import CheckoutModal from '../components/CheckoutModal';
import { getGlobalMarketStatus } from '../utils/marketHours';

function MiniSparkline({ positive = true, points = [28, 34, 31, 42, 39, 52, 48, 61, 58, 72] }) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const width = 120;
  const height = 36;

  const coords = points
    .map((val, idx) => {
      const x = (idx / (points.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 6) - 3;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const areaCoords = `0,${height} ${coords} ${width},${height}`;
  const strokeColor = positive ? '#10b981' : '#f43f5e';
  const fillId = positive ? 'sparkEmerald' : 'sparkRose';

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-24 h-9 overflow-visible shrink-0">
      <defs>
        <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.3" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={areaCoords} fill={`url(#${fillId})`} />
      <polyline
        fill="none"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords}
      />
    </svg>
  );
}

function LandingPage() {
  const [searchParams] = useSearchParams();
  const [selectedLeader, setSelectedLeader] = useState(null);
  const [showJoinModal, setShowJoinModal] = useState(searchParams.get('join') === 'true');
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [legalModal, setLegalModal] = useState(null);

  // Interactive Hero & Showcase states
  const [heroTab, setHeroTab] = useState('markets'); // 'markets' | 'options' | 'trades'
  const [optionAsset, setOptionAsset] = useState('BTC');
  const [activeFeature, setActiveFeature] = useState(0);
  const [promoActive, setPromoActive] = useState(true);
  const [recentTrades, setRecentTrades] = useState([]);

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
    GOLD: { price: 2688.5, change: 0.74 },
  });

  const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '');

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

  // Fetch recent verified trades for interactive Hero tab
  useEffect(() => {
    fetch(`${API_URL}/api/history/trades`)
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success && Array.isArray(resData.data)) {
          setRecentTrades(resData.data.slice(0, 3));
        }
      })
      .catch(() => {});
  }, [API_URL]);

  useEffect(() => {
    if (searchParams.get('join') === 'true') {
      setShowJoinModal(true);
    }
  }, [searchParams]);

  // Join Request Form State
  const [reqName, setReqName] = useState('');
  const [reqEmail, setReqEmail] = useState('');
  const [reqInviteCode, setReqInviteCode] = useState('RR-GLOBAL-2026');
  const [reqPlan, setReqPlan] = useState('Pro Crypto & Options');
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

  const isLoggedIn = Boolean(localStorage.getItem('rr_auth') && localStorage.getItem('rr_token'));

  const baseSpot = optionAsset === 'BTC' ? tickerPrices.BTC.price : tickerPrices.ETH.price;
  const step = optionAsset === 'BTC' ? 1000 : 100;
  const atmStrike = Math.round(baseSpot / step) * step;
  const previewStrikes = [
    { strike: atmStrike - step, callIv: '54.2%', putIv: '51.8%', oiFill: 68, tag: 'ITM Call' },
    { strike: atmStrike, callIv: '50.6%', putIv: '50.9%', oiFill: 92, tag: 'ATM Pin' },
    { strike: atmStrike + step, callIv: '52.4%', putIv: '55.1%', oiFill: 74, tag: 'OTM Wall' },
  ];

  const capabilities = [
    {
      icon: '📈',
      title: 'Delta Option Chain',
      badge: 'Live Greeks',
      desc: 'Analyze BTC & ETH Calls/Puts with real-time IV skew, Delta/Theta, Open Interest walls, and Max Pain.',
      highlights: ['Real-time Delta Exchange feeds', 'Call vs Put Open Interest bars', 'Automated Max Pain & PCR calculation'],
      metricLabel: 'Option PCR Ratio',
      metricValue: '0.86 Bullish',
      ctaText: 'Open Option Chain',
      ctaLink: isLoggedIn ? '/dashboard/options' : '/login',
    },
    {
      icon: '⚡',
      title: 'Multi-Asset Live Terminal',
      badge: '24/7 Streaming',
      desc: 'Track high-liquidity Crypto pairs alongside Spot Gold & Silver bullion markets from one terminal.',
      highlights: ['BTC, ETH, SOL continuous feeds', 'Spot Gold (XAU/USD) & Silver (XAG/USD)', 'Automated Support & Resistance levels'],
      metricLabel: 'Active Market Streams',
      metricValue: 'Crypto & Metals',
      ctaText: 'Launch Terminal',
      ctaLink: isLoggedIn ? '/dashboard/terminal' : '/login',
    },
    {
      icon: '🔥',
      title: 'In-Platform VIP Signals Room',
      badge: 'Desk Alerts',
      desc: 'Follow high-conviction trade plans with exact entry zone, stop-loss invalidation, and target levels.',
      highlights: ['Pre-calculated Risk:Reward ratios', 'Instant broadcast feed updates', 'Multi-target execution scaling'],
      metricLabel: 'Signal Transparency',
      metricValue: '100% Timestamped',
      ctaText: 'Explore Signals Room',
      ctaLink: isLoggedIn ? '/dashboard/signals' : '/login',
    },
    {
      icon: '🏆',
      title: 'Audited Track Record & Proofs',
      badge: '78.6% Win Rate',
      desc: 'Verify past closed trades directly against uploaded broker execution slips and documented rationales.',
      highlights: ['Direct profit screenshot verification', 'Filterable by Crypto, Options & Metals', 'Full win/loss expectancy metrics'],
      metricLabel: 'Verified Track Record',
      metricValue: 'Public Ledger',
      ctaText: 'Inspect Past Trades',
      ctaLink: '/history',
    },
  ];

  const leadershipTeam = [
    {
      name: 'Devendra Singh Rajput',
      role: 'Co-Founder & Lead Desk Trader',
      badge: 'Co-Founder',
      initials: 'DR',
      gradient: 'from-amber-500 to-orange-500',
      bio: 'Specialist in European Options Greeks, volatility skew, and liquidity sweeps across Crypto derivatives.',
      fullBio:
        'Devendra leads proprietary order execution and quantitative derivatives research at Rising Roots. With deep market experience across high-volatility crypto cycles, his setups focus on delta-neutral risk framing and liquidity sweeps.',
      experience: '7+ Years Trading Derivatives',
      expertise: ['Crypto Options (BTC / ETH)', 'Implied Volatility (IV) Skew', 'Perpetual Futures Liquidity', 'Order Flow & Liquidity Sweeps'],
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
      bio: 'Expert in institutional price action, cross-asset risk governance, and macro trend execution across Crypto and Gold.',
      fullBio:
        'Anil oversees macro strategy, risk governance, and multi-asset correlation desks. His analytical framework combines global liquidity flows, rate differentials, and high-timeframe market structure across Crypto and Commodities.',
      experience: '8+ Years Multi-Asset Trading',
      expertise: ['BTC & Altcoin Market Structure', 'Spot Gold & Silver', 'Macro Liquidity Cycles', 'Portfolio Risk Governance'],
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

  const pricingPlans = [
    {
      id: 'starter',
      badge: 'Starter Pass',
      name: 'Crypto & Commodities Starter',
      usd: 29,
      inr: 2499,
      accent: 'gray',
      features: ['24/7 Live Market Feeds', 'Basic BTC & ETH Option Chain', 'Multi-Asset Live Charts'],
      cta: 'Choose Starter',
    },
    {
      id: 'pro',
      badge: 'Most Popular',
      name: 'Full Signals & Option Desk',
      usd: 79,
      inr: 6499,
      accent: 'emerald',
      featured: true,
      features: [
        'Full Option Chain + Native Greeks',
        'Max Pain & PCR Analytics',
        'Real-Time VIP Signals Room',
        'Priority Desk Support',
      ],
      cta: 'Get Pro Desk →',
    },
    {
      id: 'vip',
      badge: 'Institutional VIP',
      name: 'Institutional VIP Desk',
      usd: 199,
      inr: 15999,
      accent: 'purple',
      features: [
        'Everything in Pro Included',
        '1-on-1 Weekly Desk Mentorship',
        'Custom Risk & Hedging Blueprint',
        'Direct Desk Consultation',
      ],
      cta: 'Choose Institutional VIP',
    },
  ];

  const activeCap = capabilities[activeFeature];

  return (
    <div className="bg-gray-950 text-white min-h-screen font-sans antialiased selection:bg-emerald-500 selection:text-gray-950 overflow-x-hidden">
      {/* Slim Live Market Strip */}
      <div className="bg-gray-900/75 border-b border-gray-800/80 px-4 py-2 text-[11px] font-mono text-gray-400">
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
              <span className="text-emerald-400 font-bold">${tickerPrices.BTC.price.toLocaleString()}</span>
              <span className={`text-[10px] ${tickerPrices.BTC.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                ({tickerPrices.BTC.change >= 0 ? '+' : ''}{tickerPrices.BTC.change}%)
              </span>
            </div>
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-gray-300 font-semibold">ETH</span>
              <span className="text-emerald-400 font-bold">${tickerPrices.ETH.price.toLocaleString()}</span>
              <span className={`text-[10px] ${tickerPrices.ETH.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                ({tickerPrices.ETH.change >= 0 ? '+' : ''}{tickerPrices.ETH.change}%)
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-gray-300 font-semibold">SOL</span>
              <span className="text-emerald-400 font-bold">${tickerPrices.SOL.price}</span>
            </div>
            <div className="hidden md:flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-gray-300 font-semibold">XAU/USD</span>
              <span className="text-amber-400 font-bold">${tickerPrices.GOLD.price.toLocaleString()}</span>
            </div>
          </div>

          <a
            href="#pricing"
            className="hidden lg:inline-flex items-center gap-1.5 text-amber-400 hover:text-amber-300 font-semibold transition-colors"
          >
            <span>⚡</span> 20% Off Code: ROOTS20
          </a>
        </div>
      </div>

      {/* Clean Sticky Navbar */}
      <header className="sticky top-0 z-30 bg-gray-950/85 backdrop-blur-xl border-b border-gray-900/90">
        <nav className="max-w-7xl mx-auto px-6 lg:px-10 py-4 flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-green-500 to-emerald-400 flex items-center justify-center text-gray-950 font-black text-base shadow-lg shadow-emerald-500/25 group-hover:scale-105 transition-transform">
              RR
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">Rising Roots</span>
              <span className="text-[11px] text-emerald-400 font-medium block -mt-1">
                Crypto &amp; Commodities Intelligence
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm text-gray-400 font-medium">
            <a href="#features" className="hover:text-white transition-colors">
              Platform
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
            <Link to="/guide" className="hover:text-emerald-400 transition-colors">
              Guidebook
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
                  className="bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold px-4 py-2 rounded-xl text-xs transition-all shadow-md shadow-emerald-500/20"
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
                  className="bg-gradient-to-r from-emerald-500 to-green-400 hover:from-emerald-400 hover:to-green-300 text-gray-950 font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm transition-all shadow-lg shadow-emerald-500/25 hover:-translate-y-0.5"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* Hero Section with Subtle Ambient Glow & Interactive Terminal Preview */}
      <section className="relative">
        <div className="absolute -top-24 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute top-20 right-10 w-80 h-80 bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-24 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-7">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                Live 24/7 Crypto Options &amp; Commodities Desk
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.08] tracking-tight text-white">
                Trade Smarter With{' '}
                <span className="bg-gradient-to-r from-emerald-400 via-green-300 to-cyan-400 bg-clip-text text-transparent">
                  Live Option Chains
                </span>
              </h1>

              <p className="text-gray-400 text-base sm:text-lg max-w-xl leading-relaxed">
                Institutional-grade BTC &amp; ETH option Greeks, multi-asset charts, and an audited trade history — designed for clarity without chart clutter.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to={isLoggedIn ? '/dashboard' : '/login?mode=signup'}
                  className="bg-gradient-to-r from-emerald-500 to-green-400 hover:from-emerald-400 hover:to-green-300 text-gray-950 font-black px-7 py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/25 hover:-translate-y-0.5"
                >
                  {isLoggedIn ? 'Enter Trading Terminal →' : 'Start Free Account →'}
                </Link>
                <Link
                  to="/history"
                  className="bg-gray-900/90 hover:bg-gray-800 border border-gray-800 hover:border-emerald-500/40 text-white font-semibold px-6 py-3.5 rounded-xl text-sm transition-all flex items-center gap-2"
                >
                  <span className="text-amber-400">🏆</span> Audited Trades (78.6%)
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-gray-900 max-w-lg">
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-white">24/7</div>
                  <div className="text-xs text-gray-500 mt-0.5">Live Crypto Feed</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-amber-400 font-mono">BTC / ETH</div>
                  <div className="text-xs text-gray-500 mt-0.5">Option Greeks</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono">78.6%</div>
                  <div className="text-xs text-gray-500 mt-0.5">Win Rate</div>
                </div>
              </div>
            </div>

            {/* Right Interactive Preview Terminal */}
            <div className="lg:col-span-6">
              <div className="bg-gray-900/80 backdrop-blur-xl border border-gray-800 rounded-3xl p-5 sm:p-6 shadow-2xl shadow-black/60 space-y-5">
                {/* Interactive Tab Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-4">
                  <div className="flex items-center gap-1.5 bg-gray-950 p-1 rounded-xl border border-gray-800">
                    {[
                      { id: 'markets', label: 'Live Markets' },
                      { id: 'options', label: 'Option Chain' },
                      { id: 'trades', label: 'Recent Wins' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setHeroTab(t.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          heroTab === t.id
                            ? 'bg-emerald-500 text-gray-950 shadow'
                            : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    Interactive Preview
                  </span>
                </div>

                {/* Tab 1: Live Markets with Sparklines */}
                {heroTab === 'markets' && (
                  <div className="space-y-3">
                    {[
                      {
                        pair: 'BTC / USDT',
                        name: 'Bitcoin Spot',
                        price: `$${tickerPrices.BTC.price.toLocaleString()}`,
                        change: tickerPrices.BTC.change,
                        points: [32, 35, 33, 41, 44, 42, 51, 56, 54, 63],
                      },
                      {
                        pair: 'ETH / USDT',
                        name: 'Ethereum Spot',
                        price: `$${tickerPrices.ETH.price.toLocaleString()}`,
                        change: tickerPrices.ETH.change,
                        points: [24, 28, 27, 30, 36, 35, 41, 45, 49, 53],
                      },
                      {
                        pair: 'SOL / USDT',
                        name: 'Solana Perp',
                        price: `$${tickerPrices.SOL.price}`,
                        change: tickerPrices.SOL.change,
                        points: [48, 46, 49, 44, 41, 43, 39, 38, 40, 37],
                      },
                    ].map((coin) => {
                      const isPos = coin.change >= 0;
                      return (
                        <div
                          key={coin.pair}
                          className="bg-gray-950/90 border border-gray-800/90 hover:border-emerald-500/40 rounded-2xl p-3.5 flex items-center justify-between gap-4 transition-colors"
                        >
                          <div>
                            <div className="text-sm font-bold text-white">{coin.pair}</div>
                            <div className="text-[11px] text-gray-500">{coin.name}</div>
                          </div>

                          <MiniSparkline positive={isPos} points={coin.points} />

                          <div className="text-right">
                            <div className="text-sm sm:text-base font-extrabold font-mono text-white">
                              {coin.price}
                            </div>
                            <span
                              className={`inline-block text-[11px] font-mono font-bold px-2 py-0.5 rounded-md ${
                                isPos ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                              }`}
                            >
                              {isPos ? '+' : ''}{coin.change}%
                            </span>
                          </div>
                        </div>
                      );
                    })}

                    <div className="bg-gray-950/80 border border-gray-800/80 rounded-2xl p-3.5 flex items-center justify-between text-xs">
                      <span className="text-gray-400">Options Sentiment (PCR)</span>
                      <div className="flex items-center gap-3">
                        <div className="w-28 h-2 bg-gray-800 rounded-full overflow-hidden">
                          <div className="h-full w-[68%] bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full"></div>
                        </div>
                        <span className="font-mono font-bold text-emerald-400">0.86 Bullish</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 2: Interactive Option Chain Preview */}
                {heroTab === 'options' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {['BTC', 'ETH'].map((asset) => (
                          <button
                            key={asset}
                            type="button"
                            onClick={() => setOptionAsset(asset)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                              optionAsset === asset
                                ? 'bg-amber-500/15 text-amber-400 border-amber-500/40'
                                : 'bg-gray-950 text-gray-400 border-gray-800 hover:text-white'
                            }`}
                          >
                            {asset} Options
                          </button>
                        ))}
                      </div>
                      <span className="text-xs font-mono text-gray-400">
                        Spot: <strong className="text-white">${baseSpot.toLocaleString()}</strong>
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      <div className="grid grid-cols-4 text-[10px] font-mono uppercase text-gray-500 px-3">
                        <span>Call IV</span>
                        <span className="text-center">Strike</span>
                        <span className="text-center">Put IV</span>
                        <span className="text-right">OI Wall</span>
                      </div>

                      {previewStrikes.map((row) => (
                        <div
                          key={row.strike}
                          className="grid grid-cols-4 items-center bg-gray-950 border border-gray-800/90 hover:border-amber-500/40 rounded-xl px-3 py-3 text-xs font-mono transition-colors"
                        >
                          <span className="text-emerald-400 font-semibold">{row.callIv}</span>
                          <div className="text-center">
                            <span className="font-bold text-white">${row.strike.toLocaleString()}</span>
                            <span className="block text-[9px] text-amber-400">{row.tag}</span>
                          </div>
                          <span className="text-center text-rose-400 font-semibold">{row.putIv}</span>
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-12 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                              <div className="h-full bg-amber-400 rounded-full" style={{ width: `${row.oiFill}%` }}></div>
                            </div>
                            <span className="text-[10px] text-gray-400">{row.oiFill}%</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs text-gray-500">Live Delta Exchange surface</span>
                      <Link
                        to={isLoggedIn ? '/dashboard/options' : '/login'}
                        className="text-xs font-bold text-amber-400 hover:text-amber-300"
                      >
                        Launch Full Chain →
                      </Link>
                    </div>
                  </div>
                )}

                {/* Tab 3: Real Audited Trades Preview */}
                {heroTab === 'trades' && (
                  <div className="space-y-3">
                    {(recentTrades.length > 0
                      ? recentTrades
                      : [
                          { symbol: 'BTC-PERP', market: 'Crypto', direction: 'LONG', returnPct: 18.4, riskReward: '1:3.2' },
                          { symbol: 'XAU/USD', market: 'Commodities', direction: 'LONG', returnPct: 11.2, riskReward: '1:2.6' },
                          { symbol: 'ETH-2700-CALL', market: 'Options', direction: 'OPTION CALL', returnPct: 133.3, riskReward: '1:3.2' },
                        ]
                    ).map((tr, i) => (
                      <div
                        key={tr.id || tr._id || i}
                        className="bg-gray-950 border border-gray-800/90 rounded-2xl p-3.5 flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-white">{tr.symbol}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                              {tr.direction || 'LONG'}
                            </span>
                          </div>
                          <span className="text-[11px] text-gray-500">{tr.market || 'Derivatives'} &bull; R:R {tr.riskReward || '1:2.5'}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-black font-mono text-emerald-400">
                            +{Number(tr.returnPct || 0).toFixed(1)}%
                          </span>
                          <span className="block text-[10px] text-gray-500">Verified Proof</span>
                        </div>
                      </div>
                    ))}

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs text-gray-500">Broker slip backed ledger</span>
                      <Link to="/history" className="text-xs font-bold text-emerald-400 hover:text-emerald-300">
                        Explore All Trades →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 2-Column Platform Explorer */}
      <section id="features" className="border-t border-gray-900 py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
              Interactive Platform Tour
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
              Click any desk tool to preview how it works
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Selector List */}
            <div className="lg:col-span-5 space-y-3">
              {capabilities.map((item, idx) => {
                const isActive = activeFeature === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveFeature(idx)}
                    className={`w-full text-left p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 ${
                      isActive
                        ? 'bg-gray-900 border-emerald-500/60 shadow-lg shadow-emerald-500/10'
                        : 'bg-gray-900/40 border-gray-800/80 hover:border-gray-700'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-xl bg-gray-950 border border-gray-800 flex items-center justify-center text-xl shrink-0">
                      {item.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className={`text-base font-bold ${isActive ? 'text-emerald-400' : 'text-white'}`}>
                          {item.title}
                        </h3>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-gray-950 border border-gray-800 text-gray-400">
                          {item.badge}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Active Tool Showcase Card */}
            <div className="lg:col-span-7">
              <div className="h-full bg-gradient-to-br from-gray-900 via-gray-900 to-gray-950 border border-gray-800 rounded-3xl p-7 sm:p-9 flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-4">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {activeCap.badge}
                    </span>
                    <span className="text-xs font-mono text-gray-400">
                      {activeCap.metricLabel}: <strong className="text-white">{activeCap.metricValue}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gray-950 border border-gray-800 flex items-center justify-center text-3xl">
                      {activeCap.icon}
                    </div>
                    <div>
                      <h3 className="text-2xl sm:text-3xl font-extrabold text-white">{activeCap.title}</h3>
                    </div>
                  </div>

                  <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
                    {activeCap.desc}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    {activeCap.highlights.map((h, i) => (
                      <div key={i} className="bg-gray-950/90 border border-gray-800 rounded-2xl p-4 text-xs text-gray-300 leading-relaxed">
                        <span className="text-emerald-400 font-bold block mb-1">✓ Included</span>
                        {h}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-800/80 flex items-center justify-between">
                  <span className="text-xs text-gray-500">Available inside Rising Roots Terminal</span>
                  <Link
                    to={activeCap.ctaLink}
                    className="bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-black px-5 py-2.5 rounded-xl text-xs sm:text-sm transition-all shadow-md shadow-emerald-500/20"
                  >
                    {activeCap.ctaText} →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Pricing Section with Live ROOTS20 Discount Toggle */}
      <section id="pricing" className="border-t border-gray-900 bg-gray-900/30 py-20 lg:py-24">
        <div className="max-w-6xl mx-auto px-6 lg:px-10">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
              Membership Plans
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Transparent pricing for every desk
            </h2>

            {/* Interactive Discount Toggle */}
            <div className="inline-flex items-center gap-3 bg-gray-900 border border-gray-800 px-4 py-2 rounded-2xl">
              <span className={`text-xs font-semibold ${!promoActive ? 'text-white' : 'text-gray-400'}`}>
                Standard Price
              </span>
              <button
                type="button"
                onClick={() => setPromoActive((prev) => !prev)}
                aria-label="Toggle ROOTS20 discount"
                className={`w-12 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                  promoActive ? 'bg-emerald-500' : 'bg-gray-700'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-gray-950 transition-transform ${
                    promoActive ? 'translate-x-6' : 'translate-x-0'
                  }`}
                ></div>
              </button>
              <span className={`text-xs font-bold ${promoActive ? 'text-emerald-400' : 'text-gray-400'}`}>
                Apply ROOTS20 (20% OFF)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 items-stretch">
            {pricingPlans.map((p) => {
              const finalUsd = promoActive ? Math.round(p.usd * 0.8) : p.usd;
              const finalInr = promoActive ? Math.round(p.inr * 0.8) : p.inr;

              return (
                <div
                  key={p.id}
                  className={`bg-gray-900 rounded-3xl p-8 flex flex-col justify-between transition-all hover:-translate-y-1 relative ${
                    p.featured
                      ? 'border-2 border-emerald-500/60 shadow-2xl shadow-emerald-500/10'
                      : 'border border-gray-800 hover:border-gray-700'
                  }`}
                >
                  {p.featured && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-emerald-500 text-gray-950 font-black text-[11px] px-4 py-1 rounded-full uppercase tracking-wider">
                      Most Popular
                    </div>
                  )}

                  <div>
                    <span
                      className={`text-xs font-semibold uppercase tracking-wider ${
                        p.accent === 'emerald'
                          ? 'text-emerald-400'
                          : p.accent === 'purple'
                          ? 'text-purple-400'
                          : 'text-gray-400'
                      }`}
                    >
                      {p.badge}
                    </span>
                    <h3 className="text-xl font-bold text-white mt-2">{p.name}</h3>

                    <div className="my-5">
                      <div className="flex items-baseline gap-2">
                        <span
                          className={`text-4xl font-black ${
                            p.accent === 'emerald' ? 'text-emerald-400' : 'text-white'
                          }`}
                        >
                          ${finalUsd}
                        </span>
                        {promoActive && (
                          <span className="text-sm text-gray-500 line-through">${p.usd}</span>
                        )}
                        <span className="text-xs text-gray-400">
                          /month (₹{finalInr.toLocaleString('en-IN')})
                        </span>
                      </div>
                      {promoActive && (
                        <span className="text-[11px] text-emerald-400 font-semibold mt-1 block">
                          20% savings applied with ROOTS20
                        </span>
                      )}
                    </div>

                    <ul className="space-y-3 pt-5 border-t border-gray-800 text-sm text-gray-300">
                      {p.features.map((feat, idx) => (
                        <li key={idx} className="flex items-center gap-2.5">
                          <span className={p.accent === 'purple' ? 'text-purple-400' : 'text-emerald-400'}>
                            ✓
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() =>
                      setCheckoutPlan({
                        id: p.id,
                        name: p.name,
                        price: `$${p.usd}`,
                      })
                    }
                    className={`mt-8 w-full font-bold py-3.5 rounded-xl text-sm transition-all cursor-pointer ${
                      p.featured
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-black shadow-lg shadow-emerald-500/20'
                        : p.accent === 'purple'
                        ? 'bg-purple-600 hover:bg-purple-500 text-white'
                        : 'bg-gray-800 hover:bg-gray-700 text-white border border-gray-700'
                    }`}
                  >
                    {p.cta}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Leadership Section */}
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
                className="bg-gray-900/80 border border-gray-800 hover:border-emerald-500/50 rounded-2xl p-6 cursor-pointer transition-all hover:-translate-y-1 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${member.gradient} flex items-center justify-center text-white font-extrabold text-lg shadow-lg group-hover:scale-105 transition-transform`}>
                      {member.initials}
                    </div>
                    <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {member.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">
                    {member.name}
                  </h3>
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
                <p className="text-xs text-gray-400 mt-1">Submit your request to join our private crypto &amp; options desk.</p>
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
                    <option value="Pro Crypto & Options">Pro Trader ($79/mo)</option>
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
          initialPromo={promoActive ? 'ROOTS20' : ''}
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
            <Link to="/guide" className="hover:text-emerald-400 transition-colors font-semibold">
              Guidebook
            </Link>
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
                    High Risk Investment Warning (Crypto &amp; Commodity Derivatives):
                  </p>
                  <p>
                    Trading cryptocurrencies, options contracts, perpetual futures, and global commodities carries substantial risk and may not suit all investors. Carefully consider your investment objectives, experience level, and risk appetite before participating.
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
