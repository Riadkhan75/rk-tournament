/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Trophy, 
  Zap, 
  Calendar,
  User, 
  Plus, 
  Check, 
  X, 
  LogOut, 
  LayoutDashboard, 
  MapPin, 
  Clock, 
  Coins, 
  Target,
  ChevronRight,
  ShieldCheck,
  Smartphone,
  CreditCard,
  History,
  Users,
  Medal,
  Star,
  Award,
  MessageSquare,
  Bell,
  Share2,
  Settings,
  Image as ImageIcon,
  ArrowUpRight,
  Send,
  ExternalLink,
  Trash2,
  Edit2,
  Save,
  ChevronLeft,
  Search,
  Filter,
  MoreVertical,
  RefreshCw,
  Copy,
  CheckCircle2,
  AlertCircle,
  Info,
  Wallet,
  Download,
  Flag,
  BarChart3,
  Layout
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface UserData {
  userId: string;
  gameName: string;
  password?: string;
  balance: number;
  winnings: number;
  role: 'user' | 'admin';
  achievements?: string[];
  referralCode: string;
  referredBy?: string;
  avatarUrl?: string;
  xp: number;
  level: number;
  lastCheckIn?: number;
  totalMatches: number;
  totalWins: number;
  totalKills: number;
  referralCount: number;
  lastSpinDate?: string; // YYYY-MM-DD
  isBanned?: boolean;
  banReason?: string;
}

interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  receiverId: string; // 'admin' or userId
  text: string;
  timestamp: number;
  isRead: boolean;
}

interface Banner {
  id: string;
  imageUrl: string;
  title?: string;
  link?: string;
}

interface WithdrawRequest {
  id: string;
  userId: string;
  amount: number;
  number: string;
  method: 'bKash' | 'Nagad';
  status: 'pending' | 'approved' | 'rejected';
  timestamp: number;
}

interface MatchResult {
  id: string;
  matchId: string;
  matchName: string;
  winners: { 
    rank: number; 
    gameName: string; 
    kills: number; 
    prize: number;
  }[];
  timestamp: number;
}

interface Notification {
  id: string;
  userId: string | 'all';
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning';
  timestamp: number;
  isRead: boolean;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  requirement: string;
}

interface Match {
  id: string;
  name: string;
  map: string;
  time: string;
  startTime: number;
  entryFee: number;
  totalPrize: number;
  perKill: number;
  totalSlots: number;
  joinedPlayers: { userId: string; joinedAt: number }[]; 
  imageUrl?: string;
  roomId?: string;
  roomPassword?: string;
  isRoomPublished?: boolean;
}

interface PaymentRequest {
  id: string;
  userId: string;
  amount: number;
  senderNumber: string;
  trxId: string;
  method: 'bKash' | 'Nagad';
  status: 'pending' | 'approved' | 'rejected';
  timestamp: number;
}

interface SpinPrize {
  type: 'balance' | 'xp';
  amount: number;
  color: string;
}

interface AppConfig {
  bkash: string;
  nagad: string;
  referralBonus: number;
  matchRules: string;
  dailyRewardAmount: number;
  dailyRewardXP: number;
  isDiscussionEnabled: boolean;
  spinPrizes: SpinPrize[];
  isMaintenanceMode: boolean;
  maintenanceMessage: string;
}

interface PromoCode {
  id: string;
  code: string;
  reward: number;
  usedBy: string[];
}

interface MatchComment {
  id: string;
  matchId: string;
  userId: string;
  gameName: string;
  text: string;
  timestamp: number;
}

interface UserReport {
  id: string;
  userId: string;
  gameName: string;
  type: 'bug' | 'player' | 'other';
  description: string;
  reportedPlayerId?: string;
  status: 'pending' | 'resolved';
  timestamp: number;
}

interface MatchTemplate {
  id: string;
  name: string;
  map: string;
  entryFee: number;
  totalPrize: number;
  perKill: number;
  totalSlots: number;
  imageUrl?: string;
}

interface TransactionLog {
  id: string;
  userId: string;
  type: 'payment' | 'withdraw';
  amount: number;
  method: string;
  status: 'approved' | 'rejected';
  timestamp: number;
  details: string;
}

// --- Constants ---
const ADMIN_CREDENTIALS = {
  username: 'Riadkhan75',
  password: '205090'
};

const DEFAULT_APP_CONFIG: AppConfig = {
  bkash: '01950-849094',
  nagad: '01939296244',
  referralBonus: 10,
  matchRules: "1. No hacking allowed.\n2. Team up is strictly prohibited.\n3. Room ID & Password will be shared 15 mins before match.\n4. Decisions of admins are final.",
  dailyRewardAmount: 1,
  dailyRewardXP: 20,
  isDiscussionEnabled: true,
  spinPrizes: [
    { type: 'balance', amount: 5, color: '#f97316' },
    { type: 'xp', amount: 50, color: '#14b8a6' },
    { type: 'balance', amount: 2, color: '#f97316' },
    { type: 'xp', amount: 20, color: '#14b8a6' },
    { type: 'balance', amount: 10, color: '#f97316' },
    { type: 'xp', amount: 100, color: '#14b8a6' },
    { type: 'balance', amount: 1, color: '#f97316' },
    { type: 'xp', amount: 10, color: '#14b8a6' },
  ],
  isMaintenanceMode: false,
  maintenanceMessage: "App is under maintenance. Please check back later."
};

const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_match', title: 'First Blood', description: 'Join your first tournament match.', icon: 'Zap', requirement: 'Join 1 match' },
  { id: 'high_roller', title: 'High Roller', description: 'Maintain a balance over ৳1000.', icon: 'Trophy', requirement: 'Balance > ৳1000' },
  { id: 'veteran', title: 'Veteran', description: 'Join 10 tournament matches.', icon: 'Medal', requirement: 'Join 10 matches' },
  { id: 'rich', title: 'Richie Rich', description: 'Add more than ৳5000 in total.', icon: 'Wallet', requirement: 'Total added > ৳5000' },
];

