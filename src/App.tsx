/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, FormEvent, Component, ErrorInfo, ReactNode } from 'react';
import { 
  ArrowRight, 
  PhoneCall, 
  Menu, 
  X, 
  MapPin, 
  Star, 
  Building2, 
  PartyPopper,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Phone,
  Facebook,
  Instagram,
  MessageCircle,
  Info,
  Mail,
  User as UserIcon,
  LogOut,
  ShieldCheck,
  Play
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import AboutPage from './components/AboutPage';
import AIPlanner from './components/AIPlanner';
import { auth, googleProvider } from './firebase';
import { signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';
import { db } from './firebase';

interface Booking {
  id: string;
  userId: string;
  userName: string;
  email: string;
  phone: string;
  address: string;
  occasionType: string;
  status: 'pending' | 'confirmed' | 'completed';
  createdAt: Timestamp;
}

const SERVICES = [
  {
    icon: <PartyPopper className="w-6 h-6" />,
    title: "Engagement & Wedding",
    description: "From pre-wedding rituals to the grand reception, we handle every detail flawlessly."
  },
  {
    icon: <MapPin className="w-6 h-6" />,
    title: "Destination Wedding",
    description: "Curated experiences at exotic locations, managing travel, stay, and ceremonies."
  },
  {
    icon: <Star className="w-6 h-6" />,
    title: "Anniversary & Birthday",
    description: "Milestone celebrations designed to reflect your journey and joy."
  },
  {
    icon: <Building2 className="w-6 h-6" />,
    title: "Corporate & Fest",
    description: "Professional corporate parties, school/college fests, and festive events managed end-to-end."
  }
];

const EVENT_OPTIONS = [
  { id: 'wedding', label: 'Wedding', icon: <PartyPopper className="w-5 h-5" /> },
  { id: 'destination_wedding', label: 'Destination Wedding', icon: <MapPin className="w-5 h-5" /> },
  { id: 'birthday_party', label: 'Birthday Party', icon: <Star className="w-5 h-5" /> },
  { id: 'anniversary', label: 'Anniversary', icon: <Star className="w-5 h-5" /> },
  { id: 'engagement', label: 'Engagement', icon: <PartyPopper className="w-5 h-5" /> },
  { id: 'college_school_fest', label: 'College & School Fest', icon: <Building2 className="w-5 h-5" /> },
];

const REVIEWS = [
  {
    name: "Anjali & Rahul",
    initial: "A",
    text: "Event sathi made our destination wedding an absolute breeze. The team handled everything from flights to decor. Highly recommend!"
  },
  {
    name: "Student Council",
    initial: "S",
    text: "Our college fest was a massive success thanks to their meticulous planning and artist management. Best event company in town."
  },
  {
    name: "Vikram Singh",
    initial: "V",
    text: "Booked them for my parents' 25th anniversary. They created a magical evening within our budget. Very professional team."
  },
  {
    name: "Priya Sharma",
    initial: "P",
    text: "Excellent birthday party planning. The theme was executed perfectly and the kids loved it! Very happy with the service."
  },
  {
    name: "Manish Gupta",
    initial: "M",
    text: "Organized our office annual meet. Very efficient and professional. Everything was on time and within the budget."
  },
  {
    name: "Sneha & Amit",
    initial: "S",
    text: "Our engagement was beautiful. The decor was exactly what we wanted. Great experience working with the team."
  },
  {
    name: "Rajesh Kumar",
    initial: "R",
    text: "Handled our school fest with great care. The stage setup and sound were top-notch. Thank you for the support!"
  },
  {
    name: "Kavita Devi",
    initial: "K",
    text: "The wedding decor was stunning. Every guest was impressed by the attention to detail. Highly recommended!"
  },
  {
    name: "Alok Nath",
    initial: "A",
    text: "Great management for our corporate event. Highly professional and easy to work with. Will book again."
  }
];

const GALLERY_CATEGORIES = ['All', 'Weddings', 'Corporate', 'Parties', 'Fests'];

const GALLERY_IMAGES = [
  {
    url: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&q=80&w=800",
    category: "Weddings",
    title: "Elegant Wedding Setup"
  },
  {
    url: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&q=80&w=800",
    category: "Corporate",
    title: "Corporate Gala Night"
  },
  {
    url: "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&q=80&w=800",
    category: "Parties",
    title: "Milestone Birthday"
  },
  {
    url: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=80&w=800",
    category: "Weddings",
    title: "Grand Reception"
  },
  {
    url: "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&q=80&w=800",
    category: "Fests",
    title: "College Cultural Fest"
  },
  {
    url: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&q=80&w=800",
    category: "Parties",
    title: "Anniversary Celebration"
  },
  {
    url: "https://images.unsplash.com/photo-1540575861501-7cf05a4b125a?auto=format&fit=crop&q=80&w=800",
    category: "Corporate",
    title: "Product Launch Event"
  },
  {
    url: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=800",
    category: "Fests",
    title: "Music Festival"
  }
];

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

class ErrorBoundary extends React.Component<any, any> {
  state: any;
  props: any;
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-teal-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-2xl border border-teal-100 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <X className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-teal-950 mb-4">Something went wrong</h2>
            <p className="text-teal-800/60 mb-8">
              We encountered an unexpected error. Please try refreshing the page or contact support if the problem persists.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="w-full py-4 bg-teal-900 text-white font-bold rounded-2xl hover:bg-teal-800 transition-all"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}

function AppContent() {
  const [currentPage, setCurrentPage] = useState<'home' | 'about'>('home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedEventType, setSelectedEventType] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [isCinematicViewOpen, setIsCinematicViewOpen] = useState(false);
  const [currentCinematicIndex, setCurrentCinematicIndex] = useState(0);
  const [isAIPlannerOpen, setIsAIPlannerOpen] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isCinematicViewOpen) {
      interval = setInterval(() => {
        setCurrentCinematicIndex((prev) => (prev + 1) % GALLERY_IMAGES.length);
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [isCinematicViewOpen]);
  
  // Auth State
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [adminFilter, setAdminFilter] = useState<'all' | 'pending' | 'confirmed' | 'completed'>('all');

  // Form State
  const [bookingForm, setBookingForm] = useState({
    email: '',
    phone: '',
    address: '',
    occasionType: ''
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
      setShowScrollTop(window.scrollY > 500);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setBookingForm(prev => ({ ...prev, email: currentUser.email || '' }));
        // Check if admin
        const adminEmail = "thakurmilan538@gmail.com";
        const isDefaultAdmin = currentUser.email === adminEmail && currentUser.emailVerified;
        
        // Sync user to Firestore
        const userRef = doc(db, 'users', currentUser.uid);
        try {
          const userSnap = await getDoc(userRef);
          
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              displayName: currentUser.displayName || 'Anonymous',
              email: currentUser.email || '',
              photoURL: currentUser.photoURL || '',
              role: isDefaultAdmin ? 'admin' : 'client'
            });
            setIsAdmin(isDefaultAdmin);
          } else {
            setIsAdmin(userSnap.data().role === 'admin' || isDefaultAdmin);
          }
        } catch (error) {
          // If it's a permission error, it might be because the user document doesn't exist yet or rules are strict
          console.error("User sync error:", error);
          setIsAdmin(isDefaultAdmin);
        }
      } else {
        setIsAdmin(false);
      }
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Test connection to Firestore
  useEffect(() => {
    async function testConnection() {
      try {
        const { getDocFromServer } = await import('firebase/firestore');
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. The client is offline.");
        }
      }
    }
    testConnection();
  }, []);

  // Listen for bookings if admin
  useEffect(() => {
    if (isAdmin) {
      const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const bookingsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Booking[];
        setBookings(bookingsData);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, 'bookings');
      });
      return () => unsubscribe();
    }
  }, [isAdmin]);

  const handleLogin = async () => {
    if (isLoggingIn) return;
    setIsLoggingIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      // Ignore benign errors like user closing the popup or cancelling
      if (
        error.code === 'auth/popup-closed-by-user' || 
        error.code === 'auth/cancelled-popup-request'
      ) {
        console.log("Login cancelled by user.");
      } else if (error.code === 'auth/popup-blocked') {
        alert("Login popup was blocked by your browser. Please allow popups for this site and try again.");
      } else {
        console.error("Login failed:", error);
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const handleBookingSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      handleLogin();
      return;
    }

    if (!bookingForm.phone || !bookingForm.address || (!bookingForm.occasionType && !selectedEventType)) {
      alert("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'bookings'), {
        userId: user.uid,
        userName: user.displayName || 'Anonymous',
        email: bookingForm.email,
        phone: bookingForm.phone,
        address: bookingForm.address,
        occasionType: bookingForm.occasionType || selectedEventType || 'Custom Event',
        status: 'pending',
        createdAt: serverTimestamp()
      });
      setBookingSuccess(true);
      setBookingForm({ email: user.email || '', phone: '', address: '', occasionType: '' });
      setTimeout(() => {
        setBookingSuccess(false);
        setIsBookingModalOpen(false);
        setSelectedEventType(null);
      }, 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'bookings');
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateBookingStatus = async (bookingId: string, newStatus: 'pending' | 'confirmed' | 'completed') => {
    try {
      const { updateDoc } = await import('firebase/firestore');
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: newStatus
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
    }
  };

  if (currentPage === 'about') {
    return <AboutPage onBack={() => setCurrentPage('home')} />;
  }

  return (
    <div className="min-h-screen font-sans">
      {/* AI Planner */}
      <AIPlanner 
        isOpen={isAIPlannerOpen} 
        onClose={() => setIsAIPlannerOpen(false)} 
      />

      {/* Floating AI Trigger */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsAIPlannerOpen(true)}
        className="fixed bottom-8 right-8 z-[90] w-16 h-16 bg-teal-900 text-white rounded-full shadow-2xl flex items-center justify-center group overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-teal-600/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <Sparkles className="w-7 h-7 text-teal-300 group-hover:rotate-12 transition-transform" />
        <div className="absolute -top-12 group-hover:top-[-4.5rem] transition-all bg-teal-950 text-white text-[10px] font-bold px-3 py-1.5 rounded-full whitespace-nowrap shadow-xl">
          AI PLANNER
        </div>
      </motion.button>

      <AnimatePresence>
        {isBookingModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsBookingModalOpen(false)}
              className="absolute inset-0 bg-teal-950/40 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 md:p-12">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-3xl font-bold text-teal-950 tracking-tight">Book Your Event</h2>
                    <p className="text-teal-800/60 mt-1">Select the type of event you're planning.</p>
                  </div>
                  <button 
                    onClick={() => setIsBookingModalOpen(false)}
                    className="p-2 rounded-full hover:bg-teal-50 text-teal-900 transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {!selectedEventType && !user ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {EVENT_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        onClick={() => setSelectedEventType(option.id)}
                        className="flex items-center gap-4 p-6 rounded-2xl border border-teal-100 bg-teal-50/30 hover:bg-teal-50 hover:border-teal-200 transition-all group text-left"
                      >
                        <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-teal-700 shadow-sm group-hover:scale-110 transition-transform">
                          {option.icon}
                        </div>
                        <span className="font-bold text-teal-900">{option.label}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-6"
                  >
                    {!user ? (
                      <>
                        <div className="flex items-center gap-3 mb-6">
                          <button 
                            onClick={() => setSelectedEventType(null)}
                            className="text-teal-600 font-bold text-sm hover:underline"
                          >
                            ← Back to options
                          </button>
                          <span className="text-teal-200">|</span>
                          <span className="text-teal-900 font-bold">
                            {EVENT_OPTIONS.find(o => o.id === selectedEventType)?.label}
                          </span>
                        </div>

                        <div className="space-y-4">
                          <p className="text-teal-800/70">Please login to continue with your booking and provide event details.</p>
                          <button 
                            onClick={handleLogin}
                            className="w-full h-12 flex items-center justify-center rounded-xl bg-teal-900 text-white font-bold gap-2"
                          >
                            <UserIcon className="w-5 h-5" />
                            Login with Google
                          </button>
                        </div>
                      </>
                    ) : bookingSuccess ? (
                      <div className="text-center py-12 space-y-4">
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600">
                          <PartyPopper className="w-10 h-10" />
                        </div>
                        <h3 className="text-2xl font-bold text-teal-950">Booking Received!</h3>
                        <p className="text-teal-800/60">We'll contact you shortly to finalize the details.</p>
                      </div>
                    ) : (
                      <form onSubmit={handleBookingSubmit} className="space-y-4">
                        <div className="flex items-center gap-3 mb-4">
                          <button 
                            onClick={() => {
                              if (!selectedEventType) setIsBookingModalOpen(false);
                              setSelectedEventType(null);
                            }}
                            className="text-teal-600 font-bold text-sm hover:underline"
                            type="button"
                          >
                            ← Back
                          </button>
                          <span className="text-teal-200">|</span>
                          <span className="text-teal-900 font-bold">
                            {selectedEventType ? EVENT_OPTIONS.find(o => o.id === selectedEventType)?.label : 'Custom Event'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-teal-900 uppercase">Email Address</label>
                            <input 
                              required
                              type="email"
                              value={bookingForm.email}
                              onChange={(e) => setBookingForm({...bookingForm, email: e.target.value})}
                              className="w-full p-3 rounded-xl border border-teal-100 bg-teal-50/30 focus:ring-2 focus:ring-teal-500/20 outline-none"
                              placeholder="your@email.com"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-teal-900 uppercase">Phone Number</label>
                            <input 
                              required
                              type="tel"
                              value={bookingForm.phone}
                              onChange={(e) => setBookingForm({...bookingForm, phone: e.target.value})}
                              className="w-full p-3 rounded-xl border border-teal-100 bg-teal-50/30 focus:ring-2 focus:ring-teal-500/20 outline-none"
                              placeholder="+91 XXXXX XXXXX"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-teal-900 uppercase">Event Address</label>
                          <textarea 
                            required
                            value={bookingForm.address}
                            onChange={(e) => setBookingForm({...bookingForm, address: e.target.value})}
                            className="w-full p-3 rounded-xl border border-teal-100 bg-teal-50/30 focus:ring-2 focus:ring-teal-500/20 outline-none min-h-[80px]"
                            placeholder="Full address of the venue"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-teal-900 uppercase">Occasion Type</label>
                          <input 
                            type="text"
                            value={bookingForm.occasionType || (selectedEventType ? EVENT_OPTIONS.find(o => o.id === selectedEventType)?.label : '')}
                            onChange={(e) => setBookingForm({...bookingForm, occasionType: e.target.value})}
                            className="w-full p-3 rounded-xl border border-teal-100 bg-teal-50/30 focus:ring-2 focus:ring-teal-500/20 outline-none"
                            placeholder="e.g. Traditional Wedding, Theme Party"
                          />
                        </div>

                        <button 
                          disabled={isSubmitting}
                          type="submit"
                          className="w-full h-14 bg-teal-900 text-white rounded-xl font-bold hover:bg-teal-800 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                          {isSubmitting ? 'Submitting...' : 'Confirm Booking Request'}
                          {!isSubmitting && <ArrowRight className="w-5 h-5" />}
                        </button>
                      </form>
                    )}
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${isScrolled ? 'backdrop-blur-xl bg-[#f2fcfb]/80 border-b border-teal-100/50 py-3' : 'bg-transparent py-5'}`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2">
            <span className="text-xl font-bold tracking-tighter text-teal-900">EVENTSATHI</span>
          </a>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-teal-800/80">
            {['Services', 'Gallery', 'Reviews'].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="hover:text-teal-900 transition-colors">
                {item}
              </a>
            ))}
            <button 
              onClick={() => setCurrentPage('about')}
              className="flex items-center gap-1.5 hover:text-teal-900 transition-colors"
            >
              <Info className="w-4 h-4" />
              About Us
            </button>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                {isAdmin && (
                  <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-100">
                    <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                    <span className="text-[10px] font-bold text-teal-700 uppercase tracking-wider">Admin</span>
                  </div>
                )}
                <div className="hidden md:flex items-center gap-3 pl-2 border-l border-teal-100">
                  <img 
                    src={user.photoURL || ''} 
                    alt={user.displayName || ''} 
                    className="w-8 h-8 rounded-full border border-teal-200"
                  />
                  <button 
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-xs font-bold text-teal-800/40 hover:text-teal-900 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <button 
                onClick={handleLogin}
                className="hidden md:flex h-10 items-center justify-center rounded-full bg-teal-900 px-6 text-sm font-medium text-white shadow-lg shadow-teal-900/10 hover:bg-teal-800 transition-all active:scale-95 gap-2"
              >
                <UserIcon className="w-4 h-4" />
                User Login
              </button>
            )}
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-teal-900 p-2"
            >
              {isMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-b border-teal-50 overflow-hidden"
            >
              <div className="px-6 py-8 flex flex-col gap-6">
                {['Services', 'Gallery', 'Reviews'].map((item) => (
                  <a 
                    key={item} 
                    href={`#${item.toLowerCase()}`} 
                    onClick={() => setIsMenuOpen(false)}
                    className="text-lg font-medium text-teal-900"
                  >
                    {item}
                  </a>
                ))}
                <button 
                  onClick={() => {
                    setIsMenuOpen(false);
                    setCurrentPage('about');
                  }}
                  className="text-lg font-medium text-teal-900 text-left flex items-center gap-2"
                >
                  <Info className="w-5 h-5" />
                  About Us
                </button>
                {user ? (
                  <div className="flex flex-col gap-4 pt-4 border-t border-teal-50">
                    <div className="flex items-center gap-3">
                      <img 
                        src={user.photoURL || ''} 
                        alt={user.displayName || ''} 
                        className="w-10 h-10 rounded-full border border-teal-200"
                      />
                      <div>
                        <p className="text-sm font-bold text-teal-900">{user.displayName}</p>
                        <p className="text-xs text-teal-800/60">{user.email}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        setIsMenuOpen(false);
                        handleLogout();
                      }}
                      className="h-12 flex items-center justify-center rounded-xl bg-teal-50 text-teal-900 font-medium gap-2"
                    >
                      <LogOut className="w-5 h-5" />
                      Logout
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => {
                      setIsMenuOpen(false);
                      handleLogin();
                    }}
                    className="h-12 flex items-center justify-center rounded-xl bg-teal-900 text-white font-medium gap-2"
                  >
                    <UserIcon className="w-5 h-5" />
                    User Login
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 px-6 overflow-hidden min-h-[80vh] flex items-center">
        {/* Video Background */}
        <div className="absolute inset-0 z-0">
          <video
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover opacity-60"
          >
            <source src="https://player.vimeo.com/external/459389137.sd.mp4?s=964453d0882e6301731644510432870bfb0f972b&profile_id=139&oauth2_token_id=57447761" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-teal-950/40" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-medium text-white mb-8">
              Now accepting bookings for 2026-2027
              <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight leading-[1.1] mb-6">
              We plan your party.<br />
              <span className="text-teal-300/80">Let's make it unforgettable</span>
            </h1>

            <p className="text-lg md:text-xl font-light text-white/90 max-w-2xl mx-auto mb-10">
              From intimate engagements to grand destination weddings and corporate fests. 
              Event Sathi is your trusted partner for elegance and flawless execution.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button 
                onClick={() => setIsBookingModalOpen(true)}
                className="h-12 w-full sm:w-auto px-8 rounded-full bg-teal-900 text-white flex items-center justify-center gap-2 text-sm font-medium shadow-xl shadow-teal-900/20 hover:scale-105 hover:bg-teal-800 transition-all"
              >
                Book an Event
                <ArrowRight className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setIsAIPlannerOpen(true)}
                className="h-12 w-full sm:w-auto px-8 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white flex items-center justify-center gap-2 text-sm font-medium hover:bg-white/20 transition-all"
              >
                <Sparkles className="w-4 h-4 text-teal-300" />
                Plan with AI
              </button>
              <button 
                onClick={() => setIsCinematicViewOpen(true)}
                className="h-12 w-full sm:w-auto px-8 rounded-full bg-teal-600 text-white flex items-center justify-center gap-2 text-sm font-medium shadow-xl shadow-teal-600/20 hover:scale-105 hover:bg-teal-700 transition-all"
              >
                Watch Highlights
                <Play className="w-4 h-4 fill-current" />
              </button>
              <a href="#expert" className="h-12 w-full sm:w-auto px-8 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white flex items-center justify-center gap-2 text-sm font-medium hover:bg-white/20 transition-all">
                Talk to Expert
                <PhoneCall className="w-4 h-4" />
              </a>
            </div>
          </motion.div>
        </div>

      </section>

      {/* Services Section */}
      <section id="services" className="py-24 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-teal-950 mb-4">Our Expertise</h2>
            <p className="text-teal-800/70 text-base max-w-xl mx-auto">
              Comprehensive event management services tailored to your specific needs and vision.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {SERVICES.map((service, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white/60 hover:bg-white backdrop-blur-sm border border-teal-100/80 p-8 rounded-3xl transition-all hover:shadow-2xl hover:shadow-teal-900/5 group"
              >
                <div className="h-12 w-12 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-700 mb-6 group-hover:scale-110 transition-transform">
                  {service.icon}
                </div>
                <h3 className="text-xl font-semibold tracking-tight mb-3 text-teal-950">{service.title}</h3>
                <p className="text-sm text-teal-800/60 leading-relaxed">
                  {service.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section id="gallery" className="py-24 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-100/50 border border-teal-200/50 text-[10px] font-bold uppercase tracking-widest text-teal-800 mb-6">
              <Play className="w-3 h-3 fill-current" />
              Cinematic Mode Available
            </div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-teal-950 mb-4">Event Gallery</h2>
            <p className="text-teal-800/70 text-base max-w-xl mx-auto mb-10">
              Explore our cinematic event highlights. Click any photo to enter <strong>Cinematic Mode</strong> and experience the magic in motion.
            </p>
            
            {/* Category Filters */}
            <div className="flex flex-wrap justify-center gap-3 mb-12">
              {GALLERY_CATEGORIES.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                    activeCategory === category 
                    ? 'bg-teal-900 text-white shadow-lg shadow-teal-900/20' 
                    : 'bg-teal-50 text-teal-800 hover:bg-teal-100'
                  }`}
                >
                  {category}
                </button>
              ))}
              <button
                onClick={() => setIsCinematicViewOpen(true)}
                className="px-6 py-2 rounded-full text-sm font-medium bg-teal-600 text-white shadow-lg shadow-teal-600/20 hover:bg-teal-700 transition-all flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                Watch Highlights
              </button>
            </div>
          </div>

          <motion.div 
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            <AnimatePresence mode='popLayout'>
              {GALLERY_IMAGES.filter(img => activeCategory === 'All' || img.category === activeCategory).map((image, idx) => (
                <motion.div
                  layout
                  key={image.url}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  onClick={() => {
                    setCurrentCinematicIndex(GALLERY_IMAGES.indexOf(image));
                    setIsCinematicViewOpen(true);
                  }}
                  className="aspect-[4/5] rounded-3xl overflow-hidden relative group cursor-pointer"
                >
                  <motion.img 
                    src={image.url} 
                    alt={image.title}
                    className="w-full h-full object-cover"
                    animate={{ 
                      scale: [1, 1.05, 1],
                      x: [0, 5, 0],
                      y: [0, 3, 0]
                    }}
                    transition={{ 
                      duration: 10 + idx * 2, 
                      repeat: Infinity, 
                      ease: "linear" 
                    }}
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-teal-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center scale-0 group-hover:scale-100 transition-transform duration-500">
                      <Play className="w-5 h-5 text-white fill-current" />
                    </div>
                    <p className="text-white font-bold text-lg">{image.title}</p>
                    <p className="text-teal-200 text-sm">{image.category}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Cinematic View Modal */}
      <AnimatePresence>
        {isCinematicViewOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black flex items-center justify-center overflow-hidden"
          >
            <button 
              onClick={() => setIsCinematicViewOpen(false)}
              className="absolute top-8 right-8 z-10 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
            >
              <X className="w-6 h-6" />
            </button>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentCinematicIndex}
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
                className="absolute inset-0"
              >
                <motion.img
                  src={GALLERY_IMAGES[currentCinematicIndex].url}
                  alt={GALLERY_IMAGES[currentCinematicIndex].title}
                  className="w-full h-full object-cover"
                  animate={{ 
                    scale: [1, 1.1],
                    x: [0, 20],
                    y: [0, 10]
                  }}
                  transition={{ duration: 6, ease: "linear" }}
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 flex flex-col justify-end p-12 md:p-24">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <span className="px-4 py-1 rounded-full bg-teal-500 text-white text-xs font-bold uppercase tracking-[0.2em] mb-4 inline-block">
                      {GALLERY_IMAGES[currentCinematicIndex].category}
                    </span>
                    <h2 className="text-4xl md:text-6xl font-bold text-white mb-4 tracking-tight">
                      {GALLERY_IMAGES[currentCinematicIndex].title}
                    </h2>
                    <p className="text-white/60 text-lg md:text-xl font-light max-w-2xl">
                      Crafting unforgettable moments with elegance and perfection.
                    </p>
                  </motion.div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Progress Bar */}
            <div className="absolute bottom-0 left-0 w-full h-1 bg-white/10">
              <motion.div
                key={currentCinematicIndex}
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 5, ease: "linear" }}
                className="h-full bg-teal-500"
              />
            </div>

            {/* Navigation Dots */}
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-2">
              {GALLERY_IMAGES.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentCinematicIndex(idx)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    currentCinematicIndex === idx ? 'bg-white w-8' : 'bg-white/30'
                  }`}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reviews Section */}
      <section id="reviews" className="py-24 px-6 bg-teal-50/30">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-teal-950 mb-16 text-center">Loved by clients</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {REVIEWS.map((review, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="p-8 rounded-3xl bg-white border border-teal-50 shadow-sm hover:shadow-xl transition-all"
              >
                <div className="flex gap-1 text-teal-500 mb-6">
                  {[...Array(4)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-teal-800/80 leading-relaxed mb-8 font-light italic">
                  "{review.text}"
                </p>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-sm font-bold text-teal-700">
                    {review.initial}
                  </div>
                  <div className="text-sm font-bold text-teal-950">{review.name}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 px-6 bg-white">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-5xl mx-auto bg-teal-950 rounded-[3rem] p-8 md:p-20 text-white relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-teal-800/30 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />

          <div className="grid md:grid-cols-2 gap-16 relative z-10 items-center">
            <div id="expert">
              <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">Talk to an expert.</h2>
              <p className="text-teal-200/70 text-lg font-light mb-10 max-w-sm">
                Ready to start planning? Reach out directly via call or WhatsApp. We're here to answer all your questions.
              </p>
              
              <div className="space-y-6">
                <div className="flex items-center gap-5 p-5 rounded-2xl bg-teal-900/40 border border-teal-800/50 backdrop-blur-sm">
                  <div className="w-12 h-12 rounded-2xl bg-teal-800 flex items-center justify-center">
                    <PhoneCall className="w-6 h-6 text-teal-300" />
                  </div>
                  <div>
                    <p className="text-xs text-teal-300 font-bold uppercase tracking-widest mb-1">Primary Contact</p>
                    <a href="tel:+919720507177" className="text-xl font-bold hover:text-teal-300 transition-colors">+91 9720507177</a>
                  </div>
                </div>
                <div className="flex items-center gap-5 p-5 rounded-2xl bg-teal-900/40 border border-teal-800/50 backdrop-blur-sm">
                  <div className="w-12 h-12 rounded-2xl bg-teal-800 flex items-center justify-center">
                    <Phone className="w-6 h-6 text-teal-300" />
                  </div>
                  <div>
                    <p className="text-xs text-teal-300 font-bold uppercase tracking-widest mb-1">Secondary Contact</p>
                    <a href="tel:+917394069509" className="text-xl font-bold hover:text-teal-300 transition-colors">+91 7394069509</a>
                  </div>
                </div>
                <div className="flex items-center gap-5 p-5 rounded-2xl bg-teal-900/40 border border-teal-800/50 backdrop-blur-sm">
                  <div className="w-12 h-12 rounded-2xl bg-teal-800 flex items-center justify-center">
                    <Mail className="w-6 h-6 text-teal-300" />
                  </div>
                  <div>
                    <p className="text-xs text-teal-300 font-bold uppercase tracking-widest mb-1">Email Address</p>
                    <a href="mailto:eventsathi.co.in@gmail.com" className="text-lg font-bold hover:text-teal-300 transition-colors break-all">eventsathi.co.in@gmail.com</a>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <button 
                onClick={() => setCurrentPage('about')}
                className="text-sm font-bold text-teal-900 hover:underline text-left"
              >
                Learn More About Us
              </button>

              <div className="mt-6 p-6 rounded-2xl border border-teal-800/50 bg-teal-900/20 backdrop-blur-sm flex items-center gap-4">
                <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse" />
                <span className="text-sm font-medium text-teal-200">Usually responds within 15 minutes</span>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Admin Dashboard (Only visible to admin) */}
      {isAdmin && (
        <section className="py-24 px-6 bg-teal-950 text-white">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-12">
              <div>
                <h2 className="text-4xl font-bold tracking-tight mb-4">Admin Dashboard</h2>
                <p className="text-teal-200/60 max-w-xl">Manage incoming booking requests and view user data.</p>
              </div>
              <div className="flex bg-teal-900/50 p-1.5 rounded-2xl border border-teal-800/50 backdrop-blur-sm">
                {(['all', 'pending', 'confirmed', 'completed'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setAdminFilter(filter)}
                    className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
                      adminFilter === filter 
                        ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/20' 
                        : 'text-teal-400 hover:text-teal-200'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {bookings.filter(b => adminFilter === 'all' || b.status === adminFilter).length === 0 ? (
                <div className="p-20 text-center rounded-[3rem] border border-dashed border-teal-800 bg-teal-900/10">
                  <p className="text-teal-400 font-medium">No {adminFilter !== 'all' ? adminFilter : ''} booking requests found.</p>
                </div>
              ) : (
                bookings
                  .filter(b => adminFilter === 'all' || b.status === adminFilter)
                  .map((booking) => (
                    <motion.div 
                      layout
                      key={booking.id} 
                      className="p-8 rounded-[2.5rem] border border-teal-800 bg-teal-900/40 backdrop-blur-md flex flex-col md:flex-row justify-between gap-8 hover:border-teal-700 transition-colors"
                    >
                      <div className="space-y-6">
                        <div className="flex items-center gap-4">
                          <span className="px-4 py-1.5 rounded-full bg-teal-800/50 border border-teal-700/50 text-[10px] font-bold uppercase tracking-[0.2em] text-teal-300">
                            {booking.occasionType}
                          </span>
                          <span className="text-xs font-medium text-teal-500">
                            {booking.createdAt?.toDate().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold mb-2">{booking.userName}</h3>
                          <div className="flex flex-wrap gap-x-6 gap-y-2 text-teal-300/60 text-sm">
                            <span className="flex items-center gap-2 hover:text-teal-200 transition-colors cursor-default">
                              <Info className="w-4 h-4" />
                              {booking.email}
                            </span>
                            <span className="flex items-center gap-2 hover:text-teal-200 transition-colors cursor-default">
                              <Phone className="w-4 h-4" />
                              {booking.phone}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-start gap-3 text-sm text-teal-200/50 bg-teal-950/40 p-4 rounded-2xl border border-teal-800/30">
                          <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-teal-500" />
                          <p className="leading-relaxed">{booking.address}</p>
                        </div>
                      </div>
                      <div className="flex flex-col md:items-end justify-between gap-6">
                        <div className={`px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-[0.15em] ${
                          booking.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' : 
                          booking.status === 'confirmed' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' : 
                          'bg-green-500/10 text-green-500 border border-green-500/20'
                        }`}>
                          {booking.status === 'pending' ? 'NEW REQUEST' : booking.status}
                        </div>
                        
                        <div className="flex flex-wrap gap-2">
                          {booking.status !== 'confirmed' && (
                            <button 
                              onClick={() => updateBookingStatus(booking.id, 'confirmed')}
                              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-500 transition-all active:scale-95 shadow-lg shadow-blue-600/20"
                            >
                              Confirm
                            </button>
                          )}
                          {booking.status !== 'completed' && (
                            <button 
                              onClick={() => updateBookingStatus(booking.id, 'completed')}
                              className="px-5 py-2.5 rounded-xl bg-green-600 text-white text-xs font-bold hover:bg-green-500 transition-all active:scale-95 shadow-lg shadow-green-600/20"
                            >
                              Complete
                            </button>
                          )}
                          {booking.status !== 'pending' && (
                            <button 
                              onClick={() => updateBookingStatus(booking.id, 'pending')}
                              className="px-5 py-2.5 rounded-xl bg-teal-700 text-white text-xs font-bold hover:bg-teal-600 transition-all active:scale-95"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))
              )}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-[#f2fcfb] py-16 px-6 border-t border-teal-100/50">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-12">
            <div className="text-center md:text-left">
              <span className="text-2xl font-bold tracking-tighter text-teal-900">EVENTSATHI</span>
              <p className="text-sm text-teal-800/60 mt-2">Crafting unforgettable memories since 2026.</p>
            </div>
            
            <div className="flex items-center gap-4">
              <a 
                href="mailto:eventsathi.co.in@gmail.com" 
                className="w-12 h-12 rounded-full border border-teal-200 flex items-center justify-center text-teal-700 hover:bg-teal-900 hover:text-white transition-all active:scale-90"
                title="Email Us"
              >
                <Mail className="w-5 h-5" />
              </a>
              <a 
                href="https://wa.me/919720507177" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-12 h-12 rounded-full border border-teal-200 flex items-center justify-center text-teal-700 hover:bg-teal-900 hover:text-white transition-all active:scale-90"
              >
                <MessageCircle className="w-5 h-5" />
              </a>
              <a 
                href="https://www.instagram.com/event.sathi_?igsh=MWZmZjFiOGMxMzN4Zw==" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-12 h-12 rounded-full border border-teal-200 flex items-center justify-center text-teal-700 hover:bg-teal-900 hover:text-white transition-all active:scale-90"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a 
                href="#" 
                className="w-12 h-12 rounded-full border border-teal-200 flex items-center justify-center text-teal-700 hover:bg-teal-900 hover:text-white transition-all active:scale-90"
              >
                <Facebook className="w-5 h-5" />
              </a>
            </div>
          </div>
          
          <div className="pt-8 border-t border-teal-100/50 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs font-medium text-teal-800/40">
              © 2026 Event sathi. All rights reserved.
            </p>
            <div className="flex gap-6 text-xs font-medium text-teal-800/40">
              <button onClick={() => setCurrentPage('about')} className="hover:text-teal-900 transition-colors">About Us</button>
            </div>
          </div>
        </div>
      </footer>

      {/* Scroll to Top */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 20 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-8 right-8 w-14 h-14 bg-teal-900 text-white rounded-full shadow-2xl flex items-center justify-center z-50 hover:bg-teal-800 transition-all active:scale-90"
          >
            <ChevronRight className="w-6 h-6 -rotate-90" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