// --- UI Components ---
const Countdown = ({ targetTime, showLabel = true }: { targetTime: number; showLabel?: boolean }) => {
  const [timeLeft, setTimeLeft] = useState<{ h: number; m: number; s: number } | null>(null);

  useEffect(() => {
    if (!targetTime || isNaN(targetTime)) {
      setTimeLeft(null);
      return;
    }
    
    const calculateTime = () => {
      const now = Date.now();
      const diff = targetTime - now;

      if (diff <= 0) {
        setTimeLeft(null);
        return false;
      } else {
        const h = Math.floor(diff / (1000 * 60 * 60));
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft({ h, m, s });
        return true;
      }
    };

    calculateTime();
    const timer = setInterval(() => {
      if (!calculateTime()) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetTime]);

  if (!timeLeft) return (
    <div className="flex flex-col items-center justify-center bg-red-500/10 border border-red-500/20 px-4 py-2 rounded-2xl animate-pulse">
      <span className="text-red-500 font-black uppercase text-[10px] tracking-[0.2em]">Live Now</span>
      <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-1 shadow-[0_0_8px_rgba(239,68,68,0.8)]"></div>
    </div>
  );

  return (
    <div className="flex flex-col items-end gap-1">
      {showLabel && <span className="text-[8px] text-gray-500 uppercase font-black tracking-widest mr-1">Starts In</span>}
      <div className="flex gap-1.5 items-center font-mono font-black text-teal-500 bg-teal-500/5 border border-teal-500/20 px-3 py-2 rounded-2xl shadow-inner shadow-teal-500/5">
        <div className="flex flex-col items-center min-w-[24px]">
          <span className="text-base leading-none tracking-tighter">{timeLeft.h.toString().padStart(2, '0')}</span>
          <span className="text-[6px] uppercase tracking-tighter text-gray-500 mt-0.5">Hr</span>
        </div>
        <span className="text-xs text-teal-500/30 mb-2">:</span>
        <div className="flex flex-col items-center min-w-[24px]">
          <span className="text-base leading-none tracking-tighter">{timeLeft.m.toString().padStart(2, '0')}</span>
          <span className="text-[6px] uppercase tracking-tighter text-gray-500 mt-0.5">Min</span>
        </div>
        <span className="text-xs text-teal-500/30 mb-2">:</span>
        <div className="flex flex-col items-center min-w-[24px]">
          <span className="text-base leading-none tracking-tighter">{timeLeft.s.toString().padStart(2, '0')}</span>
          <span className="text-[6px] uppercase tracking-tighter text-gray-500 mt-0.5">Sec</span>
        </div>
      </div>
    </div>
  );
};

// --- Spin Wheel Component ---
const SpinWheel = ({ onSpin, lastSpinDate, prizes }: { onSpin: (prize: { type: 'balance' | 'xp', amount: number }) => void, lastSpinDate?: string, prizes: SpinPrize[] }) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<{ type: 'balance' | 'xp', amount: number } | null>(null);
  
  const today = new Date().toISOString().split('T')[0];
  const hasSpunToday = lastSpinDate === today;

  const spin = () => {
    if (isSpinning || hasSpunToday) return;
    
    setIsSpinning(true);
    const newRotation = rotation + 1800 + Math.random() * 360;
    setRotation(newRotation);
    
    setTimeout(() => {
      const normalizedRotation = newRotation % 360;
      const prizeIndex = Math.floor((360 - normalizedRotation) / (360 / prizes.length)) % prizes.length;
      const prize = prizes[prizeIndex];
      setResult(prize);
      setIsSpinning(false);
      onSpin(prize);
    }, 3000);
  };

  return (
    <div className="flex flex-col items-center gap-8 py-12">
      <div className="relative">
        {/* Pointer */}
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-20 w-8 h-8 bg-white rounded-full shadow-xl flex items-center justify-center">
          <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[15px] border-t-orange-500" />
        </div>
        
        {/* Wheel */}
        <motion.div 
          animate={{ rotate: rotation }}
          transition={{ duration: 3, ease: "easeOut" }}
          className="w-72 h-72 rounded-full border-8 border-white/10 relative overflow-hidden shadow-[0_0_50px_rgba(249,115,22,0.2)]"
          style={{ background: 'conic-gradient(' + prizes.map((p, i) => `${p.color} ${i * (360 / prizes.length)}deg ${(i + 1) * (360 / prizes.length)}deg`).join(', ') + ')' }}
        >
          {prizes.map((prize, i) => (
            <div 
              key={i}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full flex items-start justify-center pt-8"
              style={{ transform: `translate(-50%, -50%) rotate(${i * (360 / prizes.length) + (360 / prizes.length / 2)}deg)` }}
            >
              <div className="flex flex-col items-center gap-1 text-black font-black">
                <span className="text-lg leading-none">{prize.amount}</span>
                <span className="text-[8px] uppercase tracking-widest">{prize.type}</span>
              </div>
            </div>
          ))}
          <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-2xl z-10 flex items-center justify-center">
            <div className="w-8 h-8 bg-black rounded-full" />
          </div>
        </motion.div>
      </div>

      <div className="text-center space-y-4">
        {result ? (
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="space-y-2"
          >
            <h3 className="text-3xl font-black uppercase italic text-orange-500">Congratulations!</h3>
            <p className="text-gray-400 font-bold uppercase tracking-widest">You won {result.amount} {result.type === 'balance' ? '৳' : 'XP'}</p>
          </motion.div>
        ) : (
          <div className="space-y-2">
            <h3 className="text-2xl font-black uppercase italic">Spin & Win</h3>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Try your luck today!</p>
          </div>
        )}

        <button 
          onClick={spin}
          disabled={isSpinning || hasSpunToday}
          className={`px-12 py-4 rounded-2xl font-black uppercase tracking-widest transition-all ${isSpinning || hasSpunToday ? 'bg-white/5 text-gray-500 cursor-not-allowed' : 'bg-orange-500 text-black shadow-xl shadow-orange-500/20 hover:scale-105 active:scale-95'}`}
        >
          {isSpinning ? 'Spinning...' : hasSpunToday ? 'Come back tomorrow' : 'Spin Now'}
        </button>
      </div>
    </div>
  );
};

// --- App Component ---
export default function App() {
  // --- State ---
  const [users, setUsers] = useState<UserData[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [payments, setPayments] = useState<PaymentRequest[]>([]);
  const [withdrawRequests, setWithdrawRequests] = useState<WithdrawRequest[]>([]);
  const [matchResults, setMatchResults] = useState<MatchResult[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [appConfig, setAppConfig] = useState<AppConfig>(DEFAULT_APP_CONFIG);
  const [view, setView] = useState<'home' | 'wallet' | 'profile' | 'admin' | 'login' | 'signup' | 'adminLogin' | 'achievements' | 'results' | 'leaderboard' | 'support' | 'notifications' | 'spin' | 'report'>('home');
  const [adminSubView, setAdminSubView] = useState<'dashboard' | 'notifications' | 'banners' | 'support' | 'results' | 'withdraws' | 'spin' | 'settings' | 'promo' | 'balance' | 'wallets' | 'payments' | 'matches' | 'users' | 'reports' | 'templates' | 'logs' | 'analytics'>('dashboard');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userReports, setUserReports] = useState<UserReport[]>([]);
  const [matchTemplates, setMatchTemplates] = useState<MatchTemplate[]>([]);
  const [transactionLogs, setTransactionLogs] = useState<TransactionLog[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [adminViewingMatchId, setAdminViewingMatchId] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [matchComments, setMatchComments] = useState<MatchComment[]>([]);
  const [leaderboardTab, setLeaderboardTab] = useState<'winnings' | 'referrals'>('winnings');
  const [matchModalTab, setMatchModalTab] = useState<'details' | 'discussion'>('details');
  const [isLoading, setIsLoading] = useState(true);

  const [isInstallable, setIsInstallable] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    // Register Service Worker
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').then(registration => {
          console.log('SW registered: ', registration);
        }).catch(registrationError => {
          console.log('SW registration failed: ', registrationError);
        });
      });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    });

    window.addEventListener('appinstalled', () => {
      setIsInstallable(false);
      setDeferredPrompt(null);
    });

    const storedUsers = localStorage.getItem('ff_users');
    const storedMatches = localStorage.getItem('ff_matches');
    const storedPayments = localStorage.getItem('ff_payments');
    const storedWithdraws = localStorage.getItem('ff_withdraws');
    const storedResults = localStorage.getItem('ff_results');
    const storedNotifications = localStorage.getItem('ff_notifications');
    const storedSession = localStorage.getItem('ff_session');
    const storedAppConfig = localStorage.getItem('ff_app_config') || localStorage.getItem('ff_wallet');
    const storedBanners = localStorage.getItem('ff_banners');
    const storedPromoCodes = localStorage.getItem('ff_promo_codes');
    const storedComments = localStorage.getItem('ff_comments');
    const storedMessages = localStorage.getItem('ff_messages');
    const storedReports = localStorage.getItem('ff_reports');
    const storedTemplates = localStorage.getItem('ff_templates');
    const storedLogs = localStorage.getItem('ff_logs');

    let migratedUsers: UserData[] = [];
    if (storedUsers) {
      const parsedUsers = JSON.parse(storedUsers);
      migratedUsers = parsedUsers.map((u: any) => ({
        ...u,
        xp: u.xp || 0,
        level: u.level || 1,
        totalMatches: u.totalMatches || 0,
        totalWins: u.totalWins || 0,
        totalKills: u.totalKills || 0,
        referralCount: u.referralCount || 0
      }));
      setUsers(migratedUsers);
    }
    if (storedAppConfig) setAppConfig(JSON.parse(storedAppConfig));
    if (storedWithdraws) setWithdrawRequests(JSON.parse(storedWithdraws));
    if (storedResults) setMatchResults(JSON.parse(storedResults));
    if (storedNotifications) setNotifications(JSON.parse(storedNotifications));
    if (storedPromoCodes) setPromoCodes(JSON.parse(storedPromoCodes));
    if (storedComments) setMatchComments(JSON.parse(storedComments));
    if (storedMessages) setMessages(JSON.parse(storedMessages));
    if (storedReports) setUserReports(JSON.parse(storedReports));
    if (storedTemplates) setMatchTemplates(JSON.parse(storedTemplates));
    if (storedLogs) setTransactionLogs(JSON.parse(storedLogs));
    
    if (storedBanners) {
      setBanners(JSON.parse(storedBanners));
    } else {
      const defaultBanners: Banner[] = [
        { id: '1', imageUrl: 'https://picsum.photos/seed/tournament1/1200/400', title: 'Big Tournament Coming Soon!' },
        { id: '2', imageUrl: 'https://picsum.photos/seed/winner1/1200/400', title: 'Congrats to Last Week\'s Winners!' },
        { id: '3', imageUrl: 'https://picsum.photos/seed/offer1/1200/400', title: 'Get 10% Extra on Your First Deposit' }
      ];
      setBanners(defaultBanners);
      localStorage.setItem('ff_banners', JSON.stringify(defaultBanners));
    }

    if (storedMatches) {
      try {
        const parsedMatches = JSON.parse(storedMatches);
        // Data Migration: Ensure joinedPlayers is always an array of objects and startTime exists
        const migratedMatches = parsedMatches.map((m: any) => ({
          ...m,
          startTime: m.startTime || (Date.now() + 3600000), // Default to 1 hour from now if missing
          joinedPlayers: (m.joinedPlayers || []).map((p: any) => 
            typeof p === 'string' ? { userId: p, joinedAt: Date.now() } : p
          )
        }));
        setMatches(migratedMatches);
      } catch (e) {
        console.error("Failed to parse matches", e);
      }
    } else {
      // Initial sample matches
      const initialMatches: Match[] = [
        { id: '1', name: 'Elite Clash Squad', map: 'Bermuda', time: '20:00 PM', startTime: Date.now() + 3600000, entryFee: 50, totalPrize: 500, perKill: 10, totalSlots: 48, joinedPlayers: [], imageUrl: 'https://picsum.photos/seed/elite/800/400' },
        { id: '2', name: 'Sunday Battle Royal', map: 'Purgatory', time: '21:30 PM', startTime: Date.now() + 7200000, entryFee: 100, totalPrize: 1000, perKill: 20, totalSlots: 48, joinedPlayers: [], imageUrl: 'https://picsum.photos/seed/battle/800/400' }
      ];
      setMatches(initialMatches);
      localStorage.setItem('ff_matches', JSON.stringify(initialMatches));
    }
    if (storedPayments) setPayments(JSON.parse(storedPayments));
    if (storedSession) {
      const user = JSON.parse(storedSession);
      const latestUser = migratedUsers.find((u: any) => u.userId === user.userId);
      if (latestUser) {
        setCurrentUser(latestUser);
      } else {
        setCurrentUser({
          ...user,
          xp: user.xp || 0,
          level: user.level || 1,
          totalMatches: user.totalMatches || 0,
          totalWins: user.totalWins || 0,
          totalKills: user.totalKills || 0,
          referralCount: user.referralCount || 0
        });
      }
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    localStorage.setItem('ff_promo_codes', JSON.stringify(promoCodes));
  }, [promoCodes]);

  useEffect(() => {
    localStorage.setItem('ff_comments', JSON.stringify(matchComments));
  }, [matchComments]);

  useEffect(() => {
    localStorage.setItem('ff_banners', JSON.stringify(banners));
  }, [banners]);

  useEffect(() => {
    if (banners.length > 0) {
      const timer = setInterval(() => {
        setCurrentBannerIndex((prev) => (prev + 1) % banners.length);
      }, 5000);
      return () => clearInterval(timer);
    }
  }, [banners.length]);

  useEffect(() => {
    localStorage.setItem('ff_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('ff_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('ff_matches', JSON.stringify(matches));
  }, [matches]);

  useEffect(() => {
    localStorage.setItem('ff_payments', JSON.stringify(payments));
  }, [payments]);

  useEffect(() => {
    localStorage.setItem('ff_withdraws', JSON.stringify(withdrawRequests));
  }, [withdrawRequests]);

  useEffect(() => {
    localStorage.setItem('ff_results', JSON.stringify(matchResults));
  }, [matchResults]);

  useEffect(() => {
    localStorage.setItem('ff_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('ff_app_config', JSON.stringify(appConfig));
  }, [appConfig]);

  useEffect(() => {
    localStorage.setItem('ff_reports', JSON.stringify(userReports));
  }, [userReports]);

  useEffect(() => {
    localStorage.setItem('ff_templates', JSON.stringify(matchTemplates));
  }, [matchTemplates]);

  useEffect(() => {
    localStorage.setItem('ff_logs', JSON.stringify(transactionLogs));
  }, [transactionLogs]);

  useEffect(() => {
    if (currentUser && currentUser.role !== 'admin') {
      const unlocked = currentUser.achievements || [];
      const newUnlocked = [...unlocked];

      // First Blood
      const matchesJoined = matches.filter(m => m.joinedPlayers.some(p => p.userId === currentUser.userId)).length;
      if (matchesJoined >= 1 && !newUnlocked.includes('first_match')) {
        newUnlocked.push('first_match');
      }

      // High Roller
      if (currentUser.balance >= 1000 && !newUnlocked.includes('high_roller')) {
        newUnlocked.push('high_roller');
      }

      // Veteran
      if (matchesJoined >= 10 && !newUnlocked.includes('veteran')) {
        newUnlocked.push('veteran');
      }

      // Richie Rich
      const totalAdded = payments.filter(p => p.userId === currentUser.userId && p.status === 'approved').reduce((acc, p) => acc + p.amount, 0);
      if (totalAdded >= 5000 && !newUnlocked.includes('rich')) {
        newUnlocked.push('rich');
      }

      if (newUnlocked.length > unlocked.length) {
        const updatedUser = { ...currentUser, achievements: newUnlocked };
        setUsers(users.map(u => u.userId === currentUser.userId ? updatedUser : u));
        setCurrentUser(updatedUser);
        alert('🏆 New Achievement Unlocked!');
      }
    }
  }, [matches, payments, currentUser]);

  useEffect(() => {
    if (currentUser) localStorage.setItem('ff_session', JSON.stringify(currentUser));
    else localStorage.removeItem('ff_session');
  }, [currentUser]);

  // --- Auth Handlers ---
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Rk Tournament',
          text: 'Join the ultimate Free Fire tournament platform!',
          url: window.location.origin,
        });
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      navigator.clipboard.writeText(window.location.origin);
      alert('Link copied to clipboard!');
    }
  };

  const handleSpin = (prize: { type: 'balance' | 'xp', amount: number }) => {
    if (!currentUser) return;
    
    const today = new Date().toISOString().split('T')[0];
    if (currentUser.lastSpinDate === today) return;

    const updatedUser = {
      ...currentUser,
      balance: prize.type === 'balance' ? currentUser.balance + prize.amount : currentUser.balance,
      xp: prize.type === 'xp' ? currentUser.xp + prize.amount : currentUser.xp,
      lastSpinDate: today
    };

    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => u.userId === updatedUser.userId ? updatedUser : u));
    
    const newNotif: Notification = {
      id: Math.random().toString(36).substr(2, 9),
      userId: currentUser.userId,
      title: 'Daily Spin Reward!',
      message: `You won ${prize.amount} ${prize.type === 'balance' ? '৳' : 'XP'}!`,
      type: 'success',
      timestamp: Date.now(),
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleSendMessage = (text: string) => {
    if (!currentUser) return;
    
    const newMessage: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: currentUser.userId,
      senderName: currentUser.gameName,
      receiverId: 'admin',
      text,
      timestamp: Date.now(),
      isRead: false
    };
    
    setMessages(prev => [...prev, newMessage]);
  };

  const handleAdminReply = (userId: string, text: string) => {
    const newMessage: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: 'admin',
      senderName: 'Admin Support',
      receiverId: userId,
      text,
      timestamp: Date.now(),
      isRead: false
    };
    
    setMessages(prev => [...prev, newMessage]);
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstallable(false);
      setDeferredPrompt(null);
    }
  };

  const handleLogin = (userId: string, pass: string) => {
    const user = users.find(u => u.userId === userId && u.password === pass);
    if (user) {
      setCurrentUser(user);
      setView('home');
    } else {
      alert('Invalid credentials');
    }
  };

  const handleAdminLogin = (user: string, pass: string) => {
    if (user === ADMIN_CREDENTIALS.username && pass === ADMIN_CREDENTIALS.password) {
      const adminUser: UserData = { 
        userId: user, 
        gameName: 'Admin', 
        balance: 0, 
        winnings: 0, 
        role: 'admin', 
        referralCode: 'ADMIN',
        xp: 0,
        level: 1,
        totalMatches: 0,
        totalWins: 0,
        totalKills: 0,
        referralCount: 0
      };
      setCurrentUser(adminUser);
      setView('admin');
    } else {
      alert('Invalid Admin credentials');
    }
  };

  const handleWithdrawRequest = (amount: number, number: string, method: 'bKash' | 'Nagad') => {
    if (!currentUser) return;
    if (amount < 100) {
      alert('Minimum withdraw amount is ৳100');
      return;
    }
    if (currentUser.winnings < amount) {
      alert('Insufficient winnings balance!');
      return;
    }

    const newRequest: WithdrawRequest = {
      id: Date.now().toString(),
      userId: currentUser.userId,
      amount,
      number,
      method,
      status: 'pending',
      timestamp: Date.now()
    };

    setWithdrawRequests([...withdrawRequests, newRequest]);
    
    const updatedUser = { ...currentUser, winnings: currentUser.winnings - amount };
    setUsers(users.map(u => u.userId === currentUser.userId ? updatedUser : u));
    setCurrentUser(updatedUser);
    alert('Withdraw request submitted successfully!');
  };

  const handleAvatarSelect = (url: string) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, avatarUrl: url };
    setUsers(users.map(u => u.userId === currentUser.userId ? updatedUser : u));
    setCurrentUser(updatedUser);
    localStorage.setItem('ff_session', JSON.stringify(updatedUser));
  };

  const handleSignup = (userId: string, gameName: string, pass: string, avatarUrl?: string, refCode?: string) => {
    if (users.some(u => u.userId === userId)) {
      alert('User ID already exists');
      return;
    }
    const referralCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const newUser: UserData = { 
      userId, 
      gameName, 
      password: pass, 
      avatarUrl: avatarUrl || '',
      balance: 0, 
      winnings: 0, 
      role: 'user',
      referralCode,
      xp: 0,
      level: 1,
      totalMatches: 0,
      totalWins: 0,
      totalKills: 0,
      referralCount: 0
    };

    let updatedUsers = [...users, newUser];
    if (refCode) {
      const referrer = users.find(u => u.referralCode === refCode);
      if (referrer) {
        updatedUsers = updatedUsers.map(u => 
          u.userId === referrer.userId ? { ...u, balance: u.balance + appConfig.referralBonus, referralCount: (u.referralCount || 0) + 1 } : u
        );
        // Add notification for referrer
        const newNotif: Notification = {
          id: Date.now().toString(),
          userId: referrer.userId,
          title: 'Referral Bonus!',
          message: `You earned ৳${appConfig.referralBonus} for referring ${gameName}!`,
          type: 'success',
          timestamp: Date.now(),
          isRead: false
        };
        setNotifications(prev => [...prev, newNotif]);
      }
    }

    setUsers(updatedUsers);
    setCurrentUser(newUser);
    setView('home');
  };

  const logout = () => {
    setCurrentUser(null);
    setView('home');
  };

  // --- User Actions ---
  const handleJoinClick = (match: Match) => {
    if (!currentUser) {
      setView('login');
      return;
    }
    setSelectedMatch(match);
  };

  const confirmJoin = () => {
    if (!currentUser || !selectedMatch) return;
    
    // Allow admins to join for testing, but still check balance
    // if (currentUser.role === 'admin') { ... }

    if (selectedMatch.joinedPlayers.some(p => p.userId === currentUser.userId)) {
      alert('Already joined this match');
      setSelectedMatch(null);
      return;
    }

    if (selectedMatch.joinedPlayers.length >= selectedMatch.totalSlots) {
      alert('Match is full!');
      setSelectedMatch(null);
      return;
    }

    if (currentUser.balance < selectedMatch.entryFee) {
      alert('Insufficient balance. Please add money to your wallet.');
      setView('wallet');
      setSelectedMatch(null);
      return;
    }

    // Update match
    const updatedMatches = matches.map(m => 
      m.id === selectedMatch.id ? { ...m, joinedPlayers: [...m.joinedPlayers, { userId: currentUser.userId, joinedAt: Date.now() }] } : m
    );
    setMatches(updatedMatches);

    // Update user balance and XP and stats
    const xpGain = 50;
    const updatedUsers = users.map(u => {
      if (u.userId === currentUser.userId) {
        const newXp = (u.xp || 0) + xpGain;
        const newLevel = Math.floor(newXp / 100) + 1;
        return { 
          ...u, 
          balance: u.balance - selectedMatch.entryFee, 
          xp: newXp, 
          level: newLevel,
          totalMatches: (u.totalMatches || 0) + 1
        };
      }
      return u;
    });
    setUsers(updatedUsers);
    
    // Update current session user
    const newXp = (currentUser.xp || 0) + xpGain;
    const newLevel = Math.floor(newXp / 100) + 1;
    const updatedSessionUser = { 
      ...currentUser, 
      balance: currentUser.balance - selectedMatch.entryFee,
      xp: newXp,
      level: newLevel,
      totalMatches: (currentUser.totalMatches || 0) + 1
    };
    setCurrentUser(updatedSessionUser);
    localStorage.setItem('ff_session', JSON.stringify(updatedSessionUser));

    alert('Successfully joined the match!');
    setSelectedMatch(null);
  };

  const submitPayment = (amount: number, sender: string, trxId: string, method: 'bKash' | 'Nagad') => {
    if (!currentUser) return;
    const newRequest: PaymentRequest = {
      id: Math.random().toString(36).substr(2, 9),
      userId: currentUser.userId,
      amount,
      senderNumber: sender,
      trxId,
      method,
      status: 'pending',
      timestamp: Date.now()
    };
    setPayments([newRequest, ...payments]);
    alert('Payment request submitted. Waiting for admin approval.');
    setView('profile');
  };

  const handleDailyCheckIn = () => {
    if (!currentUser) return;
    
    const now = Date.now();
    const lastCheckIn = currentUser.lastCheckIn || 0;
    
    const lastDate = new Date(lastCheckIn).toDateString();
    const currentDate = new Date(now).toDateString();
    
    if (lastDate === currentDate) {
      alert('You have already checked in today!');
      return;
    }
    
    const updatedUser = {
      ...currentUser,
      balance: currentUser.balance + appConfig.dailyRewardAmount,
      xp: currentUser.xp + appConfig.dailyRewardXP,
      lastCheckIn: now
    };
    
    const newLevel = Math.floor(updatedUser.xp / 100) + 1;
    updatedUser.level = newLevel;
    
    setCurrentUser(updatedUser);
    setUsers(users.map(u => u.userId === updatedUser.userId ? updatedUser : u));
    localStorage.setItem('ff_session', JSON.stringify(updatedUser));
    
    const newNotif: Notification = {
      id: Date.now().toString(),
      userId: currentUser.userId,
      title: 'Daily Reward!',
      message: `You earned ৳${appConfig.dailyRewardAmount} and ${appConfig.dailyRewardXP} XP!`,
      type: 'success',
      timestamp: now,
      isRead: false
    };
    setNotifications(prev => [...prev, newNotif]);
    alert(`Daily check-in successful! You got ৳${appConfig.dailyRewardAmount} and ${appConfig.dailyRewardXP} XP.`);
  };

  const redeemPromoCode = (code: string) => {
    if (!currentUser) return;
    
    const promo = promoCodes.find(p => p.code.toUpperCase() === code.toUpperCase());
    if (!promo) {
      alert('Invalid promo code!');
      return;
    }
    
    if (promo.usedBy.includes(currentUser.userId)) {
      alert('You have already used this promo code!');
      return;
    }
    
    const updatedPromo = {
      ...promo,
      usedBy: [...promo.usedBy, currentUser.userId]
    };
    
    const updatedUser = {
      ...currentUser,
      balance: currentUser.balance + promo.reward
    };
    
    setPromoCodes(promoCodes.map(p => p.id === promo.id ? updatedPromo : p));
    setCurrentUser(updatedUser);
    setUsers(users.map(u => u.userId === updatedUser.userId ? updatedUser : u));
    localStorage.setItem('ff_session', JSON.stringify(updatedUser));
    
    const newNotif: Notification = {
      id: Date.now().toString(),
      userId: currentUser.userId,
      title: 'Promo Code Redeemed!',
      message: `You earned ৳${promo.reward} from promo code ${promo.code}!`,
      type: 'success',
      timestamp: Date.now(),
      isRead: false
    };
    setNotifications(prev => [...prev, newNotif]);
    alert(`Promo code redeemed! You got ৳${promo.reward}.`);
  };

  const postComment = (matchId: string, text: string) => {
    if (!currentUser) return;
    if (!appConfig.isDiscussionEnabled) {
      alert('Discussions are currently disabled by admin.');
      return;
    }
    
    const newComment: MatchComment = {
      id: Date.now().toString(),
      matchId,
      userId: currentUser.userId,
      gameName: currentUser.gameName,
      text,
      timestamp: Date.now()
    };
    
    setMatchComments(prev => [...prev, newComment]);
  };

  const deleteComment = (commentId: string) => {
    if (currentUser?.role !== 'admin') return;
    setMatchComments(prev => prev.filter(c => c.id !== commentId));
  };

  const addPromoCode = (code: string, reward: number) => {
    if (currentUser?.role !== 'admin') return;
    const newPromo: PromoCode = {
      id: Date.now().toString(),
      code: code.toUpperCase(),
      reward,
      usedBy: []
    };
    setPromoCodes(prev => [...prev, newPromo]);
  };

  const deletePromoCode = (id: string) => {
    if (currentUser?.role !== 'admin') return;
    setPromoCodes(prev => prev.filter(p => p.id !== id));
  };

  // --- Admin Actions ---
  const approvePayment = (paymentId: string) => {
    const payment = payments.find(p => p.id === paymentId);
    if (!payment || payment.status !== 'pending') return;

    // Update payment status
    setPayments(payments.map(p => p.id === paymentId ? { ...p, status: 'approved' } : p));

    // Update user balance
    setUsers(users.map(u => u.userId === payment.userId ? { ...u, balance: u.balance + payment.amount } : u));
    
    // If current user is the one being approved (unlikely in admin view but for consistency)
    if (currentUser?.userId === payment.userId) {
      setCurrentUser({ ...currentUser, balance: currentUser.balance + payment.amount });
    }
  };

  const rejectPayment = (paymentId: string) => {
    setPayments(payments.map(p => p.id === paymentId ? { ...p, status: 'rejected' } : p));
  };

  const addMatch = (newMatch: Omit<Match, 'id' | 'joinedPlayers'>) => {
    const match: Match = {
      ...newMatch,
      id: Math.random().toString(36).substr(2, 9),
      joinedPlayers: []
    };
    setMatches([...matches, match]);
  };

  const updateMatchRoomInfo = (matchId: string, roomId: string, roomPassword: string, isRoomPublished: boolean) => {
    const match = matches.find(m => m.id === matchId);
    if (!match) return;

    setMatches(matches.map(m => 
      m.id === matchId ? { ...m, roomId, roomPassword, isRoomPublished } : m
    ));

    if (isRoomPublished) {
      const newNotifs = match.joinedPlayers.map(p => ({
        id: Date.now().toString() + Math.random(),
        userId: p.userId,
        title: 'Room Details Published!',
        message: `Room ID/Password for match "${match.name}" is now available. Go to the match details to see it!`,
        type: 'info' as const,
        timestamp: Date.now(),
        isRead: false
      }));
      setNotifications(prev => [...prev, ...newNotifs]);
      alert('Room info published and notifications sent to players!');
    } else {
      alert('Room info saved but hidden from players.');
    }
  };

  const broadcastNotification = (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error') => {
    const newNotifs = users.filter(u => u.role !== 'admin').map(u => ({
      id: Date.now().toString() + Math.random(),
      userId: u.userId,
      title,
      message,
      type,
      timestamp: Date.now(),
      isRead: false
    }));
    setNotifications(prev => [...prev, ...newNotifs]);
    alert(`Notification broadcasted to ${newNotifs.length} users.`);
  };

  const deleteMatch = (id: string) => {
    setMatches(matches.filter(m => m.id !== id));
  };

  const removePlayerFromMatch = (matchId: string, userId: string) => {
    setMatches(matches.map(m => 
      m.id === matchId ? { ...m, joinedPlayers: m.joinedPlayers.filter(p => p.userId !== userId) } : m
    ));
    alert(`Player ${userId} removed from match.`);
  };

  const addBalanceToUser = (userId: string, amount: number) => {
    setUsers(users.map(u => u.userId === userId ? { ...u, balance: u.balance + amount } : u));
    if (currentUser?.userId === userId) {
      setCurrentUser({ ...currentUser, balance: currentUser.balance + amount });
    }
    alert(`Added ৳${amount} to user ${userId}`);
  };

  const updateUser = (updatedUser: UserData) => {
    setUsers(users.map(u => u.userId === updatedUser.userId ? updatedUser : u));
    if (currentUser?.userId === updatedUser.userId) {
      setCurrentUser(updatedUser);
    }
    setEditingUser(null);
    alert('User profile updated!');
  };

  const resetAllData = () => {
    if (window.confirm('Are you sure you want to reset all data? This will clear all users, matches, and payments.')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  // --- UI Components ---
  const Navbar = () => (
    <nav className="fixed bottom-0 left-0 right-0 bg-black/80 backdrop-blur-lg border-t border-white/10 px-4 py-3 z-50 md:top-0 md:bottom-auto md:border-t-0 md:border-b">
      <div className="max-w-2xl mx-auto flex items-center justify-between gap-4 md:gap-8 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2 cursor-pointer shrink-0" onClick={() => setView('home')}>
          <Trophy className="text-orange-500 w-6 h-6" />
          <span className="font-bold text-lg tracking-tighter hidden sm:inline">FF TOURNAMENT</span>
        </div>
        <div className="flex items-center gap-6 md:gap-8 shrink-0 pb-1">
          <button onClick={() => setView('home')} className={`flex flex-col items-center gap-1 shrink-0 transition-colors ${view === 'home' ? 'text-orange-500' : 'text-gray-400'}`}>
            <LayoutDashboard size={20} />
            <span className="text-[10px] uppercase font-black tracking-widest">Matches</span>
          </button>
          <button onClick={() => setView('leaderboard')} className={`flex flex-col items-center gap-1 shrink-0 transition-colors ${view === 'leaderboard' ? 'text-orange-500' : 'text-gray-400'}`}>
            <Trophy size={20} />
            <span className="text-[10px] uppercase font-black tracking-widest">Leaderboard</span>
          </button>
          <button onClick={() => setView('wallet')} className={`flex flex-col items-center gap-1 shrink-0 transition-colors ${view === 'wallet' ? 'text-orange-500' : 'text-gray-400'}`}>
            <Wallet size={20} />
            <span className="text-[10px] uppercase font-black tracking-widest">Wallet</span>
          </button>
          <button onClick={() => setView('support')} className={`flex flex-col items-center gap-1 shrink-0 transition-colors ${view === 'support' || view === 'report' ? 'text-orange-500' : 'text-gray-400'}`}>
            <MessageSquare size={20} />
            <span className="text-[10px] uppercase font-black tracking-widest">Support</span>
          </button>
          <button onClick={() => setView('notifications')} className={`relative flex flex-col items-center gap-1 shrink-0 transition-colors ${view === 'notifications' ? 'text-orange-500' : 'text-gray-400'}`}>
            <Bell size={20} />
            {notifications.filter(n => !n.isRead && (n.userId === 'all' || n.userId === currentUser?.userId)).length > 0 && (
              <span className="absolute -top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-black"></span>
            )}
            <span className="text-[10px] uppercase font-black tracking-widest">Alerts</span>
          </button>
          <button onClick={() => setView('profile')} className={`flex flex-col items-center gap-1 shrink-0 transition-colors ${view === 'profile' ? 'text-orange-500' : 'text-gray-400'}`}>
            <User size={20} />
            <span className="text-[10px] uppercase font-black tracking-widest">Profile</span>
          </button>
          <button onClick={handleShare} className="flex flex-col items-center gap-1 shrink-0 text-gray-400 hover:text-orange-500 transition-colors">
            <Share2 size={20} />
            <span className="text-[10px] uppercase font-black tracking-widest">Share</span>
          </button>
        </div>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-orange-500 selection:text-black">
      <AnimatePresence>
        {isLoading && (
          <motion.div 
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-[#050505] flex flex-col items-center justify-center gap-6"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="relative"
            >
              <div className="w-24 h-24 bg-orange-500 rounded-[2rem] flex items-center justify-center shadow-[0_0_50px_rgba(249,115,22,0.3)] rotate-12">
                <Trophy size={48} className="text-black -rotate-12" />
              </div>
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute -inset-4 border-2 border-dashed border-orange-500/30 rounded-full"
              />
            </motion.div>
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-black tracking-tighter uppercase italic">RK Tournament</h1>
              <div className="flex items-center justify-center gap-1">
                <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background Effect */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-teal-500/10 blur-[120px] rounded-full" />
      </div>

      <Navbar />

      <AnimatePresence>
        {isInstallable && (
          <motion.div 
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            className="fixed top-4 left-4 right-4 z-[110] bg-orange-500 text-black p-4 rounded-2xl shadow-2xl flex items-center justify-between gap-4 border border-white/20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-black/20 rounded-xl flex items-center justify-center">
                <Smartphone size={20} />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-tighter leading-none">Install RK App</p>
                <p className="text-[10px] font-medium opacity-80">Get the best experience on mobile</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={handleInstallClick}
                className="px-4 py-2 bg-black text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-black/80 transition-all"
              >
                Install
              </button>
              <button 
                onClick={() => setIsInstallable(false)}
                className="p-2 hover:bg-black/10 rounded-lg transition-all"
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Maintenance Mode Overlay */}
      {appConfig.isMaintenanceMode && currentUser?.role !== 'admin' && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[200] bg-[#050505] flex flex-col items-center justify-center p-8 text-center"
        >
          <div className="w-24 h-24 bg-orange-500/10 rounded-full flex items-center justify-center mb-6">
            <Settings size={48} className="text-orange-500 animate-spin-slow" />
          </div>
          <h2 className="text-3xl font-black uppercase italic tracking-tighter mb-4">Under Maintenance</h2>
          <p className="text-gray-400 font-medium max-w-md leading-relaxed">
            {appConfig.maintenanceMessage}
          </p>
          <div className="mt-12 flex flex-col items-center gap-4">
            <div className="flex gap-2">
              <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
            <p className="text-[10px] uppercase font-black tracking-[0.3em] text-gray-600">RK Tournament Team</p>
          </div>
        </motion.div>
      )}

      {/* Banned User Overlay */}
      {currentUser?.isBanned && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[200] bg-[#050505] flex flex-col items-center justify-center p-8 text-center"
        >
          <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mb-6">
            <ShieldCheck size={48} className="text-red-500" />
          </div>
          <h2 className="text-3xl font-black uppercase italic tracking-tighter mb-4 text-red-500">Account Banned</h2>
          <p className="text-gray-400 font-medium max-w-md leading-relaxed">
            Your account has been suspended for violating our terms of service.
          </p>
          {currentUser.banReason && (
            <div className="mt-6 p-4 bg-red-500/5 border border-red-500/10 rounded-2xl w-full max-w-md">
              <p className="text-[10px] uppercase font-black tracking-widest text-red-500/50 mb-1">Reason</p>
              <p className="text-sm font-bold text-gray-300">{currentUser.banReason}</p>
            </div>
          )}
          <button 
            onClick={logout}
            className="mt-12 px-8 py-3 bg-white/5 border border-white/10 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-white/10 transition-all"
          >
            Logout
          </button>
        </motion.div>
      )}

      <main className="relative z-10 pt-8 pb-24 px-4 max-w-2xl mx-auto md:pt-24">
        {/* Pull to Refresh Indicator */}
        <div className="absolute top-0 left-0 right-0 flex justify-center py-4 opacity-20 pointer-events-none">
          <RefreshCw size={24} className="animate-spin text-orange-500" />
        </div>
        
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Banner Slider */}
              {banners.length > 0 && (
                <div className="relative w-full h-48 rounded-3xl overflow-hidden border border-white/10 shadow-2xl group">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentBannerIndex}
                      initial={{ opacity: 0, x: 100 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      transition={{ duration: 0.5 }}
                      className="absolute inset-0"
                    >
                      <img 
                        src={banners[currentBannerIndex].imageUrl} 
                        alt={banners[currentBannerIndex].title}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6">
                        {banners[currentBannerIndex].title && (
                          <h2 className="text-xl font-black tracking-tighter uppercase italic text-white drop-shadow-lg">
                            {banners[currentBannerIndex].title}
                          </h2>
                        )}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                  
                  {/* Dots */}
                  <div className="absolute bottom-4 right-6 flex gap-2 z-20">
                    {banners.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentBannerIndex(idx)}
                        className={`w-2 h-2 rounded-full transition-all duration-300 ${idx === currentBannerIndex ? 'bg-orange-500 w-6' : 'bg-white/30'}`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Daily Spin Card */}
              {currentUser && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-3xl p-6 relative overflow-hidden shadow-2xl shadow-orange-500/20 group cursor-pointer"
                  onClick={() => setView('spin')}
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-3xl rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
                  <div className="relative flex items-center justify-between">
                    <div className="space-y-1">
                      <h3 className="text-2xl font-black uppercase italic text-black leading-none">Daily Spin</h3>
                      <p className="text-black/70 text-xs font-bold uppercase tracking-widest">Win Balance & XP Every Day!</p>
                    </div>
                    <div className="w-14 h-14 bg-black/10 rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform">
                      <RefreshCw size={28} className="text-black" />
                    </div>
                  </div>
                  {currentUser.lastSpinDate === new Date().toISOString().split('T')[0] && (
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center">
                      <div className="bg-white/10 border border-white/20 px-4 py-2 rounded-full backdrop-blur-md">
                        <p className="text-[10px] font-black uppercase tracking-widest text-white">Come back tomorrow!</p>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              <header className="space-y-2 flex justify-between items-end">
                <div className="flex items-end gap-3">
                  <div className="space-y-1">
                    <h1 className="text-4xl font-black tracking-tighter uppercase italic">Rk Tournament</h1>
                    <p className="text-gray-400 text-sm font-medium">Join the battle and win big prizes.</p>
                  </div>
                  <button 
                    onClick={handleShare}
                    className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-orange-500"
                    title="Share App"
                  >
                    <Share2 size={18} />
                  </button>
                </div>
                {currentUser && currentUser.role !== 'admin' && (
                  <div className="flex flex-col items-end gap-3">
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setView('leaderboard')}
                        className="p-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-orange-500"
                        title="Leaderboard"
                      >
                        <Trophy size={18} />
                      </button>
                      <button 
                        onClick={() => setView('profile')}
                        className="p-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-teal-500"
                        title="Daily Check-in"
                      >
                        <Calendar size={18} />
                      </button>
                      <button 
                        onClick={handleShare}
                        className="p-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-orange-500"
                        title="Share App"
                      >
                        <Share2 size={18} />
                      </button>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
                        <Star className="text-orange-500 w-4 h-4 fill-orange-500" />
                        <span className="text-xs font-black tracking-widest uppercase">Level {currentUser.level}</span>
                      </div>
                      <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-orange-500 transition-all duration-500" 
                          style={{ width: `${(currentUser.xp % 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </header>

              <div className="grid gap-4">
                {matches.map(match => (
                  <div 
                    key={match.id}
                    className="group bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all duration-300 relative overflow-hidden"
                  >
                    <div className="absolute top-3 right-3 z-20">
                      <div className="bg-orange-500 text-black text-[10px] font-black px-2 py-1 rounded uppercase tracking-widest shadow-lg">
                        {match.totalSlots - match.joinedPlayers.length} Slots Left
                      </div>
                    </div>

                    {match.imageUrl && (
                      <div className="h-44 w-full overflow-hidden relative">
                        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] to-transparent z-10 opacity-60" />
                        <img 
                          src={match.imageUrl} 
                          alt={match.name} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                    
                    <div className="p-5 space-y-5">
                      <div className="flex justify-between items-center">
                        <div className="space-y-1">
                          <h3 className="text-2xl font-black uppercase italic tracking-tighter text-white leading-none">{match.name}</h3>
                          <div className="flex gap-4">
                            <div className="flex items-center gap-1.5 text-gray-400 text-[10px] font-black uppercase tracking-widest">
                              <MapPin size={12} className="text-teal-500" />
                              {match.map}
                            </div>
                            <div className="flex items-center gap-1.5 text-gray-400 text-[10px] font-black uppercase tracking-widest">
                              <Clock size={12} className="text-teal-500" />
                              {match.time}
                            </div>
                          </div>
                        </div>
                        <Countdown targetTime={match.startTime} />
                      </div>

                      <div className="grid grid-cols-3 gap-2 bg-black/40 rounded-xl p-3 border border-white/5">
                        <div className="text-center">
                          <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1">Entry</div>
                          <div className="text-orange-500 font-bold">৳{match.entryFee}</div>
                        </div>
                        <div className="text-center border-x border-white/10">
                          <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1">Prize</div>
                          <div className="text-teal-500 font-bold">৳{match.totalPrize}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1">Per Kill</div>
                          <div className="text-white font-bold">৳{match.perKill}</div>
                        </div>
                      </div>

                      {/* Room Info for Joined Players */}
                      {match.joinedPlayers.some(p => p.userId === (currentUser?.userId || '')) && match.isRoomPublished && (
                        <div className="bg-teal-500/10 border border-teal-500/20 rounded-xl p-4 space-y-2">
                          <div className="text-[10px] text-teal-500 font-black uppercase tracking-widest text-center">Room Information (Live)</div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-gray-400 font-bold uppercase">Room ID:</span>
                            <span className="text-sm font-mono font-black text-white">{match.roomId || 'TBA'}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-gray-400 font-bold uppercase">Password:</span>
                            <span className="text-sm font-mono font-black text-white">{match.roomPassword || 'TBA'}</span>
                          </div>
                        </div>
                      )}

                      {match.joinedPlayers.some(p => p.userId === (currentUser?.userId || '')) && !match.isRoomPublished && (
                        <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                          <div className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Room Info Coming Soon</div>
                          <p className="text-[9px] text-gray-400 mt-1 italic">Check back 10-15 minutes before match time.</p>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleJoinClick(match)}
                          disabled={match.joinedPlayers.some(p => p.userId === (currentUser?.userId || ''))}
                          className={`flex-1 py-3 rounded-xl font-black uppercase tracking-widest transition-all ${
                            match.joinedPlayers.some(p => p.userId === (currentUser?.userId || ''))
                              ? 'bg-white/10 text-gray-500 cursor-not-allowed'
                              : 'bg-orange-500 text-black hover:bg-orange-400 active:scale-95 shadow-lg shadow-orange-500/20'
                          }`}
                        >
                          {match.joinedPlayers.some(p => p.userId === (currentUser?.userId || '')) ? 'Already Joined' : 'Join Match'}
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleShare();
                          }}
                          className="px-4 py-3 bg-white/5 border border-white/10 text-orange-500 rounded-xl hover:bg-white/10 transition-all"
                          title="Share Match"
                        >
                          <Share2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Join Confirmation Modal */}
              <AnimatePresence>
                {selectedMatch && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
                  >
                    <motion.div 
                      initial={{ scale: 0.9, y: 20 }}
                      animate={{ scale: 1, y: 0 }}
                      exit={{ scale: 0.9, y: 20 }}
                      className="bg-[#111] border border-white/10 rounded-3xl p-6 w-full max-w-sm space-y-6 shadow-2xl"
                    >
                      <div className="text-center space-y-2">
                        <div className="w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Trophy className="text-orange-500" size={32} />
                        </div>
                        <h3 className="text-xl font-black uppercase italic tracking-tight">{selectedMatch.name}</h3>
                        <p className="text-gray-400 text-sm">Are you sure you want to join this match?</p>
                      </div>

                      <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
                        <button 
                          onClick={() => setMatchModalTab('details')}
                          className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${matchModalTab === 'details' ? 'bg-orange-500 text-black' : 'text-gray-500'}`}
                        >
                          Details
                        </button>
                        <button 
                          onClick={() => setMatchModalTab('discussion')}
                          className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${matchModalTab === 'discussion' ? 'bg-teal-500 text-black' : 'text-gray-500'}`}
                        >
                          Discussion
                        </button>
                      </div>

                      {matchModalTab === 'details' ? (
                        <>
                          <div className="bg-white/5 rounded-2xl p-4 space-y-3 border border-white/5">
                            <div className="space-y-2">
                              <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Match Rules</div>
                              <div className="text-[10px] text-gray-400 whitespace-pre-line leading-relaxed bg-black/40 p-3 rounded-xl border border-white/5">
                                {appConfig.matchRules}
                              </div>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Entry Fee</span>
                              <span className="font-bold text-orange-500">৳{selectedMatch.entryFee}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Your Balance</span>
                              <span className={`font-bold ${currentUser && currentUser.balance >= selectedMatch.entryFee ? 'text-teal-500' : 'text-red-500'}`}>
                                ৳{currentUser?.balance || 0}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col gap-3">
                            {currentUser && currentUser.balance >= selectedMatch.entryFee ? (
                              <button 
                                onClick={confirmJoin}
                                className="w-full py-4 bg-orange-500 text-black font-black uppercase tracking-widest rounded-xl hover:bg-orange-400 active:scale-95 transition-all"
                              >
                                Confirm & Join
                              </button>
                            ) : (
                              <div className="space-y-3">
                                <p className="text-red-500 text-[10px] font-black uppercase tracking-widest text-center">Insufficient Balance</p>
                                <button 
                                  onClick={() => {
                                    setView('wallet');
                                    setSelectedMatch(null);
                                  }}
                                  className="w-full py-4 bg-teal-500 text-black font-black uppercase tracking-widest rounded-xl hover:bg-teal-400 active:scale-95 transition-all"
                                >
                                  Add Money to Join
                                </button>
                              </div>
                            )}
                            <div className="flex gap-2">
                              <button 
                                onClick={() => setSelectedMatch(null)}
                                className="flex-1 py-4 bg-white/5 text-gray-400 font-black uppercase tracking-widest rounded-xl hover:bg-white/10 transition-all"
                              >
                                Cancel
                              </button>
                              <button 
                                onClick={handleShare}
                                className="px-6 py-4 bg-white/5 border border-white/10 text-orange-500 font-black uppercase tracking-widest rounded-xl hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                              >
                                <Share2 size={20} /> Share
                              </button>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="space-y-4">
                          <div className="max-h-[300px] overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-white/10">
                            {matchComments.filter(c => c.matchId === selectedMatch.id).length === 0 ? (
                              <p className="text-center py-8 text-gray-500 text-[10px] uppercase font-black tracking-widest italic">No comments yet.</p>
                            ) : (
                              matchComments.filter(c => c.matchId === selectedMatch.id).map(comment => (
                                <div key={comment.id} className="bg-white/5 rounded-xl p-3 border border-white/5 space-y-1">
                                  <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black text-orange-500 uppercase italic">{comment.gameName}</span>
                                    <span className="text-[8px] text-gray-500">{new Date(comment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                  </div>
                                  <p className="text-xs text-gray-300">{comment.text}</p>
                                  {currentUser?.role === 'admin' && (
                                    <button onClick={() => deleteComment(comment.id)} className="text-[8px] text-red-500 uppercase font-black hover:underline">Delete</button>
                                  )}
                                </div>
                              ))
                            )}
                          </div>
                          
                          {appConfig.isDiscussionEnabled ? (
                            <form onSubmit={(e) => {
                              e.preventDefault();
                              const formData = new FormData(e.currentTarget);
                              postComment(selectedMatch.id, formData.get('comment') as string);
                              e.currentTarget.reset();
                            }} className="flex gap-2">
                              <input 
                                name="comment" 
                                placeholder="Type a message..." 
                                required
                                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-teal-500 outline-none"
                              />
                              <button type="submit" className="p-3 bg-teal-500 text-black rounded-xl hover:bg-teal-400">
                                <Send size={18} />
                              </button>
                            </form>
                          ) : (
                            <p className="text-center text-[10px] text-gray-500 uppercase font-black tracking-widest italic">Discussion is disabled.</p>
                          )}
                          
                          <div className="flex gap-3">
                            <button 
                              onClick={() => setSelectedMatch(null)}
                              className="flex-1 py-4 bg-white/5 text-gray-400 font-black uppercase tracking-widest rounded-xl hover:bg-white/10 transition-all"
                            >
                              Close
                            </button>
                            <button 
                              onClick={handleShare}
                              className="px-6 py-4 bg-teal-500/10 border border-teal-500/20 text-teal-500 rounded-xl hover:bg-teal-500/20 transition-all"
                            >
                              <Share2 size={20} />
                            </button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {view === 'achievements' && (
            <motion.div 
              key="achievements"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <header className="flex justify-between items-end">
                <div className="flex items-end gap-3">
                  <div className="space-y-1">
                    <h1 className="text-3xl font-black tracking-tighter uppercase italic">Achievements</h1>
                    <p className="text-gray-400 text-sm font-medium">Your tournament milestones.</p>
                  </div>
                  <button 
                    onClick={handleShare}
                    className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-orange-500"
                    title="Share Achievements"
                  >
                    <Share2 size={18} />
                  </button>
                </div>
                <div className="flex items-end gap-3">
                  <div className="text-right">
                    <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Unlocked</div>
                    <div className="text-3xl font-black text-orange-500 tracking-tighter italic">{currentUser?.achievements?.length || 0} / {ACHIEVEMENTS.length}</div>
                  </div>
                  <button 
                    onClick={handleShare}
                    className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-orange-500"
                    title="Share Achievements"
                  >
                    <Share2 size={18} />
                  </button>
                </div>
              </header>

              <div className="grid grid-cols-1 gap-4">
                {ACHIEVEMENTS.map(achievement => {
                  const isUnlocked = currentUser?.achievements?.includes(achievement.id);
                  const Icon = achievement.icon === 'Zap' ? Zap : 
                               achievement.icon === 'Trophy' ? Trophy : 
                               achievement.icon === 'Medal' ? Medal : 
                               achievement.icon === 'Wallet' ? Wallet : Award;

                  return (
                    <div 
                      key={achievement.id}
                      className={`relative overflow-hidden bg-white/5 border rounded-3xl p-6 transition-all duration-500 ${isUnlocked ? 'border-orange-500/50' : 'border-white/10 opacity-50 grayscale'}`}
                    >
                      {isUnlocked && (
                        <div className="absolute top-0 right-0 p-4">
                          <div className="bg-orange-500 text-black text-[8px] font-black px-2 py-1 rounded uppercase tracking-widest">Unlocked</div>
                        </div>
                      )}
                      
                      <div className="flex gap-5 items-center">
                        <div className={`p-4 rounded-2xl ${isUnlocked ? 'bg-orange-500/20 text-orange-500' : 'bg-white/5 text-gray-600'}`}>
                          <Icon size={32} />
                        </div>
                        <div className="space-y-1">
                          <h3 className="text-xl font-black uppercase italic tracking-tight">{achievement.title}</h3>
                          <p className="text-xs text-gray-400 font-medium leading-relaxed">{achievement.description}</p>
                          <div className="pt-2">
                            <span className="text-[9px] font-black uppercase tracking-widest text-gray-500 bg-white/5 px-2 py-1 rounded-full border border-white/5">
                              Requirement: {achievement.requirement}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {view === 'wallet' && (
            <motion.div 
              key="wallet"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <header className="flex justify-between items-end">
                <div className="flex items-end gap-3">
                  <div className="space-y-1">
                    <h1 className="text-3xl font-black tracking-tighter uppercase italic">My Wallet</h1>
                    <p className="text-gray-400 text-sm font-medium">Manage your funds.</p>
                  </div>
                  <button 
                    onClick={handleShare}
                    className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-orange-500"
                    title="Share Wallet"
                  >
                    <Share2 size={18} />
                  </button>
                </div>
                <div className="text-right flex items-end gap-4">
                  <div>
                    <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Balance</div>
                    <div className="text-2xl font-black text-teal-500 tracking-tighter italic">৳{currentUser?.balance || 0}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Winnings</div>
                    <div className="text-2xl font-black text-orange-500 tracking-tighter italic">৳{currentUser?.winnings || 0}</div>
                  </div>
                  <button 
                    onClick={handleShare}
                    className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-orange-500"
                    title="Share Wallet"
                  >
                    <Share2 size={18} />
                  </button>
                </div>
              </header>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-bold uppercase italic flex items-center gap-2">
                      <CreditCard className="text-orange-500" />
                      Add Money
                    </h3>
                    
                    <div className="grid grid-cols-1 gap-3">
                      <div className="bg-black/40 p-4 rounded-2xl border border-white/5 flex justify-between items-center">
                        <div>
                          <div className="text-xs font-black text-gray-500 uppercase tracking-widest mb-1">bKash Personal</div>
                          <div className="text-lg font-mono font-bold text-orange-500">{appConfig.bkash}</div>
                        </div>
                        <button onClick={() => {
                          navigator.clipboard.writeText(appConfig.bkash);
                          alert('Number copied!');
                        }} className="p-2 bg-white/5 rounded-lg hover:bg-white/10">
                          <Smartphone size={18} />
                        </button>
                      </div>
                      <div className="bg-black/40 p-4 rounded-2xl border border-white/5 flex justify-between items-center">
                        <div>
                          <div className="text-xs font-black text-gray-500 uppercase tracking-widest mb-1">Nagad Personal</div>
                          <div className="text-lg font-mono font-bold text-teal-500">{appConfig.nagad}</div>
                        </div>
                        <button onClick={() => {
                          navigator.clipboard.writeText(appConfig.nagad);
                          alert('Number copied!');
                        }} className="p-2 bg-white/5 rounded-lg hover:bg-white/10">
                          <Smartphone size={18} />
                        </button>
                      </div>
                    </div>

                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        const form = e.target as any;
                        submitPayment(
                          Number(form.amount.value),
                          form.sender.value,
                          form.trxId.value,
                          form.method.value
                        );
                        form.reset();
                      }}
                      className="space-y-4 pt-4"
                    >
                      <div className="space-y-2">
                        <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">Payment Method</label>
                        <select name="method" className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 focus:border-orange-500 outline-none appearance-none">
                          <option value="bKash">bKash</option>
                          <option value="Nagad">Nagad</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">Amount (৳)</label>
                        <input name="amount" type="number" required placeholder="Min ৳10" className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 focus:border-orange-500 outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">Sender Number</label>
                        <input name="sender" type="text" required placeholder="01XXX-XXXXXX" className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 focus:border-orange-500 outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">Transaction ID (TrxID)</label>
                        <input name="trxId" type="text" required placeholder="8X7Y6Z..." className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 focus:border-orange-500 outline-none" />
                      </div>
                      <button type="submit" className="w-full py-4 bg-teal-500 text-black font-black uppercase tracking-widest rounded-xl hover:bg-teal-400 active:scale-95 transition-all">
                        Submit Request
                      </button>
                    </form>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-bold uppercase italic flex items-center gap-2">
                      <ArrowUpRight className="text-orange-500" />
                      Withdraw Winnings
                    </h3>
                    <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Withdraw your earned prize money to your personal wallet.</p>
                    
                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        const form = e.target as any;
                        handleWithdrawRequest(
                          Number(form.amount.value),
                          form.number.value,
                          form.method.value
                        );
                        form.reset();
                      }}
                      className="space-y-4"
                    >
                      <div className="space-y-2">
                        <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">Withdraw Method</label>
                        <select name="method" className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 focus:border-orange-500 outline-none appearance-none">
                          <option value="bKash">bKash</option>
                          <option value="Nagad">Nagad</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">Amount (৳)</label>
                        <input name="amount" type="number" required placeholder="Min ৳100" className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 focus:border-orange-500 outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">Your Number</label>
                        <input name="number" type="text" required placeholder="01XXX-XXXXXX" className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 focus:border-orange-500 outline-none" />
                      </div>
                      <button type="submit" className="w-full py-4 bg-orange-500 text-black font-black uppercase tracking-widest rounded-xl hover:bg-orange-400 active:scale-95 transition-all">
                        Request Withdraw
                      </button>
                    </form>

                    <div className="pt-6 space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest text-gray-500 flex items-center gap-2">
                        <History size={14} /> Withdraw History
                      </h4>
                      <div className="space-y-2">
                        {withdrawRequests.filter(w => w.userId === currentUser?.userId).length === 0 ? (
                          <p className="text-center py-4 text-gray-600 text-[10px] uppercase font-bold italic">No withdraw history.</p>
                        ) : (
                          withdrawRequests.filter(w => w.userId === currentUser?.userId).map(w => (
                            <div key={w.id} className="bg-black/40 border border-white/5 rounded-xl p-3 flex justify-between items-center">
                              <div>
                                <div className="text-xs font-bold uppercase italic">৳{w.amount} via {w.method}</div>
                                <div className="text-[9px] text-gray-500 font-mono">{w.number}</div>
                              </div>
                              <div className={`text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded ${
                                w.status === 'approved' ? 'bg-teal-500/20 text-teal-500' :
                                w.status === 'rejected' ? 'bg-red-500/20 text-red-500' :
                                'bg-orange-500/20 text-orange-500'
                              }`}>
                                {w.status}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'profile' && (
            <motion.div 
              key="profile"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-6"
            >
              {!currentUser ? (
                <div className="bg-white/5 border border-white/10 rounded-3xl p-8 text-center space-y-6">
                  <div className="w-20 h-20 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto">
                    <User size={40} className="text-orange-500" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-2xl font-black uppercase italic">Join the Arena</h2>
                    <p className="text-gray-400 text-sm">Login to track your progress and join matches.</p>
                  </div>
                  {isInstallable && (
                    <button 
                      onClick={handleInstallClick}
                      className="w-full py-4 bg-teal-500 text-black font-black uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20"
                    >
                      <Smartphone size={20} /> Install App
                    </button>
                  )}
                  <div className="flex flex-col gap-3">
                    <button onClick={() => setView('login')} className="w-full py-4 bg-orange-500 text-black font-black uppercase tracking-widest rounded-xl">Login</button>
                    <button onClick={() => setView('signup')} className="w-full py-4 bg-white/10 text-white font-black uppercase tracking-widest rounded-xl">Sign Up</button>
                    <button onClick={() => setView('adminLogin')} className="text-xs text-gray-500 hover:text-orange-500 transition-colors">Admin Login</button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <header className="bg-white/5 border border-white/10 rounded-3xl p-6 flex items-center gap-4 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 blur-3xl rounded-full -mr-16 -mt-16" />
                    <div className="relative group">
                      <div className="w-20 h-20 bg-teal-500/20 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-teal-500/30">
                        {currentUser.avatarUrl ? (
                          <img src={currentUser.avatarUrl} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <User size={40} className="text-teal-500" />
                        )}
                      </div>
                      <label 
                        className="absolute -bottom-2 -right-2 p-2 bg-orange-500 text-black rounded-lg shadow-xl transition-opacity cursor-pointer z-20"
                        title="Change Avatar"
                      >
                        <ImageIcon size={14} />
                        <input 
                          type="file" 
                          className="hidden" 
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                handleAvatarSelect(reader.result as string);
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                      <h2 className="text-2xl font-black uppercase italic tracking-tight leading-none">{currentUser.gameName}</h2>
                      <button 
                        onClick={handleShare}
                        className="p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-orange-500"
                        title="Share Profile"
                      >
                        <Share2 size={14} />
                      </button>
                    </div>
                      <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mt-1">Player ID: {currentUser.userId}</p>
                      <div className="flex gap-2 mt-3">
                        {currentUser.role === 'admin' && (
                          <button onClick={() => setView('admin')} className="px-3 py-1 bg-teal-500 text-black text-[9px] font-black uppercase tracking-widest rounded-full">Admin Panel</button>
                        )}
                        <button onClick={() => setView('achievements')} className="px-3 py-1 bg-white/10 text-white text-[9px] font-black uppercase tracking-widest rounded-full">Achievements</button>
                        <button onClick={handleShare} className="px-3 py-1 bg-orange-500 text-black text-[9px] font-black uppercase tracking-widest rounded-full flex items-center gap-1">
                          <Share2 size={10} /> Share
                        </button>
                      </div>
                    </div>
                    <button onClick={logout} className="p-3 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500/20 transition-colors">
                      <LogOut size={20} />
                    </button>
                  </header>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
                      <div className="text-[9px] text-gray-500 uppercase font-black tracking-widest mb-1">Balance</div>
                      <div className="text-xl font-black text-orange-500 italic">৳{currentUser.balance}</div>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
                      <div className="text-[9px] text-gray-500 uppercase font-black tracking-widest mb-1">Winnings</div>
                      <div className="text-xl font-black text-teal-500 italic">৳{currentUser.winnings}</div>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
                      <div className="text-[9px] text-gray-500 uppercase font-black tracking-widest mb-1">Matches</div>
                      <div className="text-xl font-black text-white italic">
                        {currentUser.totalMatches || 0}
                      </div>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
                      <div className="text-[9px] text-gray-500 uppercase font-black tracking-widest mb-1">Wins / Kills</div>
                      <div className="text-xl font-black text-white italic">
                        {currentUser.totalWins || 0} / {currentUser.totalKills || 0}
                      </div>
                    </div>
                  </div>

                  {/* Daily Check-in */}
                  <div className="bg-teal-500/10 border border-teal-500/20 rounded-3xl p-6 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h3 className="text-sm font-black uppercase tracking-widest text-teal-500 flex items-center gap-2">
                        <Calendar size={16} /> Daily Check-in
                      </h3>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Claim ৳{appConfig.dailyRewardAmount} & {appConfig.dailyRewardXP} XP every day!</p>
                    </div>
                    <button 
                      onClick={handleDailyCheckIn}
                      className="px-6 py-3 bg-teal-500 text-black font-black uppercase tracking-widest rounded-xl hover:bg-teal-400 active:scale-95 transition-all shadow-lg shadow-teal-500/20"
                    >
                      Claim
                    </button>
                  </div>

                  {/* Promo Code */}
                  <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-4">
                    <h3 className="text-sm font-black uppercase tracking-widest text-orange-500 flex items-center gap-2">
                      <Zap size={16} /> Redeem Promo Code
                    </h3>
                    <form onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      redeemPromoCode(formData.get('promo') as string);
                      e.currentTarget.reset();
                    }} className="flex gap-2">
                      <input 
                        name="promo" 
                        placeholder="ENTER CODE" 
                        className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none uppercase font-black tracking-widest"
                      />
                      <button type="submit" className="px-6 py-3 bg-orange-500 text-black font-black uppercase tracking-widest rounded-xl hover:bg-orange-400 active:scale-95 transition-all">
                        Apply
                      </button>
                    </form>
                  </div>

                  {/* Referral System */}
                  <div className="bg-orange-500/10 border border-orange-500/20 rounded-3xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h3 className="text-sm font-black uppercase tracking-widest text-orange-500 flex items-center gap-2">
                          <Share2 size={16} /> Referral Program
                        </h3>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Invite friends & earn ৳50 bonus!</p>
                      </div>
                      <div className="bg-orange-500 text-black px-3 py-1 rounded-lg font-black text-xs italic">
                        {currentUser.referralCode}
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(currentUser.referralCode);
                        alert('Referral code copied!');
                      }}
                      className="w-full py-3 bg-white/5 border border-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                    >
                      Copy My Referral Code
                    </button>
                  </div>

                  {/* Support Center */}
                  {/* Level & XP Card */}
                  <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 bg-orange-500 rounded-2xl flex items-center justify-center text-black shadow-lg shadow-orange-500/20 rotate-3">
                          <Star size={28} className="fill-black" />
                        </div>
                        <div>
                          <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-0.5">Current Level</div>
                          <div className="text-2xl font-black text-white italic tracking-tighter uppercase">Level {currentUser.level}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-0.5">Total XP</div>
                        <div className="text-xl font-black text-orange-500 italic tracking-tighter">{currentUser.xp} XP</div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-gray-400">
                        <span>Progress to Level {currentUser.level + 1}</span>
                        <span>{currentUser.xp % 100}%</span>
                      </div>
                      <div className="w-full h-3 bg-black/40 rounded-full overflow-hidden border border-white/5 p-0.5">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${currentUser.xp % 100}%` }}
                          className="h-full bg-gradient-to-r from-orange-600 to-orange-400 rounded-full shadow-[0_0_10px_rgba(249,115,22,0.5)]"
                        />
                      </div>
                      <p className="text-[9px] text-gray-500 font-bold uppercase tracking-wider text-center italic">Play more matches to level up and unlock rewards!</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <a 
                      href="https://wa.me/yournumber" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="bg-[#25D366]/10 border border-[#25D366]/20 rounded-2xl p-4 flex items-center gap-3 hover:bg-[#25D366]/20 transition-all"
                    >
                      <MessageSquare className="text-[#25D366]" size={20} />
                      <div className="text-left">
                        <div className="text-[10px] font-black uppercase tracking-widest text-[#25D366]">WhatsApp</div>
                        <div className="text-[9px] text-gray-400 font-bold">Direct Support</div>
                      </div>
                    </a>
                    <a 
                      href="https://t.me/yourusername" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="bg-[#0088cc]/10 border border-[#0088cc]/20 rounded-2xl p-4 flex items-center gap-3 hover:bg-[#0088cc]/20 transition-all"
                    >
                      <ExternalLink className="text-[#0088cc]" size={20} />
                      <div className="text-left">
                        <div className="text-[10px] font-black uppercase tracking-widest text-[#0088cc]">Telegram</div>
                        <div className="text-[9px] text-gray-400 font-bold">Join Channel</div>
                      </div>
                    </a>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold uppercase italic flex items-center gap-2">
                        <Trophy className="text-orange-500" />
                        Joined Matches
                      </h3>
                      <button onClick={() => setView('results')} className="text-[10px] font-black uppercase tracking-widest text-teal-500 hover:underline">View Results</button>
                    </div>
                    <div className="space-y-2">
                      {matches.filter(m => m.joinedPlayers.some(p => p.userId === currentUser.userId)).length === 0 ? (
                        <p className="text-center py-8 text-gray-500 text-sm italic border border-white/5 rounded-2xl">No matches joined yet.</p>
                      ) : (
                        matches.filter(m => m.joinedPlayers.some(p => p.userId === currentUser.userId)).map(m => (
                          <div key={m.id} className="bg-white/5 border border-white/10 rounded-xl p-4 flex justify-between items-center">
                            <div>
                              <div className="text-sm font-bold uppercase italic">{m.name}</div>
                              <div className="text-[10px] text-gray-500 uppercase tracking-widest">{m.map} • {m.time}</div>
                            </div>
                            <div className="text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded bg-teal-500/20 text-teal-500">
                              Joined
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-bold uppercase italic flex items-center gap-2">
                      <History className="text-orange-500" />
                      Payment History
                    </h3>
                    <div className="space-y-2">
                      {payments.filter(p => p.userId === currentUser.userId).length === 0 ? (
                        <p className="text-center py-8 text-gray-500 text-sm italic">No payment history found.</p>
                      ) : (
                        payments.filter(p => p.userId === currentUser.userId).map(p => (
                          <div key={p.id} className="bg-white/5 border border-white/10 rounded-xl p-4 flex justify-between items-center">
                            <div>
                              <div className="text-sm font-bold uppercase italic">৳{p.amount} via {p.method}</div>
                              <div className="text-[10px] text-gray-500 font-mono">{p.trxId}</div>
                            </div>
                            <div className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded ${
                              p.status === 'approved' ? 'bg-teal-500/20 text-teal-500' :
                              p.status === 'rejected' ? 'bg-red-500/20 text-red-500' :
                              'bg-orange-500/20 text-orange-500'
                            }`}>
                              {p.status}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-bold uppercase italic flex items-center gap-2">
                      <Smartphone className="text-orange-500" />
                      Mobile App
                    </h3>
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-4">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-teal-500/20 rounded-xl flex items-center justify-center text-teal-500 shrink-0">
                          <Download size={20} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white uppercase tracking-wider">How to install on Android</p>
                          <p className="text-[10px] text-gray-400 mt-1">Click the "Install Android App" button below or look for "Add to Home Screen" in your Chrome menu.</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-orange-500/20 rounded-xl flex items-center justify-center text-orange-500 shrink-0">
                          <Smartphone size={20} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white uppercase tracking-wider">How to install on iOS (iPhone)</p>
                          <p className="text-[10px] text-gray-400 mt-1">Tap the <span className="text-orange-500 font-black">Share</span> button in Safari and select <span className="text-orange-500 font-black">"Add to Home Screen"</span>.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {isInstallable && (
                    <button 
                      onClick={handleInstallClick}
                      className="w-full py-4 bg-teal-500/10 border border-teal-500/20 text-teal-500 font-black uppercase tracking-widest rounded-3xl flex items-center justify-center gap-2 hover:bg-teal-500/20 transition-all mt-6"
                    >
                      <Smartphone size={20} /> Install Android App
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {view === 'leaderboard' && (
            <motion.div 
              key="leaderboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="flex items-end gap-3">
                  <div className="space-y-2">
                    <h1 className="text-4xl font-black tracking-tighter uppercase italic">Warriors Hall</h1>
                    <p className="text-gray-400 text-sm font-medium">The best of the best in the arena.</p>
                  </div>
                  <button 
                    onClick={handleShare}
                    className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-orange-500"
                    title="Share Leaderboard"
                  >
                    <Share2 size={18} />
                  </button>
                </div>
                <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
                  <button 
                    onClick={() => setLeaderboardTab('winnings')}
                    className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${leaderboardTab === 'winnings' ? 'bg-orange-500 text-black' : 'text-gray-500 hover:text-white'}`}
                  >
                    Winnings
                  </button>
                  <button 
                    onClick={() => setLeaderboardTab('referrals')}
                    className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${leaderboardTab === 'referrals' ? 'bg-teal-500 text-black' : 'text-gray-500 hover:text-white'}`}
                  >
                    Referrals
                  </button>
                  <button 
                    onClick={handleShare}
                    className="px-4 py-2 text-gray-400 hover:text-orange-500 transition-all"
                    title="Share Leaderboard"
                  >
                    <Share2 size={16} />
                  </button>
                </div>
              </header>

              <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
                <div className="bg-white/5 px-6 py-4 border-b border-white/10 grid grid-cols-12 text-[10px] font-black uppercase tracking-widest text-gray-500">
                  <div className="col-span-2">Rank</div>
                  <div className="col-span-6">Player</div>
                  <div className="col-span-4 text-right">{leaderboardTab === 'winnings' ? 'Winnings' : 'Referrals'}</div>
                </div>
                <div className="divide-y divide-white/5">
                  {[...users]
                    .sort((a, b) => {
                      if (leaderboardTab === 'winnings') return (b.winnings || 0) - (a.winnings || 0);
                      return (b.referralCount || 0) - (a.referralCount || 0);
                    })
                    .slice(0, 20)
                    .map((user, index) => (
                    <div key={user.userId} className={`px-6 py-4 grid grid-cols-12 items-center ${user.userId === currentUser?.userId ? 'bg-orange-500/10' : ''}`}>
                      <div className="col-span-2">
                        <div className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-black ${
                          index === 0 ? 'bg-yellow-500 text-black' :
                          index === 1 ? 'bg-gray-300 text-black' :
                          index === 2 ? 'bg-orange-400 text-black' :
                          'text-gray-500'
                        }`}>
                          #{index + 1}
                        </div>
                      </div>
                      <div className="col-span-6 flex items-center gap-3">
                        <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center overflow-hidden">
                          {user.avatarUrl ? (
                            <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <User size={16} className="text-gray-500" />
                          )}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-bold uppercase italic truncate">{user.gameName}</span>
                          <span className="text-[8px] text-gray-500 font-black uppercase tracking-widest">Level {user.level || 1}</span>
                        </div>
                      </div>
                      <div className={`col-span-4 text-right font-black italic ${leaderboardTab === 'winnings' ? 'text-orange-500' : 'text-teal-500'}`}>
                        {leaderboardTab === 'winnings' ? `৳${user.winnings || 0}` : `${user.referralCount || 0} Refs`}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {view === 'notifications' && (
            <motion.div 
              key="notifications"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <header className="space-y-1">
                  <h1 className="text-4xl font-black tracking-tighter uppercase italic">Alerts</h1>
                  <p className="text-gray-400 text-sm font-medium">Stay updated with the latest news.</p>
                </header>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => {
                      const updated = notifications.map(n => 
                        (n.userId === 'all' || n.userId === currentUser?.userId) ? { ...n, isRead: true } : n
                      );
                      setNotifications(updated);
                    }}
                    className="text-[10px] font-black uppercase tracking-widest text-orange-500 hover:underline"
                  >
                    Mark all as read
                  </button>
                  <button 
                    onClick={handleShare}
                    className="p-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-orange-500"
                    title="Share App"
                  >
                    <Share2 size={16} />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {notifications.filter(n => n.userId === 'all' || n.userId === currentUser?.userId).length === 0 ? (
                  <div className="text-center py-20 bg-white/5 border border-white/10 rounded-3xl">
                    <Bell className="mx-auto text-gray-700 mb-4" size={48} />
                    <p className="text-gray-500 text-sm font-bold uppercase italic">No notifications yet.</p>
                  </div>
                ) : (
                  [...notifications]
                    .filter(n => n.userId === 'all' || n.userId === currentUser?.userId)
                    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                    .map(n => (
                      <div 
                        key={n.id} 
                        className={`p-5 rounded-2xl border transition-all ${
                          n.isRead ? 'bg-white/5 border-white/10 opacity-60' : 'bg-orange-500/5 border-orange-500/20 shadow-lg shadow-orange-500/5'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-black uppercase italic tracking-tight">{n.title}</h4>
                          <span className="text-[9px] font-mono text-gray-500">{new Date(n.timestamp).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm text-gray-400 leading-relaxed mb-3">{n.message}</p>
                        {!n.isRead && (
                          <button 
                            onClick={() => {
                              const updated = notifications.map(notif => notif.id === n.id ? { ...notif, isRead: true } : notif);
                              setNotifications(updated);
                            }}
                            className="text-[10px] font-black uppercase tracking-widest text-orange-500"
                          >
                            Mark as read
                          </button>
                        )}
                      </div>
                    ))
                )}
              </div>
            </motion.div>
          )}

          {view === 'spin' && (
            <motion.div 
              key="spin"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-4">
                <button onClick={() => setView('home')} className="p-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all">
                  <ChevronLeft size={24} />
                </button>
                <h2 className="text-2xl font-black uppercase italic">Daily Spin</h2>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-4">
                <SpinWheel onSpin={handleSpin} lastSpinDate={currentUser?.lastSpinDate} prizes={appConfig.spinPrizes} />
              </div>
            </motion.div>
          )}

          {view === 'support' && (
            <motion.div 
              key="support"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col h-[calc(100vh-12rem)]"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <button onClick={() => setView('home')} className="p-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all">
                    <ChevronLeft size={24} />
                  </button>
                  <h2 className="text-2xl font-black uppercase italic">Live Support</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setView('report')}
                    className="flex items-center gap-2 px-3 py-1 bg-red-500/10 border border-red-500/20 rounded-full hover:bg-red-500/20 transition-all"
                  >
                    <Flag size={12} className="text-red-500" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-red-500">Report</span>
                  </button>
                  <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-green-500">Online</span>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto space-y-4 pr-2 no-scrollbar">
                {messages.filter(m => m.senderId === currentUser?.userId || m.receiverId === currentUser?.userId).length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-50">
                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center">
                      <MessageSquare size={32} />
                    </div>
                    <div className="space-y-1">
                      <p className="font-black uppercase italic">No messages yet</p>
                      <p className="text-xs font-medium">Send a message to start a conversation with admin.</p>
                    </div>
                  </div>
                ) : (
                  messages
                    .filter(m => m.senderId === currentUser?.userId || m.receiverId === currentUser?.userId)
                    .sort((a, b) => a.timestamp - b.timestamp)
                    .map((msg) => (
                      <div key={msg.id} className={`flex ${msg.senderId === currentUser?.userId ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-4 rounded-2xl ${msg.senderId === currentUser?.userId ? 'bg-orange-500 text-black rounded-tr-none' : 'bg-white/5 border border-white/10 text-white rounded-tl-none'}`}>
                          <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
                          <p className={`text-[8px] mt-2 font-black uppercase tracking-widest opacity-50 ${msg.senderId === currentUser?.userId ? 'text-black' : 'text-white'}`}>
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    ))
                )}
              </div>

              <div className="mt-6 relative">
                <input 
                  type="text"
                  placeholder="Type your message..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 pr-16 focus:outline-none focus:border-orange-500 transition-all font-medium"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                      handleSendMessage(e.currentTarget.value);
                      e.currentTarget.value = '';
                    }
                  }}
                />
                <button 
                  onClick={(e) => {
                    const input = e.currentTarget.previousSibling as HTMLInputElement;
                    if (input.value.trim()) {
                      handleSendMessage(input.value);
                      input.value = '';
                    }
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-orange-500 text-black rounded-xl hover:scale-105 active:scale-95 transition-all"
                >
                  <Send size={20} />
                </button>
              </div>
            </motion.div>
          )}

          {view === 'report' && (
            <motion.div 
              key="report"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-4">
                <button onClick={() => setView('support')} className="p-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all">
                  <ChevronLeft size={24} />
                </button>
                <h2 className="text-2xl font-black uppercase italic text-red-500">Submit Report</h2>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-6 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-4">Report Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['bug', 'player', 'other'].map((type) => (
                      <button
                        key={type}
                        onClick={() => {
                          const form = document.getElementById('report-form') as HTMLFormElement;
                          const input = form.querySelector('input[name="type"]') as HTMLInputElement;
                          input.value = type;
                          // Force re-render for active state
                          const buttons = form.querySelectorAll('.type-btn');
                          buttons.forEach(b => b.classList.remove('bg-red-500', 'text-black'));
                          buttons.forEach(b => b.classList.add('bg-white/5', 'text-white'));
                          const btn = document.getElementById(`type-${type}`);
                          btn?.classList.remove('bg-white/5', 'text-white');
                          btn?.classList.add('bg-red-500', 'text-black');
                        }}
                        id={`type-${type}`}
                        className={`type-btn py-3 rounded-xl font-black uppercase tracking-widest text-[10px] transition-all ${type === 'bug' ? 'bg-red-500 text-black' : 'bg-white/5 text-white'}`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <form id="report-form" onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  const type = formData.get('type') as 'bug' | 'player' | 'other';
                  const title = formData.get('title') as string;
                  const description = formData.get('description') as string;

                  if (!title || !description) {
                    alert('Please fill all fields');
                    return;
                  }

                  const newReport: UserReport = {
                    id: Math.random().toString(36).substr(2, 9),
                    userId: currentUser?.userId || '',
                    userName: currentUser?.gameName || '',
                    type,
                    title,
                    description,
                    status: 'pending',
                    timestamp: Date.now()
                  };

                  setUserReports([newReport, ...userReports]);
                  alert('Report submitted successfully!');
                  setView('support');
                }} className="space-y-4">
                  <input type="hidden" name="type" defaultValue="bug" />
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-4">Title</label>
                    <input 
                      name="title"
                      type="text" 
                      placeholder="Brief summary of the issue"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-red-500 transition-all font-medium"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-4">Description</label>
                    <textarea 
                      name="description"
                      placeholder="Provide more details..."
                      rows={4}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-red-500 transition-all font-medium resize-none"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-4 bg-red-500 text-black rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-red-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    Submit Report
                  </button>
                </form>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-black uppercase italic ml-4">Your Recent Reports</h3>
                {userReports.filter(r => r.userId === currentUser?.userId).length === 0 ? (
                  <div className="p-8 bg-white/5 border border-white/10 rounded-[2rem] text-center opacity-50">
                    <p className="text-xs font-bold uppercase tracking-widest">No reports yet</p>
                  </div>
                ) : (
                  userReports
                    .filter(r => r.userId === currentUser?.userId)
                    .map(report => (
                      <div key={report.id} className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-2">
                        <div className="flex items-center justify-between">
                          <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
                            report.type === 'bug' ? 'bg-blue-500/20 text-blue-500' :
                            report.type === 'player' ? 'bg-red-500/20 text-red-500' :
                            'bg-orange-500/20 text-orange-500'
                          }`}>
                            {report.type}
                          </span>
                          <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
                            report.status === 'pending' ? 'bg-yellow-500/20 text-yellow-500' :
                            report.status === 'resolved' ? 'bg-green-500/20 text-green-500' :
                            'bg-gray-500/20 text-gray-500'
                          }`}>
                            {report.status}
                          </span>
                        </div>
                        <p className="font-black uppercase italic text-sm">{report.title}</p>
                        <p className="text-[10px] text-gray-400 line-clamp-2">{report.description}</p>
                        <p className="text-[8px] font-black uppercase tracking-widest text-gray-500">
                          {new Date(report.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                    ))
                )}
              </div>
            </motion.div>
          )}

          {view === 'results' && (
            <motion.div 
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <header className="space-y-2">
                <h1 className="text-4xl font-black tracking-tighter uppercase italic">Battle Reports</h1>
                <p className="text-gray-400 text-sm font-medium">Check the results of past matches.</p>
              </header>

              <div className="space-y-4">
                {matchResults.length === 0 ? (
                  <div className="text-center py-20 bg-white/5 border border-white/10 rounded-3xl">
                    <Trophy className="mx-auto text-gray-700 mb-4" size={48} />
                    <p className="text-gray-500 text-sm font-bold uppercase italic">No results published yet.</p>
                  </div>
                ) : (
                  [...matchResults].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(result => (
                    <div key={result.id} className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
                      <div className="bg-white/5 px-6 py-4 border-b border-white/10 flex justify-between items-center">
                        <div>
                          <h3 className="text-lg font-black uppercase italic tracking-tight">{result.matchName}</h3>
                          <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{result.date}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-orange-500 font-black uppercase tracking-widest">Total Prize</div>
                          <div className="text-xl font-black italic">৳{result.totalPrize}</div>
                        </div>
                      </div>
                      <div className="p-6">
                        <div className="space-y-3">
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-4">Top Performers</h4>
                          {result.winners.map((winner, idx) => (
                            <div key={idx} className="flex justify-between items-center bg-black/40 p-3 rounded-xl border border-white/5">
                              <div className="flex items-center gap-3">
                                <div className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-black ${
                                  idx === 0 ? 'bg-yellow-500 text-black' :
                                  idx === 1 ? 'bg-gray-300 text-black' :
                                  idx === 2 ? 'bg-orange-400 text-black' :
                                  'bg-white/10 text-white'
                                }`}>
                                  {idx + 1}
                                </div>
                                <span className="text-sm font-bold uppercase italic">{winner.playerName}</span>
                              </div>
                              <div className="text-right">
                                <div className="text-[10px] text-teal-500 font-black uppercase tracking-widest">{winner.kills} Kills</div>
                                <div className="text-xs font-black italic text-orange-500">৳{winner.prize}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}

          {view === 'achievements' && (
            <motion.div 
              key="achievements"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-6"
            >
              <header className="space-y-2">
                <h1 className="text-4xl font-black tracking-tighter uppercase italic">Achievements</h1>
                <p className="text-gray-400 text-sm font-medium">Your milestones and rewards in the arena.</p>
              </header>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { title: 'First Blood', desc: 'Join your first match', icon: <Trophy size={24} />, unlocked: matches.some(m => m.joinedPlayers.some(p => p.userId === currentUser?.userId)) },
                  { title: 'Big Spender', desc: 'Add ৳500+ to wallet', icon: <Wallet size={24} />, unlocked: payments.filter(p => p.userId === currentUser?.userId && p.status === 'approved').reduce((acc, curr) => acc + curr.amount, 0) >= 500 },
                  { title: 'Winner Circle', desc: 'Win your first prize', icon: <Award size={24} />, unlocked: (currentUser?.winnings || 0) > 0 },
                  { title: 'Recruiter', desc: 'Refer a friend', icon: <Share2 size={24} />, unlocked: users.some(u => u.referredBy === currentUser?.referralCode) },
                ].map((ach, idx) => (
                  <div key={idx} className={`p-6 rounded-3xl border transition-all ${ach.unlocked ? 'bg-orange-500/10 border-orange-500/30' : 'bg-white/5 border-white/10 opacity-40 grayscale'}`}>
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${ach.unlocked ? 'bg-orange-500 text-black' : 'bg-white/10 text-gray-500'}`}>
                      {ach.icon}
                    </div>
                    <h3 className="font-black uppercase italic tracking-tight mb-1">{ach.title}</h3>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider leading-tight">{ach.desc}</p>
                    {ach.unlocked && (
                      <div className="mt-4 text-[8px] font-black uppercase tracking-widest text-teal-500 flex items-center gap-1">
                        <ShieldCheck size={10} /> Unlocked
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {view === 'admin' && currentUser?.role === 'admin' && (
            <motion.div 
              key="admin"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <header className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  {adminSubView !== 'dashboard' && (
                    <button 
                      onClick={() => setAdminSubView('dashboard')}
                      className="p-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all"
                    >
                      <ChevronLeft size={24} />
                    </button>
                  )}
                  <div className="space-y-1">
                    <h1 className="text-4xl font-black tracking-tighter uppercase italic">
                      {adminSubView === 'dashboard' ? 'Admin Command' : adminSubView.charAt(0).toUpperCase() + adminSubView.slice(1)}
                    </h1>
                    <p className="text-gray-400 text-sm font-medium">
                      {adminSubView === 'dashboard' ? 'Manage the arena and its warriors.' : `Control ${adminSubView} settings and data.`}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={handleShare} className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 text-orange-500">
                    <Share2 size={20} />
                  </button>
                  <button onClick={() => setView('profile')} className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10">
                    <User size={20} />
                  </button>
                </div>
              </header>

              {adminSubView === 'dashboard' && (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                      <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1">Total Users</div>
                      <div className="text-2xl font-black text-orange-500 italic">{users.length}</div>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                      <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1">Active Matches</div>
                      <div className="text-2xl font-black text-teal-500 italic">{matches.length}</div>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                      <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1">Pending Pay</div>
                      <div className="text-2xl font-black text-yellow-500 italic">{payments.filter(p => p.status === 'pending').length}</div>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                      <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1">Pending With</div>
                      <div className="text-2xl font-black text-red-500 italic">{withdrawRequests.filter(w => w.status === 'pending').length}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {[
                      { id: 'matches', label: 'Matches', icon: <Trophy size={20} />, color: 'text-orange-500' },
                      { id: 'users', label: 'Users', icon: <Users size={20} />, color: 'text-teal-500' },
                      { id: 'payments', label: 'Payments', icon: <CreditCard size={20} />, color: 'text-yellow-500' },
                      { id: 'withdraws', label: 'Withdraws', icon: <Wallet size={20} />, color: 'text-red-500' },
                      { id: 'support', label: 'Support', icon: <MessageSquare size={20} />, color: 'text-blue-500' },
                      { id: 'notifications', label: 'Alerts', icon: <Bell size={20} />, color: 'text-purple-500' },
                      { id: 'banners', label: 'Banners', icon: <ImageIcon size={20} />, color: 'text-pink-500' },
                      { id: 'spin', label: 'Spin Wheel', icon: <RefreshCw size={20} />, color: 'text-green-500' },
                      { id: 'promo', label: 'Promo Codes', icon: <Zap size={20} />, color: 'text-yellow-400' },
                      { id: 'settings', label: 'Settings', icon: <Settings size={20} />, color: 'text-gray-400' },
                      { id: 'balance', label: 'Balance', icon: <Plus size={20} />, color: 'text-emerald-500' },
                      { id: 'wallets', label: 'Wallets', icon: <Smartphone size={20} />, color: 'text-indigo-500' },
                      { id: 'reports', label: 'Reports', icon: <AlertCircle size={20} />, color: 'text-red-400' },
                      { id: 'templates', label: 'Templates', icon: <Copy size={20} />, color: 'text-orange-300' },
                      { id: 'logs', label: 'Logs', icon: <History size={20} />, color: 'text-gray-300' },
                      { id: 'analytics', label: 'Analytics', icon: <ArrowUpRight size={20} />, color: 'text-teal-400' },
                    ].map(item => (
                      <button
                        key={item.id}
                        onClick={() => setAdminSubView(item.id as any)}
                        className="flex flex-col items-center justify-center p-6 bg-white/5 border border-white/10 rounded-3xl hover:bg-white/10 hover:border-white/20 transition-all group"
                      >
                        <div className={`p-3 rounded-2xl bg-white/5 mb-3 group-hover:scale-110 transition-transform ${item.color}`}>
                          {item.icon}
                        </div>
                        <span className="text-xs font-black uppercase tracking-widest">{item.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex justify-between items-center">
                    <div>
                      <div className="text-sm font-bold text-red-500 uppercase tracking-tight">System Reset</div>
                      <div className="text-[10px] text-gray-500 uppercase">Clear all local storage data</div>
                    </div>
                    <button 
                      onClick={resetAllData}
                      className="px-4 py-2 bg-red-500 text-white text-[10px] font-black uppercase tracking-widest rounded-lg"
                    >
                      Reset Data
                    </button>
                  </div>
                </div>
              )}

              {/* Admin Sub-Views */}
              <div className="space-y-6">
                {adminSubView === 'notifications' && (
                  <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-6">
                  <h3 className="text-xl font-black uppercase italic flex items-center gap-2">
                    <Bell className="text-orange-500" />
                    Send Notification
                  </h3>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    const newNotif: Notification = {
                      id: Math.random().toString(36).substr(2, 9),
                      userId: formData.get('target') as string,
                      title: formData.get('title') as string,
                      message: formData.get('message') as string,
                      type: 'info',
                      timestamp: Date.now(),
                      isRead: false
                    };
                    setNotifications([...notifications, newNotif]);
                    e.currentTarget.reset();
                    alert('Notification sent!');
                  }} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Target User ID (or 'all')</label>
                        <input name="target" defaultValue="all" required className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none transition-all" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Title</label>
                        <input name="title" required className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none transition-all" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Message</label>
                      <textarea name="message" required rows={3} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none transition-all resize-none" />
                    </div>
                    <button type="submit" className="w-full py-4 bg-orange-500 text-black font-black uppercase tracking-widest rounded-xl hover:bg-orange-400 transition-all">
                      Broadcast Message
                    </button>
                  </form>
                </div>
                )}

                {adminSubView === 'banners' && (
                  <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-6">
                  <h3 className="text-xl font-black uppercase italic flex items-center gap-2">
                    <ImageIcon className="text-orange-500" />
                    Banner Manager
                  </h3>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    const fileInput = e.currentTarget.querySelector('input[type="file"]') as HTMLInputElement;
                    const file = fileInput.files?.[0];

                    const handleAddBanner = (imgUrl: string) => {
                      const newBanner: Banner = {
                        id: Date.now().toString(),
                        imageUrl: imgUrl,
                        title: formData.get('title') as string,
                        link: formData.get('link') as string,
                      };
                      setBanners([...banners, newBanner]);
                      e.currentTarget.reset();
                      alert('Banner added!');
                    };

                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        handleAddBanner(reader.result as string);
                      };
                      reader.readAsDataURL(file);
                    } else if (formData.get('imageUrl')) {
                      handleAddBanner(formData.get('imageUrl') as string);
                    } else {
                      alert('Please provide an image URL or upload a photo.');
                    }
                  }} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Banner Photo</label>
                        <div className="flex gap-2">
                          <input type="file" accept="image/*" className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-xs outline-none file:bg-orange-500 file:border-none file:rounded file:px-2 file:py-1 file:text-[10px] file:font-black file:uppercase file:mr-4" />
                          <span className="text-gray-500 text-[10px] flex items-center">OR</span>
                          <input name="imageUrl" placeholder="Image URL" className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none transition-all" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Title (Optional)</label>
                        <input name="title" placeholder="Banner Title" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none transition-all" />
                      </div>
                    </div>
                    <button type="submit" className="w-full bg-orange-500 text-black font-black uppercase italic tracking-tighter py-4 rounded-2xl hover:bg-orange-400 transition-all flex items-center justify-center gap-2">
                      <Plus size={20} /> Add Banner
                    </button>
                  </form>

                  <div className="grid gap-4 mt-6">
                    {banners.map(banner => (
                      <div key={banner.id} className="flex items-center justify-between bg-black/40 border border-white/10 p-4 rounded-2xl">
                        <div className="flex items-center gap-4">
                          <img src={banner.imageUrl} alt="" className="w-16 h-10 object-cover rounded-lg border border-white/10" referrerPolicy="no-referrer" />
                          <div>
                            <div className="text-sm font-black uppercase italic tracking-tight">{banner.title || 'No Title'}</div>
                            <div className="text-[10px] text-gray-500 truncate max-w-[150px]">{banner.imageUrl}</div>
                          </div>
                        </div>
                        <button 
                          onClick={() => setBanners(banners.filter(b => b.id !== banner.id))}
                          className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                        >
                          <X size={20} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                )}

                {adminSubView === 'support' && (
                  <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-6">
                  <h3 className="text-xl font-black uppercase italic flex items-center gap-2">
                    <MessageSquare className="text-orange-500" />
                    Support Chat Manager
                  </h3>
                  <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 no-scrollbar">
                    {(Array.from(new Set(messages.map(m => m.senderId === 'admin' ? m.receiverId : m.senderId))) as string[]).map(userId => {
                      const userMessages = messages.filter(m => m.senderId === userId || m.receiverId === userId);
                      const lastMessage = userMessages[userMessages.length - 1];
                      const user = users.find(u => u.userId === userId);
                      
                      return (
                        <div key={userId} className="bg-black/40 border border-white/10 p-4 rounded-2xl space-y-4">
                          <div className="flex justify-between items-start">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center font-black text-black uppercase italic">
                                {user?.gameName.charAt(0)}
                              </div>
                              <div>
                                <div className="text-sm font-black uppercase italic tracking-tight">{user?.gameName}</div>
                                <div className="text-[8px] text-gray-500 uppercase font-black tracking-widest">ID: {userId}</div>
                              </div>
                            </div>
                            <div className="text-[8px] text-gray-500 uppercase font-black tracking-widest">
                              {new Date(lastMessage.timestamp).toLocaleDateString()}
                            </div>
                          </div>
                          
                          <div className="bg-white/5 rounded-xl p-3 space-y-2">
                            <p className="text-xs text-gray-400 italic">Last: {lastMessage.text}</p>
                          </div>

                          <form onSubmit={(e) => {
                            e.preventDefault();
                            const input = e.currentTarget.querySelector('input') as HTMLInputElement;
                            if (input.value.trim()) {
                              handleAdminReply(userId, input.value);
                              input.value = '';
                            }
                          }} className="flex gap-2">
                            <input placeholder="Reply..." className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-xs focus:border-orange-500 outline-none" />
                            <button type="submit" className="p-2 bg-orange-500 text-black rounded-xl hover:scale-105 transition-all">
                              <Send size={16} />
                            </button>
                          </form>
                        </div>
                      );
                    })}
                    {messages.length === 0 && (
                      <p className="text-center py-8 text-gray-500 text-sm italic">No support messages yet.</p>
                    )}
                  </div>
                </div>
                )}

                {adminSubView === 'reports' && (
                  <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-black uppercase italic flex items-center gap-2">
                        <Flag className="text-red-500" />
                        User Reports
                      </h3>
                      <div className="flex gap-2">
                        <span className="px-3 py-1 bg-red-500/10 border border-red-500/20 rounded-full text-[10px] font-black uppercase tracking-widest text-red-500">
                          {userReports.filter(r => r.status === 'pending').length} Pending
                        </span>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {userReports.length === 0 ? (
                        <div className="p-12 bg-white/5 border border-white/10 rounded-[2.5rem] text-center opacity-50">
                          <p className="text-xs font-bold uppercase tracking-widest">No reports found</p>
                        </div>
                      ) : (
                        userReports.map(report => (
                          <div key={report.id} className="bg-black/40 border border-white/10 p-6 rounded-3xl space-y-4">
                            <div className="flex justify-between items-start">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
                                    report.type === 'bug' ? 'bg-blue-500/20 text-blue-500' :
                                    report.type === 'player' ? 'bg-red-500/20 text-red-500' :
                                    'bg-orange-500/20 text-orange-500'
                                  }`}>
                                    {report.type}
                                  </span>
                                  <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
                                    report.status === 'pending' ? 'bg-yellow-500/20 text-yellow-500' :
                                    report.status === 'resolved' ? 'bg-green-500/20 text-green-500' :
                                    'bg-gray-500/20 text-gray-500'
                                  }`}>
                                    {report.status}
                                  </span>
                                </div>
                                <h4 className="text-lg font-black uppercase italic tracking-tight">{report.title}</h4>
                                <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">
                                  From: {report.userName} (ID: {report.userId})
                                </p>
                              </div>
                              <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest">
                                {new Date(report.timestamp).toLocaleString()}
                              </div>
                            </div>

                            <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                              <p className="text-sm text-gray-300 leading-relaxed">{report.description}</p>
                            </div>

                            <div className="flex gap-2">
                              {report.status === 'pending' && (
                                <button 
                                  onClick={() => {
                                    const updated = userReports.map(r => r.id === report.id ? { ...r, status: 'resolved' as const } : r);
                                    setUserReports(updated);
                                    alert('Report marked as resolved!');
                                  }}
                                  className="flex-1 py-3 bg-green-500 text-black text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-green-400 transition-all"
                                >
                                  Mark Resolved
                                </button>
                              )}
                              <button 
                                onClick={() => {
                                  if (confirm('Are you sure you want to delete this report?')) {
                                    setUserReports(userReports.filter(r => r.id !== report.id));
                                  }
                                }}
                                className="px-4 py-3 bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl hover:bg-red-500/20 transition-all"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {adminSubView === 'templates' && (
                  <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-6">
                    <h3 className="text-xl font-black uppercase italic flex items-center gap-2">
                      <Copy className="text-orange-300" />
                      Match Templates
                    </h3>
                    
                    <form onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      const newTemplate: MatchTemplate = {
                        id: Math.random().toString(36).substr(2, 9),
                        name: formData.get('name') as string,
                        entryFee: Number(formData.get('entryFee')),
                        perKill: Number(formData.get('perKill')),
                        totalPrize: Number(formData.get('totalPrize')),
                        map: formData.get('map') as string,
                        type: formData.get('type') as string,
                        totalSlots: Number(formData.get('totalSlots')),
                        imageUrl: formData.get('imageUrl') as string
                      };
                      setMatchTemplates([...matchTemplates, newTemplate]);
                      e.currentTarget.reset();
                      alert('Template saved!');
                    }} className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-black/40 p-6 rounded-3xl border border-white/10">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Template Name</label>
                        <input name="name" required placeholder="e.g. Daily Solo Erangel" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Image URL</label>
                        <input name="imageUrl" placeholder="Banner URL" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Entry Fee (৳)</label>
                        <input name="entryFee" type="number" required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Per Kill (৳)</label>
                        <input name="perKill" type="number" required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Total Prize (৳)</label>
                        <input name="totalPrize" type="number" required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Map</label>
                        <input name="map" required placeholder="Erangel / Miramar" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Type</label>
                        <input name="type" required placeholder="Solo / Duo / Squad" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Total Slots</label>
                        <input name="totalSlots" type="number" defaultValue={100} required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none" />
                      </div>
                      <button type="submit" className="md:col-span-2 py-4 bg-orange-500 text-black font-black uppercase tracking-widest rounded-xl hover:bg-orange-400 transition-all">
                        Save Template
                      </button>
                    </form>

                    <div className="grid gap-4">
                      {matchTemplates.map(template => (
                        <div key={template.id} className="bg-black/40 border border-white/10 p-4 rounded-2xl flex items-center justify-between group">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center text-orange-500">
                              <Trophy size={24} />
                            </div>
                            <div>
                              <div className="text-sm font-black uppercase italic tracking-tight">{template.name}</div>
                              <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest">
                                {template.map} • {template.type} • ৳{template.entryFee} Entry
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button 
                              onClick={() => {
                                const newMatch: Match = {
                                  ...template,
                                  id: Math.random().toString(36).substr(2, 9),
                                  startTime: Date.now() + 3600000, // 1 hour from now
                                  time: new Date(Date.now() + 3600000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                                  joinedPlayers: [],
                                  isRoomPublished: false
                                };
                                setMatches([...matches, newMatch]);
                                setAdminSubView('matches');
                                alert('Match created from template!');
                              }}
                              className="px-4 py-2 bg-teal-500 text-black text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-teal-400 transition-all"
                            >
                              Use
                            </button>
                            <button 
                              onClick={() => setMatchTemplates(matchTemplates.filter(t => t.id !== template.id))}
                              className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {adminSubView === 'results' && (
                  <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-6">
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    const winners = [
                      { rank: 1, gameName: formData.get('p1') as string, kills: Number(formData.get('k1')), prize: Number(formData.get('pr1')) },
                      { rank: 2, gameName: formData.get('p2') as string, kills: Number(formData.get('k2')), prize: Number(formData.get('pr2')) },
                      { rank: 3, gameName: formData.get('p3') as string, kills: Number(formData.get('k3')), prize: Number(formData.get('pr3')) },
                    ].filter(w => w.gameName);

                    const newResult: MatchResult = {
                      id: Math.random().toString(36).substr(2, 9),
                      matchId: formData.get('matchId') as string,
                      matchName: formData.get('matchName') as string,
                      timestamp: Date.now(),
                      winners
                    };

                    // Update user balances and stats
                    const updatedUsers = users.map(u => {
                      const winner = winners.find(w => w.gameName === u.gameName);
                      if (winner) {
                        return {
                          ...u,
                          winnings: (u.winnings || 0) + winner.prize,
                          totalWins: winner.rank === 1 ? (u.totalWins || 0) + 1 : (u.totalWins || 0),
                          totalKills: (u.totalKills || 0) + winner.kills
                        };
                      }
                      return u;
                    });
                    setUsers(updatedUsers);

                    // Update current user if they won
                    const currentWinner = winners.find(w => w.gameName === currentUser?.gameName);
                    if (currentWinner && currentUser) {
                      const updatedSessionUser = {
                        ...currentUser,
                        winnings: (currentUser.winnings || 0) + currentWinner.prize,
                        totalWins: currentWinner.rank === 1 ? (currentUser.totalWins || 0) + 1 : (currentUser.totalWins || 0),
                        totalKills: (currentUser.totalKills || 0) + currentWinner.kills
                      };
                      setCurrentUser(updatedSessionUser);
                      localStorage.setItem('ff_session', JSON.stringify(updatedSessionUser));
                    }

                    setMatchResults([...matchResults, newResult]);
                    e.currentTarget.reset();
                    alert('Result published!');
                  }} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <input name="matchId" placeholder="Match ID" required className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none" />
                      <input name="matchName" placeholder="Match Name" required className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none" />
                    </div>
                    <input name="totalPrize" type="number" placeholder="Total Prize Pool" required className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none" />
                    <div className="space-y-2">
                      <div className="grid grid-cols-3 gap-2">
                        <input name="p1" placeholder="Winner 1 Name" className="bg-black/40 border border-white/10 rounded-lg px-2 py-2 text-xs" />
                        <input name="k1" type="number" placeholder="Kills" className="bg-black/40 border border-white/10 rounded-lg px-2 py-2 text-xs" />
                        <input name="pr1" type="number" placeholder="Prize" className="bg-black/40 border border-white/10 rounded-lg px-2 py-2 text-xs" />
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <input name="p2" placeholder="Winner 2 Name" className="bg-black/40 border border-white/10 rounded-lg px-2 py-2 text-xs" />
                        <input name="k2" type="number" placeholder="Kills" className="bg-black/40 border border-white/10 rounded-lg px-2 py-2 text-xs" />
                        <input name="pr2" type="number" placeholder="Prize" className="bg-black/40 border border-white/10 rounded-lg px-2 py-2 text-xs" />
                      </div>
                    </div>
                    <button type="submit" className="w-full py-4 bg-teal-500 text-black font-black uppercase tracking-widest rounded-xl hover:bg-teal-400 transition-all">
                      Publish Results
                    </button>
                  </form>
                </div>
                )}

                {adminSubView === 'withdraws' && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-black uppercase italic flex items-center gap-2">
                      <CreditCard className="text-orange-500" />
                      Withdraw Requests
                    </h3>
                <div className="space-y-3">
                  {withdrawRequests.filter(w => w.status === 'pending').length === 0 ? (
                    <p className="text-center py-8 text-gray-500 text-sm italic border border-white/5 rounded-2xl">No pending withdraw requests.</p>
                  ) : (
                    withdrawRequests.filter(w => w.status === 'pending').map(w => (
                      <div key={w.id} className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-black italic">৳{w.amount}</span>
                            <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 bg-orange-500 text-black rounded">{w.method}</span>
                          </div>
                          <p className="text-xs text-gray-400 font-mono">{w.number}</p>
                          <p className="text-[9px] text-gray-500 uppercase font-bold tracking-widest">User: {w.userId}</p>
                        </div>
                        <div className="flex gap-2 w-full md:w-auto">
                          <button 
                            onClick={() => {
                              const updated = withdrawRequests.map(req => req.id === w.id ? { ...req, status: 'approved' } : req);
                              setWithdrawRequests(updated);
                              
                              // Send notification
                              const newNotif: Notification = {
                                id: Math.random().toString(36).substr(2, 9),
                                userId: w.userId,
                                title: 'Withdraw Approved',
                                message: `Your withdrawal of ৳${w.amount} via ${w.method} has been approved and sent.`,
                                type: 'success',
                                timestamp: Date.now(),
                                isRead: false
                              };
                              setNotifications([...notifications, newNotif]);
                            }}
                            className="flex-1 md:flex-none px-6 py-2 bg-teal-500 text-black text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-teal-400"
                          >
                            Approve
                          </button>
                          <button 
                            onClick={() => {
                              const updated = withdrawRequests.map(req => req.id === w.id ? { ...req, status: 'rejected' } : req);
                              setWithdrawRequests(updated);
                              
                              // Refund winnings
                              const updatedUsers = users.map(u => {
                                if (u.userId === w.userId) {
                                  return { ...u, winnings: (u.winnings || 0) + w.amount };
                                }
                                return u;
                              });
                              setUsers(updatedUsers);
                              if (currentUser?.userId === w.userId) {
                                setCurrentUser({ ...currentUser, winnings: (currentUser.winnings || 0) + w.amount });
                              }

                              // Send notification
                              const newNotif: Notification = {
                                id: Math.random().toString(36).substr(2, 9),
                                userId: w.userId,
                                title: 'Withdraw Rejected',
                                message: `Your withdrawal of ৳${w.amount} has been rejected. The amount has been refunded to your winnings balance.`,
                                type: 'warning',
                                timestamp: Date.now(),
                                isRead: false
                              };
                              setNotifications([...notifications, newNotif]);
                            }}
                            className="flex-1 md:flex-none px-6 py-2 bg-red-500/10 text-red-500 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-red-500/20 border border-red-500/20"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
              )}

                {adminSubView === 'spin' && (
                  <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-6">
                <h3 className="text-xl font-black uppercase italic flex items-center gap-2">
                  <RefreshCw className="text-orange-500" />
                  Spin Prize Manager
                </h3>
                <p className="text-xs text-gray-500 font-medium italic">Note: The wheel always has 8 slots. Update the prizes below.</p>
                
                <div className="space-y-4">
                  {appConfig.spinPrizes.map((prize, idx) => (
                    <div key={idx} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end bg-black/40 p-4 rounded-2xl border border-white/5">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Slot {idx + 1} Type</label>
                        <select 
                          value={prize.type}
                          onChange={(e) => {
                            const newPrizes = [...appConfig.spinPrizes];
                            newPrizes[idx] = { ...newPrizes[idx], type: e.target.value as 'balance' | 'xp' };
                            setAppConfig({ ...appConfig, spinPrizes: newPrizes });
                          }}
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none transition-all appearance-none"
                        >
                          <option value="balance">Balance (৳)</option>
                          <option value="xp">XP</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Amount</label>
                        <input 
                          type="number" 
                          value={prize.amount}
                          onChange={(e) => {
                            const newPrizes = [...appConfig.spinPrizes];
                            newPrizes[idx] = { ...newPrizes[idx], amount: Number(e.target.value) };
                            setAppConfig({ ...appConfig, spinPrizes: newPrizes });
                          }}
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none transition-all"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Color (Hex)</label>
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            value={prize.color}
                            onChange={(e) => {
                              const newPrizes = [...appConfig.spinPrizes];
                              newPrizes[idx] = { ...newPrizes[idx], color: e.target.value };
                              setAppConfig({ ...appConfig, spinPrizes: newPrizes });
                            }}
                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none transition-all"
                          />
                          <div className="w-12 h-12 rounded-xl border border-white/10 shrink-0" style={{ backgroundColor: prize.color }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              )}

                {adminSubView === 'settings' && (
                  <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-6">
                <h3 className="text-xl font-black uppercase italic flex items-center gap-2">
                  <Settings className="text-orange-500" />
                  Global App Settings
                </h3>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  setAppConfig({
                    ...appConfig,
                    referralBonus: Number(formData.get('referralBonus')),
                    matchRules: formData.get('matchRules') as string,
                    dailyRewardAmount: Number(formData.get('dailyRewardAmount')),
                    dailyRewardXP: Number(formData.get('dailyRewardXP')),
                    isDiscussionEnabled: formData.get('isDiscussionEnabled') === 'true'
                  });
                  alert('Settings updated!');
                }} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Referral Bonus (৳)</label>
                      <input name="referralBonus" type="number" defaultValue={appConfig.referralBonus} required className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Discussion System</label>
                      <select name="isDiscussionEnabled" defaultValue={appConfig.isDiscussionEnabled ? 'true' : 'false'} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none transition-all appearance-none">
                        <option value="true">Enabled</option>
                        <option value="false">Disabled</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Daily Reward (৳)</label>
                      <input name="dailyRewardAmount" type="number" defaultValue={appConfig.dailyRewardAmount} required className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Daily Reward (XP)</label>
                      <input name="dailyRewardXP" type="number" defaultValue={appConfig.dailyRewardXP} required className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none transition-all" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Match Rules</label>
                    <textarea name="matchRules" defaultValue={appConfig.matchRules} required rows={5} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none transition-all resize-none" />
                  </div>
                  <button type="submit" className="w-full py-4 bg-orange-500 text-black font-black uppercase tracking-widest rounded-xl hover:bg-orange-400 transition-all">
                    Update Global Settings
                  </button>
                </form>
              </div>
              )}

                {adminSubView === 'promo' && (
                  <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-6">
                <h3 className="text-xl font-black uppercase italic flex items-center gap-2">
                  <Zap className="text-orange-500" />
                  Promo Code Manager
                </h3>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  addPromoCode(formData.get('code') as string, Number(formData.get('reward')));
                  e.currentTarget.reset();
                  alert('Promo code added!');
                }} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Code</label>
                      <input name="code" placeholder="WELCOME50" required className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none transition-all uppercase" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Reward (৳)</label>
                      <input name="reward" type="number" placeholder="50" required className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none transition-all" />
                    </div>
                  </div>
                  <button type="submit" className="w-full py-4 bg-orange-500 text-black font-black uppercase tracking-widest rounded-xl hover:bg-orange-400 transition-all">
                    Create Promo Code
                  </button>
                </form>

                <div className="grid gap-4 mt-6">
                  {promoCodes.length === 0 ? (
                    <p className="text-center py-4 text-gray-500 text-xs italic">No promo codes created.</p>
                  ) : (
                    promoCodes.map(promo => (
                      <div key={promo.id} className="flex items-center justify-between bg-black/40 border border-white/10 p-4 rounded-2xl">
                        <div>
                          <div className="text-sm font-black uppercase italic tracking-tight text-orange-500">{promo.code}</div>
                          <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Reward: ৳{promo.reward} • Used by: {promo.usedBy.length} users</div>
                        </div>
                        <button 
                          onClick={() => deletePromoCode(promo.id)}
                          className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                        >
                          <X size={20} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
              )}

              {/* Broadcast Notification */}

                {adminSubView === 'balance' && (
                  <section className="space-y-4">
                <h3 className="text-lg font-bold uppercase italic flex items-center gap-2">
                  <User className="text-orange-500" />
                  Manage User Balance
                </h3>
                <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-4">
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.target as any;
                      addBalanceToUser(form.userId.value, Number(form.amount.value));
                      form.reset();
                    }}
                    className="flex gap-2"
                  >
                    <input name="userId" required placeholder="User ID" className="flex-1 bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />
                    <input name="amount" type="number" required placeholder="Amount" className="w-24 bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />
                    <button type="submit" className="p-3 bg-orange-500 text-black rounded-xl">
                      <Plus size={20} />
                    </button>
                  </form>
                </div>
              </section>
              )}

                {adminSubView === 'wallets' && (
                  <section className="space-y-4">
                <h3 className="text-lg font-bold uppercase italic flex items-center gap-2">
                  <Wallet className="text-orange-500" />
                  Wallet Numbers
                </h3>
                <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-4">
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.target as any;
                      setAppConfig({
                        ...appConfig,
                        bkash: form.bkash.value,
                        nagad: form.nagad.value
                      });
                      alert('Wallet numbers updated successfully!');
                    }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                  >
                    <div className="space-y-2">
                      <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">bKash Number</label>
                      <input name="bkash" defaultValue={appConfig.bkash} className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">Nagad Number</label>
                      <input name="nagad" defaultValue={appConfig.nagad} className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-teal-500" />
                    </div>
                    <button type="submit" className="sm:col-span-2 py-3 bg-teal-500 text-black font-black uppercase tracking-widest rounded-xl hover:bg-teal-400 transition-all">
                      Update Wallet Numbers
                    </button>
                  </form>
                </div>
              </section>
              )}

                {adminSubView === 'payments' && (
                  <section className="space-y-4">
                <h3 className="text-lg font-bold uppercase italic flex items-center gap-2">
                  <CreditCard className="text-orange-500" />
                  Payment Requests ({payments.filter(p => p.status === 'pending').length})
                </h3>
                <div className="space-y-3">
                  {payments.filter(p => p.status === 'pending').length === 0 ? (
                    <p className="text-center py-8 text-gray-500 text-sm italic border border-white/5 rounded-2xl">No pending requests.</p>
                  ) : (
                    payments.filter(p => p.status === 'pending').map(p => (
                      <div key={p.id} className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="text-lg font-black text-teal-500 italic">৳{p.amount}</div>
                            <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">User: {p.userId}</div>
                          </div>
                          <div className="text-right">
                            <div className="text-xs font-black text-orange-500 uppercase tracking-widest">{p.method}</div>
                            <div className="text-[10px] text-gray-500 font-mono">{p.trxId}</div>
                          </div>
                        </div>
                        <div className="text-[10px] text-gray-500">Sender: {p.senderNumber}</div>
                        <div className="flex gap-2">
                          <button onClick={() => approvePayment(p.id)} className="flex-1 py-2 bg-teal-500 text-black font-black uppercase text-[10px] tracking-widest rounded-lg flex items-center justify-center gap-1">
                            <Check size={14} /> Approve
                          </button>
                          <button onClick={() => rejectPayment(p.id)} className="flex-1 py-2 bg-red-500/20 text-red-500 font-black uppercase text-[10px] tracking-widest rounded-lg border border-red-500/20 flex items-center justify-center gap-1">
                            <X size={14} /> Reject
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
              )}

                {adminSubView === 'matches' && (
                  <section className="space-y-4">
                <h3 className="text-lg font-bold uppercase italic flex items-center gap-2">
                  <Trophy className="text-orange-500" />
                  Match Manager
                </h3>
                <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-gray-500">Add New Match</h4>
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.target as any;
                      const fileInput = form.photo as HTMLInputElement;
                      const file = fileInput.files?.[0];

                      const handleCreation = (imgUrl: string) => {
                        const startTime = new Date(form.startTime.value).getTime();
                        addMatch({
                          name: form.name.value,
                          map: form.map.value,
                          time: form.time.value,
                          startTime: startTime,
                          entryFee: Number(form.entry.value),
                          totalPrize: Number(form.prize.value),
                          perKill: Number(form.perKill.value),
                          totalSlots: Number(form.totalSlots.value),
                          imageUrl: imgUrl,
                          roomId: form.roomId.value,
                          roomPassword: form.roomPassword.value
                        });
                        form.reset();
                      };

                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          handleCreation(reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      } else {
                        handleCreation(form.imageUrl.value);
                      }
                    }}
                    className="grid grid-cols-2 gap-3"
                  >
                    <input name="name" required placeholder="Match Name" className="col-span-2 bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />
                    <div className="col-span-2 space-y-2">
                      <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">Match Photo</label>
                      <div className="flex gap-2">
                        <input name="photo" type="file" accept="image/*" className="flex-1 bg-black/60 border border-white/10 rounded-xl px-4 py-2 text-xs outline-none file:bg-orange-500 file:border-none file:rounded file:px-2 file:py-1 file:text-[10px] file:font-black file:uppercase file:mr-4" />
                        <span className="text-gray-500 text-[10px] flex items-center">OR</span>
                        <input name="imageUrl" placeholder="Image URL" className="flex-1 bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />
                      </div>
                    </div>
                    <input name="map" required placeholder="Map" className="bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />
                    <input name="time" required placeholder="Display Time (e.g. 8:00 PM)" className="bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />
                    <div className="col-span-2 space-y-2">
                      <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">Countdown Start Time</label>
                      <input name="startTime" type="datetime-local" required className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />
                    </div>
                    <input name="entry" type="number" required placeholder="Entry Fee" className="bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />
                    <input name="prize" type="number" required placeholder="Total Prize" className="bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />
                    <input name="perKill" type="number" required placeholder="Per Kill" className="bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />
                    <input name="totalSlots" type="number" required placeholder="Total Slots" className="bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />
                    <input name="roomId" placeholder="Room ID (Optional)" className="bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />
                    <input name="roomPassword" placeholder="Room Password (Optional)" className="bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none" />
                    <button type="submit" className="col-span-2 py-3 bg-orange-500 text-black font-black uppercase tracking-widest rounded-xl flex items-center justify-center gap-2">
                      <Plus size={18} /> Create Match
                    </button>
                  </form>
                </div>

                <div className="space-y-3">
                  {matches.map(m => (
                    <div key={m.id} className="bg-white/5 border border-white/10 rounded-2xl p-4 flex justify-between items-center">
                      <div>
                        <div className="font-bold uppercase italic">{m.name}</div>
                        <div className="flex items-center gap-3 mt-1">
                          <div className="text-[10px] text-gray-500 uppercase tracking-widest flex items-center gap-2">
                            <Users size={10} /> {m.joinedPlayers.length} / {m.totalSlots} Slots
                          </div>
                          <Countdown targetTime={m.startTime} showLabel={false} />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => setAdminViewingMatchId(m.id)}
                          className="p-2 bg-teal-500/10 text-teal-500 rounded-lg"
                        >
                          <Users size={18} />
                        </button>
                        <button onClick={() => deleteMatch(m.id)} className="p-2 bg-red-500/10 text-red-500 rounded-lg">
                          <X size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              )}

                {adminSubView === 'users' && (
                  <section className="space-y-4">
                <h3 className="text-lg font-bold uppercase italic flex items-center gap-2">
                  <Users className="text-orange-500" />
                  User Management
                </h3>
                <div className="space-y-3">
                  {users.map(u => (
                    <div key={u.userId} className="bg-white/5 border border-white/10 rounded-2xl p-4 flex justify-between items-center">
                      <div>
                        <div className="font-bold uppercase italic">{u.gameName}</div>
                        <div className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">ID: {u.userId}</div>
                        <div className="text-[10px] text-teal-500 font-bold uppercase tracking-widest mt-1">
                          Balance: ৳{u.balance} | Winnings: ৳{u.winnings}
                        </div>
                      </div>
                      <button 
                        onClick={() => setEditingUser(u)}
                        className="p-2 bg-orange-500/10 text-orange-500 rounded-lg"
                      >
                        <User size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
              )}
            </div>

              {/* Player Management Modal */}
              <AnimatePresence>
                {adminViewingMatchId && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/90 backdrop-blur-md z-[110] flex items-center justify-center p-4"
                  >
                    <motion.div 
                      initial={{ scale: 0.9, y: 20 }}
                      animate={{ scale: 1, y: 0 }}
                      exit={{ scale: 0.9, y: 20 }}
                      className="bg-[#111] border border-white/10 rounded-3xl p-6 w-full max-w-md space-y-6 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
                    >
                      <div className="flex justify-between items-center">
                        <h3 className="text-xl font-black uppercase italic tracking-tight">
                          {matches.find(m => m.id === adminViewingMatchId)?.name} Players
                        </h3>
                        <button onClick={() => setAdminViewingMatchId(null)} className="p-2 bg-white/5 rounded-lg">
                          <X size={20} />
                        </button>
                      </div>

                      <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                        {/* Room Info Editor */}
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-4">
                          <h4 className="text-[10px] text-orange-500 font-black uppercase tracking-widest">Update Room Info</h4>
                          <form 
                            onSubmit={(e) => {
                              e.preventDefault();
                              const form = e.target as any;
                              updateMatchRoomInfo(adminViewingMatchId, form.roomId.value, form.roomPassword.value, form.isPublished.checked);
                            }}
                            className="space-y-3"
                          >
                            <input name="roomId" defaultValue={matches.find(m => m.id === adminViewingMatchId)?.roomId} placeholder="Room ID" className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2 text-xs outline-none" />
                            <input name="roomPassword" defaultValue={matches.find(m => m.id === adminViewingMatchId)?.roomPassword} placeholder="Room Password" className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2 text-xs outline-none" />
                            
                            <div className="flex items-center gap-2 px-2">
                              <input 
                                type="checkbox" 
                                name="isPublished" 
                                id="isPublished"
                                defaultChecked={matches.find(m => m.id === adminViewingMatchId)?.isRoomPublished}
                                className="w-4 h-4 accent-orange-500"
                              />
                              <label htmlFor="isPublished" className="text-[10px] text-gray-400 font-black uppercase tracking-widest cursor-pointer">Publish to Players</label>
                            </div>

                            <button type="submit" className="w-full py-2 bg-teal-500 text-black font-black uppercase text-[10px] tracking-widest rounded-lg">Save & Update</button>
                          </form>
                        </div>

                        <div className="h-px bg-white/10 my-4" />

                        {matches.find(m => m.id === adminViewingMatchId)?.joinedPlayers.length === 0 ? (
                          <p className="text-center py-8 text-gray-500 text-sm italic">No players have joined yet.</p>
                        ) : (
                          matches.find(m => m.id === adminViewingMatchId)?.joinedPlayers.map(player => {
                            const user = users.find(u => u.userId === player.userId);
                            return (
                              <div key={player.userId} className="bg-white/5 border border-white/10 rounded-xl p-3 flex justify-between items-center">
                                <div>
                                  <div className="text-sm font-bold text-white">{user?.gameName || 'Unknown'}</div>
                                  <div className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">ID: {player.userId}</div>
                                  <div className="text-[9px] text-teal-500 font-bold uppercase tracking-tighter">
                                    Joined: {new Date(player.joinedAt).toLocaleTimeString()}
                                  </div>
                                </div>
                                <button 
                                  onClick={() => removePlayerFromMatch(adminViewingMatchId, player.userId)}
                                  className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20"
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>

                      <button 
                        onClick={() => setAdminViewingMatchId(null)}
                        className="w-full py-4 bg-white/10 text-white font-black uppercase tracking-widest rounded-xl"
                      >
                        Close
                      </button>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Edit User Modal */}
              <AnimatePresence>
                {editingUser && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/90 backdrop-blur-md z-[120] flex items-center justify-center p-4"
                  >
                    <motion.div 
                      initial={{ scale: 0.9, y: 20 }}
                      animate={{ scale: 1, y: 0 }}
                      exit={{ scale: 0.9, y: 20 }}
                      className="bg-[#111] border border-white/10 rounded-3xl p-6 w-full max-w-md space-y-6 shadow-2xl"
                    >
                      <div className="flex justify-between items-center">
                        <h3 className="text-xl font-black uppercase italic tracking-tight">Edit User Profile</h3>
                        <button onClick={() => setEditingUser(null)} className="p-2 bg-white/5 rounded-lg">
                          <X size={20} />
                        </button>
                      </div>

                      <form 
                        onSubmit={(e) => {
                          e.preventDefault();
                          const form = e.target as any;
                          updateUser({
                            ...editingUser,
                            gameName: form.gameName.value,
                            balance: Number(form.balance.value),
                            winnings: Number(form.winnings.value),
                            role: form.role.value
                          });
                        }}
                        className="space-y-4"
                      >
                        <div className="space-y-2">
                          <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">Game Name</label>
                          <input name="gameName" defaultValue={editingUser.gameName} className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">Balance</label>
                            <input name="balance" type="number" defaultValue={editingUser.balance} className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500" />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">Winnings</label>
                            <input name="winnings" type="number" defaultValue={editingUser.winnings} className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500" />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">Role</label>
                          <select name="role" defaultValue={editingUser.role} className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500">
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                          </select>
                        </div>
                        <button type="submit" className="w-full py-4 bg-orange-500 text-black font-black uppercase tracking-widest rounded-xl hover:bg-orange-400 transition-all">
                          Update Profile
                        </button>
                      </form>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {(view === 'login' || view === 'signup' || view === 'adminLogin') && (
            <motion.div 
              key="auth"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <header className="flex justify-between items-center">
                <div className="space-y-1">
                  <h1 className="text-4xl font-black tracking-tighter uppercase italic">
                    {view === 'login' ? 'Welcome Back' : view === 'signup' ? 'Create Account' : 'Admin Access'}
                  </h1>
                  <p className="text-gray-400 text-sm font-medium">
                    {view === 'login' ? 'Login to your account' : view === 'signup' ? 'Join the tournament platform' : 'Restricted area'}
                  </p>
                </div>
                <button 
                  onClick={handleShare}
                  className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-orange-500"
                  title="Share App"
                >
                  <Share2 size={20} />
                </button>
              </header>

              <div className="bg-white/5 border border-white/10 rounded-3xl p-8 space-y-6">
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    const form = e.target as any;
                    if (view === 'login') handleLogin(form.userId.value, form.password.value);
                    else if (view === 'signup') {
                      const file = form.avatar?.files?.[0];
                      const handleSignupWithAvatar = (avatarUrl?: string) => {
                        handleSignup(form.userId.value, form.gameName.value, form.password.value, avatarUrl, form.refCode?.value);
                      };

                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          handleSignupWithAvatar(reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      } else {
                        handleSignupWithAvatar();
                      }
                    }
                    else if (view === 'adminLogin') handleAdminLogin(form.username.value, form.password.value);
                  }}
                  className="space-y-4"
                >
                  {view !== 'adminLogin' ? (
                    <>
                      {view === 'signup' && (
                        <div className="flex flex-col items-center gap-4 mb-6">
                          <div className="w-24 h-24 bg-teal-500/10 rounded-2xl border-2 border-dashed border-teal-500/30 flex items-center justify-center overflow-hidden relative group">
                            <User size={40} className="text-teal-500" />
                            <label className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                              <ImageIcon size={24} className="text-white" />
                              <input 
                                type="file" 
                                name="avatar" 
                                accept="image/*" 
                                className="hidden" 
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    const img = e.target.parentElement?.parentElement?.querySelector('img') || document.createElement('img');
                                    img.className = "w-full h-full object-cover absolute inset-0";
                                    reader.onloadend = () => {
                                      img.src = reader.result as string;
                                      if (!img.parentElement) {
                                        e.target.parentElement?.parentElement?.appendChild(img);
                                      }
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                              />
                            </label>
                          </div>
                          <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Upload Profile Photo</p>
                        </div>
                      )}
                      <div className="space-y-2">
                        <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">User ID</label>
                        <input name="userId" type="text" required placeholder="Unique ID" className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 focus:border-orange-500 outline-none" />
                      </div>
                      {view === 'signup' && (
                        <>
                          <div className="space-y-2">
                            <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">Game Name</label>
                            <input name="gameName" type="text" required placeholder="In-game Name" className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 focus:border-orange-500 outline-none" />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">Referral Code (Optional)</label>
                            <input name="refCode" type="text" placeholder="Referral Code" className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 focus:border-orange-500 outline-none" />
                          </div>
                        </>
                      )}
                      <div className="space-y-2">
                        <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">Password</label>
                        <input name="password" type="password" required placeholder="••••••••" className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 focus:border-orange-500 outline-none" />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="space-y-2">
                        <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">Admin Username</label>
                        <input name="username" type="text" required placeholder="Admin ID" className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 focus:border-orange-500 outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest ml-1">Admin Password</label>
                        <input name="password" type="password" required placeholder="••••••••" className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 focus:border-orange-500 outline-none" />
                      </div>
                    </>
                  )}
                  <button type="submit" className="w-full py-4 bg-orange-500 text-black font-black uppercase tracking-widest rounded-xl hover:bg-orange-400 active:scale-95 transition-all">
                    {view === 'login' ? 'Sign In' : view === 'signup' ? 'Register' : 'Authenticate'}
                  </button>
                  <button type="button" onClick={handleShare} className="w-full py-4 bg-white/5 border border-white/10 text-white font-black uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 hover:bg-white/10 transition-all">
                    <Share2 size={20} /> Share App
                  </button>
                </form>

                <div className="text-center">
                  {view === 'login' ? (
                    <button onClick={() => setView('signup')} className="text-xs text-gray-400 hover:text-orange-500">Don't have an account? <span className="font-bold text-white">Sign Up</span></button>
                  ) : view === 'signup' ? (
                    <button onClick={() => setView('login')} className="text-xs text-gray-400 hover:text-orange-500">Already have an account? <span className="font-bold text-white">Login</span></button>
                  ) : (
                    <button onClick={() => setView('profile')} className="text-xs text-gray-400 hover:text-orange-500">Back to Profile</button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
