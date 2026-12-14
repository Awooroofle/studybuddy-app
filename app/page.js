'use client';

import './globals.css';
import { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { pb } from '@/lib/api';
import { 
  Bookmark, Plus, X, Sparkles, Clock, Bell, 
  Calendar as CalendarIcon, Trash2, ChevronLeft, ChevronRight, 
  Camera, FileText, Check, Sun, Moon, ExternalLink, 
  Send, Bot, CheckSquare, Square, RotateCcw, CheckCircle2,
  User, Settings, LogOut, KeyRound, Smartphone,
  ShieldAlert, FileUp, Bold, Underline, Heading1, Heading2, Code, Link as LinkIcon, Minus, Upload, List, Highlighter, ChevronRight as ChevronRightIcon, ChevronLeft as ChevronLeftIcon, Edit, Globe, ShieldCheck, AlertTriangle, Play, Pause, RefreshCw, Mail, UploadCloud, GripVertical, Search, Palette, Image as ImageIcon, MoveVertical, Grid3x3,
  ChevronDown, ChevronUp, Type, Volume2, Italic
} from 'lucide-react';

// [UTILITY] Safely sets items in localStorage, catching quota exceeded errors which happen on older devices or with heavy usage.
function safeSetLocalStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn("Storage quota exceeded, skipping local cache.");
  }
}

// [COMPONENT] SVG wrapper for the Google Auth Icon to keep the main JSX clean.
function GoogleIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
    </svg>
  );
}

// [COMPONENT] Handles swiping and automatic rotation of spot images.
function ImageCarousel({ images, onClick }) {
  const [idx, setIdx] = useState(0);
  const touchStartX = useRef(0);
  
  if (!images || images.length === 0) return null;

  useEffect(() => {
    if (images.length <= 1) return;
    const timer = setInterval(() => {
      setIdx((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    }, 3000);
    return () => clearInterval(timer);
  }, [images]);

  const handleTouchStart = (e) => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchEnd = (e) => {
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 40) setIdx((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    else if (diff < -40) setIdx((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  return (
    // [UI STRUCTURE] This div sets up a relative container to allow absolute positioning of navigation arrows and indicator dots over the image.
    <div className="relative w-full h-48 group overflow-hidden bg-slate-900 cursor-pointer rounded-t-2xl" onClick={onClick} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
       <img src={images[idx]} alt="Study Spot" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
       {images.length > 1 && (
         <>
           <div className="absolute inset-y-0 left-0 hidden md:flex items-center px-2"><button onClick={(e) => { e.stopPropagation(); setIdx(idx === 0 ? images.length-1 : idx-1); }} className="p-1.5 bg-black/40 hover:bg-black/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition shadow-lg backdrop-blur-sm"><ChevronLeft className="w-5 h-5"/></button></div>
           <div className="absolute inset-y-0 right-0 hidden md:flex items-center px-2"><button onClick={(e) => { e.stopPropagation(); setIdx(idx === images.length-1 ? 0 : idx+1); }} className="p-1.5 bg-black/40 hover:bg-black/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition shadow-lg backdrop-blur-sm"><ChevronRight className="w-5 h-5"/></button></div>
           <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">{images.map((_, i) => (<div key={i} className={`h-1.5 rounded-full transition-all ${i === idx ? 'w-4 bg-blue-500' : 'w-1.5 bg-white/60'}`} />))}</div>
         </>
       )}
    </div>
  );
}

// --- DATE FORMATTING HELPERS ---
function convertToInputDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function convertFromInputDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, day] = dateStr.split('-');
  const d = new Date(y, m - 1, day);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[d.getMonth()]} ${d.getDate()} ${d.getFullYear()}`;
}

function parseEventDate(dateStr) {
  const parsed = new Date(dateStr);
  return isNaN(parsed.getTime()) ? new Date() : parsed;
}

function formatGroupHeader(dateStr) {
  const dateObj = parseEventDate(dateStr);
  return dateObj.getFullYear() === new Date().getFullYear() ? `${dateObj.getDate()} ${dateObj.toLocaleString('en-US', { month: 'short' })}` : `${dateObj.getDate()} ${dateObj.toLocaleString('en-US', { month: 'short' })} ${dateObj.getFullYear()}`;
}

// [UTILITY] Sorts events chronologically, then groups them into an object based on their formatted date strings for sectioned rendering.
function groupAndSortEvents(eventsList) {
  const sorted = [...eventsList].sort((a, b) => parseEventDate(`${a.date} ${a.time || '00:00'}`) - parseEventDate(`${b.date} ${b.time || '00:00'}`));
  const groups = {};
  sorted.forEach((evt) => { if (!groups[evt.date]) groups[evt.date] = []; groups[evt.date].push(evt); });
  return groups;
}

const UI_DICTIONARY = { en: { studySpots: "Student Spots", calendar: "Calendar", notes: "Nullable Notes", scheduled: "Scheduled Events", guestMode: "GUEST MODE", cloudSynced: "CLOUD SYNCED", settings: "Settings & Permissions", themeMode: "Theme Mode", lightMode: "Light Mode", darkMode: "Dark Mode", cameraAccess: "Camera Access", save: "Save", logout: "Logout", welcome: "Welcome to StudyBuddy", tcTitle: "Terms & Conditions & AI Privacy Policy", acceptTc: "Accept & Continue", aiWarning: "AI models can make mistakes. Please verify important dates and schedules.", manualAdd: "Add Manual Event", aiHelper: "AI Event Helper", timerTitle: "Study / Focus Timer" } };
const NOTE_COLORS = ["#ef4444", "#f97316", "#f59e0b", "#eab308", "#84cc16", "#22c55e", "#10b981", "#14b8a6", "#06b6d4", "#0ea5e9", "#0284c7", "#3b82f6", "#6366f1", "#8b5cf6", "#a855f7", "#d946ef", "#ec4899", "#f43f5e", "#57534e", "#78716c", "#a8a29e", "#d6d3d1", "#e7e5e4", "#0f172a", "#1e293b", "#020617"];

// [DATA] Organized categories mapped to their specific types.
const SPOT_CATEGORIES = [
  { id: 'cat-study', name: "Quiet Study & Focus", icon: <FileText className="w-4 h-4 text-emerald-400" />, types: ["Library", "Co-working Space", "Co-working Network", "Cafe", "Bookstore / Cafe"] },
  { id: 'cat-animals', name: "Animal Companions", icon: <Bot className="w-4 h-4 text-orange-400" />, types: ["Cat Cafe", "Dog Cafe"] },
  { id: 'cat-private', name: "Private Hangouts", icon: <KeyRound className="w-4 h-4 text-purple-400" />, types: ["Private Hangout"] },
  { id: 'cat-culture', name: "Arts, Culture & Discovery", icon: <Globe className="w-4 h-4 text-blue-400" />, types: ["Museum", "Science Centre", "Museum / Edutainment", "Arts & Culture", "Arts Centre"] },
  { id: 'cat-gaming', name: "Gaming & Entertainment", icon: <Play className="w-4 h-4 text-pink-400" />, types: ["Board Games Cafe", "Game Cafe", "Internet Cafe", "Arcade", "Cinema"] },
  { id: 'cat-active', name: "Active, Adrenaline & Adventure", icon: <RotateCcw className="w-4 h-4 text-red-400" />, types: ["Escape Room", "Trampoline Park", "Sports Facility", "Indoor Activity Park", "Adventure Park", "Suspended Playground", "Indoor Go-Karting", "Outdoor Adventure", "Tactical Simulator", "VR Sim Racing", "Shooting Range", "Archery Range"] },
  { id: 'cat-mega', name: "Mega Hubs & Retail", icon: <Grid3x3 className="w-4 h-4 text-indigo-400" />, types: ["Convention Hub", "Youth Hub", "Retail Hub", "Mega Mall", "Hobby Hub", "Hobby Store"] }
];

// [COMPONENT] Interactive geometric shape that pops on click and respawns from the bottom.
function AnimatedShape({ shapeClass, duration, delay, children }) {
  const [popped, setPopped] = useState(false);
  const [spawnCount, setSpawnCount] = useState(0);

  const handlePop = (e) => {
    e.stopPropagation();
    if (popped) return;
    setPopped(true);
    
    // Wait for the 0.5s pop explosion to finish, then force a hard respawn
    setTimeout(() => {
      setPopped(false);
      setSpawnCount(prev => prev + 1);
    }, 500); 
  };

  return (
    <div 
      key={spawnCount} // Forces React to completely restart the HTML element
      className={`shape-layer flex items-center justify-center ${shapeClass}`}
      style={{ 
        animationDuration: duration, 
        animationDelay: spawnCount === 0 ? delay : '0s', 
        pointerEvents: 'auto', 
        cursor: 'crosshair' 
      }}
      onClick={handlePop}
    >
      <svg 
        className={`w-full h-full ${popped ? 'shape-popped' : 'transition-colors duration-300'}`} 
        style={{ overflow: 'visible', filter: 'drop-shadow(0 0 8px currentColor)' }}
        viewBox="0 0 100 100" 
        fill="transparent" 
        stroke="currentColor" 
        strokeWidth="8"
      >
        {children}
      </svg>
    </div>
  );
}

export default function StudyBuddyMobile() {
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => { setIsMounted(true); }, []);

  const [isEventCoverModalOpen, setIsEventCoverModalOpen] = useState(false);
  const [eventCoverDragY, setEventCoverDragY] = useState(null);
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') return localStorage.getItem('studybuddy_theme') || 'dark';
    return 'dark';
  });
  const [lang, setLang] = useState('en');
  
  // [STATE] activeTab initializes by checking localStorage first, enabling persistence on page refresh.
  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('studybuddy_activeTab') || 'calendar';
    }
    return 'calendar';
  });
  const activeTabRef = useRef(activeTab);
  
  const [searchQuery, setSearchQuery] = useState('');
  const spotlightMatchRef = useRef(null);
  const [collapsedCategories, setCollapsedCategories] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('studybuddy_collapsed_spots');
      return saved ? JSON.parse(saved) : {};
    }
    return {};
  });

  const toggleCategory = (categoryId) => {
    setCollapsedCategories(prev => {
      const next = { ...prev, [categoryId]: !prev[categoryId] };
      safeSetLocalStorage('studybuddy_collapsed_spots', next);
      return next;
    });
  };

  // Bind Ctrl + F / Cmd + F to Custom Spotlight Search Bar
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        const searchInput = document.querySelector('header input[type="text"]');
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // --- NEW MCQ QUIZ STATES ---
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState([]); // Array of parsed JSON questions
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState(null);
  const [showAnswerReview, setShowAnswerReview] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);

  // Dynamic Dimming Logic
  const searchLen = searchQuery.trim().length;
  let dimmerOpacity = 0;
  if (searchLen === 1) dimmerOpacity = 0.3;
  else if (searchLen === 2) dimmerOpacity = 0.6;
  else if (searchLen >= 3) dimmerOpacity = 0.85;
  const isSearchActive = searchLen >= 3;
  
  const [authMode, setAuthMode] = useState('gateway');
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [userSession, setUserSession] = useState({ isGuest: false, user: null });
  const [authTab, setAuthTab] = useState('login');
  const [authForm, setAuthForm] = useState({ username: '', email: '', password: '' });
  
  const [isNameModalOpen, setIsNameModalOpen] = useState(false);
  const [customDisplayName, setCustomDisplayName] = useState('');
  const [showTcModal, setShowTcModal] = useState(false);
  const [showTcRejected, setShowTcRejected] = useState(false); // 304 screen trigger
  const [showVerifyPrompt, setShowVerifyPrompt] = useState(false);

  // 1. SETTINGS STATE (Includes showEffects)
  const [userSettings, setUserSettings] = useState({ 
    cameraAccess: true, 
    fileAccess: true, 
    gmailNotifications: true, 
    gmailAddress: '', 
    showTimer: true, 
    alarmVolume: 1.0, 
    fontSize: 15,
    hideWarnings: false,
    showEffects: true // Master switch for background effects
  });

  // 2. SETTINGS LOAD & PARALLAX SCROLL LISTENER
  useEffect(() => {
    const hidden = localStorage.getItem('studybuddy_hide_warnings') === 'true';
    const savedVol = localStorage.getItem('studybuddy_alarm_volume');
    const savedFont = localStorage.getItem('studybuddy_font_size');
    const savedEffects = localStorage.getItem('studybuddy_show_effects');
    
    const effectsEnabled = savedEffects !== null ? savedEffects === 'true' : true;

    setUserSettings(prev => ({
      ...prev, 
      hideWarnings: hidden,
      alarmVolume: savedVol !== null ? parseFloat(savedVol) : 1.0,
      fontSize: savedFont !== null ? parseInt(savedFont, 10) : 16,
      showEffects: effectsEnabled
    }));

    if (typeof window !== 'undefined') {
      const handleScroll = () => {
        if (!effectsEnabled) return;
        // Pushes shapes up faster when scrolling down, sinks them when scrolling up
        document.documentElement.style.setProperty('--scroll-parallax', `-${window.scrollY * 0.4}px`);
      };
      window.addEventListener('scroll', handleScroll, { passive: true });
      return () => window.removeEventListener('scroll', handleScroll);
    }
  }, []);

  // 3. UNTOUCHED TRANSLATION TOOL
  // [GLOBAL AUTO-TRANSLATE] Injects Google Translate to dynamically translate user notes, events, and UI
  useEffect(() => {
    window.googleTranslateElementInit = () => {
      const el = document.getElementById('google_translate_element');
      if (el && el.innerHTML === '') {
        new window.google.translate.TranslateElement({
          pageLanguage: 'en'
        }, 'google_translate_element');
      }
    };

    if (typeof window !== 'undefined' && !document.getElementById('google-translate-script')) {
      const script = document.createElement('script');
      script.id = 'google-translate-script';
      script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);


  // [GLOBAL FONT SCALING ENGINE] Applies the font size globally to root HTML
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Tailwind uses 'rem' for everything. Changing the root pixel size perfectly scales the entire app UI!
      document.documentElement.style.fontSize = `${userSettings.fontSize}px`;
    }
  }, [userSettings.fontSize]);
  const [editableUsername, setEditableUsername] = useState('');
  const [newPasswordUpdate, setNewPasswordUpdate] = useState('');
  const [isNotesDrawerOpen, setIsNotesDrawerOpen] = useState(false);

  const [selectedCalendarEvent, setSelectedCalendarEvent] = useState(null);
  const [loadingMilestones, setLoadingMilestones] = useState(false);
  const [selectedSpot, setSelectedSpot] = useState(null);
  const calendarEditableRef = useRef(null);

  const [timerMinutes, setTimerMinutes] = useState(25);
  const [timerSecondsInput, setTimerSecondsInput] = useState(0);
  const [totalSecondsLeft, setTotalSecondsLeft] = useState(1500);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerTitle, setTimerTitle] = useState('Focus Session');
  const [isScreenShaking, setIsScreenShaking] = useState(false);

  // Expanded Study Spots Data (Full 55-item array)
  const [studySpots] = useState([
    { id: 's1', name: 'The Cat Cafe', type: 'Cat Cafe', desc: 'At The Cat Cafe, we strive to provide the perfect combination of cats, coffee, tea and pastries. We want to create an environment where you can interact with felines, safely. Our Cats were all once strays, so don’t be surprised if they look familiar to you. We believe in Adopt and Don’t Shop and hope that through interacting with ex-strays in the cafe, more cats would be adopted instead of being purchased via breeders or kitten mills.We offer freshly brewed coffee, top-notch tea and freshly baked pastries. Come on here to have both your taste buds and furry instincts satisfied!.', images: ['https://inline.imgix.net/branch/-MtLYdCB0cHt-kca6N0E:inline-live-2-null-36112745-c46b-4356-a3e6-95563f5aefe1_Bugis_Rail%20Mall.png?auto=format&dpr=1&fit=crop&fm=jpg&h=456&w=1140', 'https://inline.imgix.net/branch/-MtLYdCB0cHt-kca6N0E:inline-live-2-null-13ffeb46-50b0-4714-b0b3-f803f4c0d922_Bugis%20-1.jpg?auto=format&dpr=1&fit=crop&fm=jpg&h=456&w=1140', 'https://inline.imgix.net/branch/-MtLYdCB0cHt-kca6N0E:inline-live-2-null-ac226400-f531-4121-8b74-49f68cc581a1_Bugis%20-2.jpg?auto=format&dpr=1&fit=crop&fm=jpg&h=456&w=1140'], url: 'http://thecatcafe.sg/' },
    { id: 's2', name: 'Cat Paradise', type: 'Cat Cafe', desc: "At Cat Paradise, we've extended our commitment to cat welfare by offering affordable yet high-quality cat boarding services. Whether you're planning a trip or just need a little pampering for your feline friend, our experienced and caring staff are here to cater to their every need.", images: ['https://static.wixstatic.com/media/f18640_c3032ab54c0a40f29053c396351737e9~mv2.png/v1/fill/w_1226,h_525,al_c,q_90,usm_0.66_1.00_0.01,enc_avif,quality_auto/f18640_c3032ab54c0a40f29053c396351737e9~mv2.png', 'https://static.wixstatic.com/media/f18640_786001011c8545109bcb14483f6b67e7~mv2.jpg/v1/fill/w_1857,h_1003,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/f18640_786001011c8545109bcb14483f6b67e7~mv2.jpg', 'https://static.wixstatic.com/media/f18640_fbcac91cd5084af3b654ff71b97fb04c~mv2.jpg/v1/fill/w_614,h_614,fp_0.50_0.50,q_85,usm_0.66_1.00_0.01,enc_auto/f18640_fbcac91cd5084af3b654ff71b97fb04c~mv2.jpg'], url: 'https://www.catparadisesg.com/catcafe?gad_source=1&gad_campaignid=21674633947&gclid=CjwKCAjw1bvTBhBbEiwAzbP8L0thL9i2BheBgHZ-4MC-REV2PbEyCIre4Qhu2FvXwF7koBJo8rYGNRoCQvIQAvD_BwE' },
    { id: 's3', name: 'World of Paws', type: 'Dog Cafe', desc: 'World of Paws is a play home built for George and furfriends, where they love to hang around, play with one another and many lovely visitors too! Children, teens & adults alike will have a blast hanging out, snuggling close and taking pictures with our family of adorable Woofers in a love-filled environment!', images: ['https://worldofpaws.com.sg/wp-content/uploads/2022/12/1.jpg', 'https://worldofpaws.com.sg/wp-content/uploads/2022/12/7-1024x393.png','https://worldofpaws.com.sg/wp-content/uploads/2022/12/6.png'], url: 'https://worldofpaws.com.sg/' },
    { id: 's4', name: 'Huggs Collective', type: 'Cafe', desc: 'Fueled by purpose, we embrace the journey it takes to keep the trust and relationships you build with us. We’re the baristas who know coffee the way you should enjoy it. Our commitment to crafting the perfect cup begins with our secret ingredient: our very own roasted coffee beans.', images: ['https://s.yimg.com/lo/mysterio/api/c07adb3f9bc303563efebeaca0825cb0043bb282717c19193a9f21ef1d97c6db/lightyear_networkapi/resizefill_w960;quality_80;format_webp/https:%2F%2Fmedia.zenfs.com%2Fen%2Fsethlui.com%2F835f149bc3ea6c195054cd8c9ea4009a', 'https://dam.mediacorp.sg/image/upload/s--nwQBK1y6--/c_fill,g_auto,h_676,w_1200/fl_relative,g_south_east,l_mediacorp:cna:watermark:2021-08:cna,w_0.1/f_auto,q_auto/v1/mediacorp/cna/image/2022/07/20/exterior_1.jpeg?itok=CmebyjYR','https://laptopfriendly.co/images/places/singapore/huggs-collective-jem/huggs-collective-jem%20other%20huggs-collective-jem-other%20.jpg', 'https://middleclass.sg/wp-content/uploads/2021/12/Huggs-Collective-Maxwell.jpg','https://huggscoffee.com/cdn/shop/files/Canned_Filter_Coffee.jpg?v=1731915923&width=623'], url: 'https://huggscoffee.com/pages/locations' },
    { id: 's5', name: 'Starbucks', type: 'Cafe', desc: 'Starbucks coffee houses offer more than the finest coffee sourced from across the globe. Friendly people, great music and a comfortable upbeat meeting place create the famous Starbucks Experience. The layout and atmosphere of Starbucks stores is specifically designed to be cosy and intimate, while at the same time providing people with their own personal space to use as they wish.', images: ['https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSq2KnQJXcCD-G_ZTLEFQEu_jyUUeTBbA_Thg&s', 'https://asset.thekallang.com.sg/adobe/assets/urn:aaid:aem:3731c8cf-c545-4148-8fd3-493afd38580b/as/asset.png','https://starbuckssecrettmenu.com/wp-content/uploads/2025/10/Starbucks-Secret-Menu-1.webp'], url: 'https://www.starbucks.com.sg/stores/' },
    { id: 's6', name: 'The Coffee Bean & Tea Leaf', type: 'Cafe', desc: 'The Coffee Bean & Tea Leaf® selects from the top 1% of Arabica beans from the world’s best growing regions in East Africa, Latin America, and the Pacific. We roast in small batches at our facility in Camarillo, CA, where we find the roast that best suits the beans from each origin and captures what makes each country’s coffee unique. In other words, we don’t do anything halfway.', images: ['https://www.coffeebean.com.sg/media/wysiwyg/world-of-tea/SG/collection-feature.png', 'https://www.edb.gov.sg/content/dam/edb-en/business-insights/insights/why-the-coffee-bean-tea-leaf-has-its-global-headquarters-in-singapore/why-the-coffee-bean-tea-leaf-has-its-global-headquarters-in-singapore-1170x550.webp','https://farm1.staticflickr.com/619/21615903762_c5e9a056c8_b.jpg'], url: 'https://www.coffeebean.com.sg/' },
    { id: 's7', name: 'Spatial SG', type: 'Co-working Space', desc: 'Spatial provides highly accessible, affordable, and fully-equipped co-working spaces designed with students and remote workers in mind. Whether you need a quiet corner for deep study, high-speed Wi-Fi, or a collaborative desk to discuss group projects, Spatial provides a distraction-free environment to get things done.', images: ['https://media.licdn.com/dms/image/v2/C561BAQGajRkeH4GvNw/company-background_10000/company-background_10000/0/1611379746519/spatialcollective_cover?e=2147483647&v=beta&t=dq2o8KinG_wb-uOkYOLJKml5n18-_Y0ih_DnL1i1qJg', 'https://www.servicedoffice.com/logos/profile/54b39afb14693f8697c9daea63712df1.jpeg', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvjBrCp3lyOOgznR9QeOqnk7x-mY5i0Tcivg&s'], url: 'https://spatial.sg/' },
    { id: 's8', name: 'Staytion', type: 'Co-working Space', desc: 'Staytion redefines co-working by transforming MRT stations and accessible transit nodes into highly productive, fully-equipped workspaces. Enjoy reliable high-speed Wi-Fi, private pods, and quiet desks right on your daily commute.', images: ['https://gostaytion.com/_next/image?url=https%3A%2F%2Fcdn.gostaytion.com%2F7d71e4f0-8d8b-4fb0-be51-b25b79b909c1&w=3840&q=75', 'https://gostaytion.com/_next/image?url=https%3A%2F%2Fcdn.gostaytion.com%2F6c810514-81a2-4398-9406-ada20d2f52ab.webp&w=3840&q=75', 'https://gostaytion.com/_next/image?url=https%3A%2F%2Fcdn.gostaytion.com%2Fc9c91a18-3c78-4e7b-87ae-23496ad970ce.webp&w=3840&q=75'], url: 'https://gostaytion.com/' },
    { id: 's9', name: 'Deskimo', type: 'Co-working Network', desc: 'Deskimo is an innovative app that grants you on-demand access to a vast network of professional co-working spaces and executive lounges across Singapore. Pay only for the time you use, making it the ultimate flexible solution for nomadic students and remote workers.', images: ['https://production-deskimo-wordpress.s3.ap-southeast-1.amazonaws.com/wp-content/uploads/2021/08/28113548/Crane-3.png', 'https://www.deskimo.com/wp-content/plugins/deskimo/public/assets/images/deskimo-default-image.jpg', 'https://production-deskimo-wordpress.s3.ap-southeast-1.amazonaws.com/wp-content/uploads/2023/04/18105159/home-sidebyside-2.png'], url: 'https://www.deskimo.com/' },
    { id: 's10', name: 'National Library Singapore', type: 'Library', desc: 'If you wanted a quiet place to read or study? The National Library might be the best place to go to, it has many locations, find one near you!', images: ['https://www.nlb.gov.sg/main/-/media/NLBMedia/Images/Visit-Us/Libraries/CLL/Library-Images/Central-Library-Supplementary-Images-4-Singapore-Alcove.jpg', 'https://dam.mediacorp.sg/image/upload/s--6h5oQ319--/c_fill,g_auto,h_676,w_1200/f_auto,q_auto/v1/tdy-migration/20200828_nlb_facebook.jpg?itok=5rKiYvWC','https://www.nlb.gov.sg/main/-/media/NLBMedia/Images/Visit-Us/Libraries/CLL/Library-Images/Central-Library-Supplementary-Images-1-Childrens-Biodiversity-Library-by-Singapore-Oceanarium.jpg'], url: 'https://www.nlb.gov.sg/main/home' },
    { id: 's11', name: 'The Zall Bookstore 卓爾書店', type: 'Bookstore / Cafe', desc: 'A gorgeous haven for book lovers, The Zall Bookstore offers a rich collection of literature, art, and cultural books, strongly focusing on Chinese literature. With an integrated cafe, beautifully designed seating areas, and a tranquil atmosphere, it is the perfect spot to dive into a book or focus on light studying.', images: ['https://media.timeout.com/images/105745591/400/225/image.webp', 'https://ik.imagekit.io/zbv7hxlnw/merchantHeroImages/wheelock-place/wheelock-place-zall-bookstore/660-2I4A0899.jpg?tr=w-600%2Cq-60', 'https://thesmartlocal.com/wp-content/uploads/2022/05/image3-15.jpg'], url: 'https://www.sgculturepass.gov.sg/bookstores/tzb238880?lang=en' },
    { id: 's12', name: 'The mind Cafe', type: 'Board Games Cafe', desc: 'A wonderful place to go with a group of friends to hang out at and play boardgames at!', images: ['https://themindcafe.sg/wp-content/uploads/2022/03/Mega-Store-Front.jpg', 'https://dynamic-media-cdn.tripadvisor.com/media/photo-o/29/10/07/f1/choose-from-over-800.jpg?w=900&h=500&s=1','https://themindcafe.sg/wp-content/uploads/2022/07/retail1.jpg'], url: 'https://themindcafe.sg/' },
    { id: 's13', name: 'Play Nation', type: 'Game Cafe', desc: 'Filled with Board games, card games, Nintendo to TV, drums, guitar and many more! This Cafe serves food aswell a good place to unwind and have fun gaming here!', images: ['https://thesmartlocal.com/wp-content/uploads/2024/07/Playnation-Dhoby-Ghaut-Singapore-1024x536.png', 'https://static.mothership.sg/1/2022/12/Play-Nation_1.png','https://playnation.com.sg/cdn/shop/files/website_banner-01_edb41cee-bc57-4ec2-ad30-040d878b4e34_3887x.png?v=1679898428'], url: 'https://playnation.com.sg/' },
    { id: 's14', name: 'Elixir Esports', type: 'Internet Cafe', desc: 'Elixier Esports has made Galaxy Cafe, Wanyo Cafe and has many locations opened with public and private rooms for people to game on with snacks, dart board games, pool and lounges do note these are specific locations! Go check them out.', images: ['https://elixir-sport01-1327638478.cos.ap-singapore.myqcloud.com/2025/06/12/555c6b539cc017d4c68babe50307678f0d3a5026136cac5401eb24fa790c5f63097.png','https://elixir-sport01-1327638478.cos.ap-singapore.myqcloud.com/2025/06/12/熊954ee21af1fe45ea9a4732fb0562ccc2013185d9675448bd98e88733bed34d76.jpg', 'https://elixir-sport01-1327638478.cos.ap-singapore.myqcloud.com/2025/06/12/3122e8a4a22554842bcc19a8aa0130111d894424b0d0749be9ba1911991e6c5c5.jpg', 'https://elixir-sport01-1327638478.cos.ap-singapore.myqcloud.com/2025/06/12/6a5d59b8a9973457580d85fb06531e5fd73cb77b5a056414585305e69a702d2b0.jpg', 'https://elixir-sport01-1327638478.cos.ap-singapore.myqcloud.com/2025/06/12/2cabc1f65f6174775a31d62d654ef09c34a1afe74ee1d4e37a601ae4eb07c8e94.png'], url: 'https://www.elixiresports.com/' },
    { id: 's15', name: 'Cow Play Cow Moo', type: 'Arcade', desc: 'One of Singapore’s most famous arcade chains, Cow Play Cow Moo offers endless fun with a massive variety of claw machines, ticket redemption games, and classic arcade cabinets. Gather your friends, win tickets, and exchange them for incredible licensed merchandise and prizes!', images: ['https://www.cpcm.com.sg/media/wysiwyg/locations/loc_update2024/Loc_HM.png', 'https://www.shout.sg/wp-content/uploads/2022/11/DSC04877-scaled.jpg', 'https://www.freemalaysiatoday.com/cdn-cgi/image/width=3840,quality=80,format=auto,fit=scale-down,metadata=none,dpr=1,onerror=redirect/https://media.freemalaysiatoday.com/wp-content/uploads/2024/03/07d3676f-lifestyle-exterior-190324.webp'], url: 'https://www.cpcm.com.sg/' },
    { id: 's16', name: 'Timezone', type: 'Arcade', desc: 'Timezone is the ultimate family and youth entertainment center. Featuring state-of-the-art arcade games, VR experiences, bumper cars, and bowling at select venues. Play games, hit the jackpot, and redeem your hard-earned tickets for fantastic prizes at their massive prize shops.', images: ['https://www.timezonegames.com/media/iuoljl0x/web_page_banner_-_location_768_412.jpg', 'https://www.timezonegames.com/media/yftkm433/game-and-attraction2_768_412.jpg', 'https://thesmartlocal.com/wp-content/uploads/2023/04/timezone-orchard-xchange-cover-image.png'], url: 'https://www.timezonegames.com/en-sg/play/' },
    { id: 's17', name: 'CozyPlace', type: 'Private Hangout', desc: 'Need a private space to chill? CozyPlace provides extremely comfortable, aesthetic private rooms equipped with large screens, Netflix, board games, and plush seating. It is the absolute perfect getaway for small friend groups or couples looking to binge-watch shows or game in complete privacy.', images: ['https://images.squarespace-cdn.com/content/v1/60b8d71a4f0ef07e2050c341/372c38d4-8f18-469c-934c-4f03f2136823/WhatsApp+Image+2023-03-14+at+10.42.33+PM.jpg', 'https://cozyplace.simplybook.asia/uploads/cozyplace/image_files/preview/2bd75e4e426c096108b4b4e3431898bb.png', 'https://i.postimg.cc/mDNFHGVn/Whats-App-Image-2025-05-15-at-7-11-52-PM-(1).jpg'], url: 'https://cozyplace.sg/' },
    { id: 's18', name: 'Cosy Corner', type: 'Private Hangout', desc: 'Need an aesthetic, completely private room to hang out, watch Netflix, or game with friends? Cosy Corner provides beautifully designed, fully equipped private rooms for uninterrupted bonding time and relaxation.', images: ['https://gostaytion.com/_next/image?url=https%3A%2F%2Fcdn.gostaytion.com%2Fae153f1e-c717-4b34-aafa-bec31d178751.webp&w=3840&q=75', 'https://gostaytion.com/_next/image?url=https%3A%2F%2Fcdn.gostaytion.com%2F7fc73c24-0351-4e87-aa23-9879383d4dc3.webp&w=3840&q=75', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSVmZL-gf8m9IwHkbVK7JNhmeFl8nW-a5ECpA&s'], url: 'https://cosycorner.sg/' },
    { id: 's19', name: 'LOST SG', type: 'Escape Room', desc: 'LOST SG is a highly immersive, high-tech escape room experience in Singapore. Gather your friends to solve intricate puzzles, decipher cryptic clues, and escape from thrilling, themed rooms within the time limit. Perfect for team bonding and testing your problem-solving skills!', images: ['https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRMsrB2MoWD0E6xb5zdwahaXTxsHNc2HyFjwA&s', 'https://sethlui.com/wp-content/uploads/2024/04/LOST-SG-4-1.jpg', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcREdqI6B-rRK-0XeXzxH0p4sQlurXn8U4Mznw&s'], url: 'https://lost.sg/' },
    { id: 's20', name: 'Xcape Singapore', type: 'Escape Room', desc: 'As one of the largest and most popular escape room providers in Singapore, Xcape offers a variety of movie-themed and horror-themed escape rooms. Expect top-notch production design, elaborate mechanics, and brain-teasing puzzles that guarantee an adrenaline-pumping adventure.', images: ['https://xcape.sg/wp-content/uploads/2025/09/xcape-storefront.jpg', 'https://res.klook.com/images/fl_lossy.progressive,q_65/c_fill,w_1295,h_862/w_80,x_15,y_15,g_south_west,l_Klook_water_br_trans_yhcmh3/activities/elebahh7aqgxv5av0s6b/XcapeSingaporeEscapeRooms.jpg', 'https://media-cdn.tripadvisor.com/media/attractions-splice-spp-674x446/06/8e/18/76.jpg'], url: 'https://xcape.sg/' },
    { id: 's21', name: 'Escape @ Science Centre', type: 'Escape Room', desc: 'Combining the thrill of escape rooms with the wonders of STEM, Escape @ Science Centre (ESC) offers unique, science-themed puzzle rooms. Work together to crack codes and solve physical puzzles in a fun, educational, and challenging environment!', images: ['https://assets.app.optical.gov.sg/science/production/published/collections/scb_happenings/%252Fescape-at-science-centre/8e2e839b-e41b-43d1-884e-114e35d7e639.jpg', 'https://media.timeout.com/images/106056192/image.jpg', 'https://media-cdn.tripadvisor.com/media/attractions-splice-spp-674x446/13/eb/79/ab.jpg'], url: 'https://www.science.edu.sg/whats-on/escape-at-science-centre' },
    { id: 's22', name: 'BOUNCE Singapore', type: 'Trampoline Park', desc: 'BOUNCE Singapore is a massive indoor trampoline park featuring interconnected trampolines, dodgeball courts, and a high-energy free-jumping arena. It is the perfect place to literally bounce off the walls, burn energy, and experience the thrill of flight in a completely safe, padded environment.', images: ['https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ7kMpqAr--bB0P5fqswWuxcOUGnfIlZfg_GA&s', 'https://bounceinc.com.sg/wp-content/uploads/2018/09/XPark1-2.jpg', 'https://bounceinc.com.sg/wp-content/uploads/2022/06/WhatsApp-Image-2022-06-21-at-12.03.38-PM.jpeg'], url: 'https://bounceinc.com.sg/' },
    { id: 's23', name: 'ActiveSG', type: 'Sports Facility', desc: 'ActiveSG provides affordable, accessible public sports facilities across Singapore. From swimming complexes and state-of-the-art gyms to badminton and basketball courts, it is the premier platform and destination for Singaporeans maintaining an active, healthy lifestyle.', images: ['https://isomer-user-content.by.gov.sg/46/999a84e9-ab99-41fa-a3c3-f9dd513eb0ab/Image%201%20(resized).jpg', 'https://www.activesgcircle.gov.sg/hubfs/Circle%202-0_2021-%20Circle%20Website%20Refresh/Image/ActiveSG%20Gym%20@%20TPY.webp', 'https://blog.moneysmart.sg/cdn-cgi/image/f=webp,q=85/https://cms-assets-production-sg.cdn-moneysmart.com/activesg_credits_swimming_pool_gym_hd_d6d5b53fc7.jpg'], url: 'https://activesg.gov.sg/home' },
    { id: 's24', name: 'SuperPark Singapore', type: 'Indoor Activity Park', desc: 'An all-in-one indoor activity park originating from Finland, featuring a massive array of sports, games, and adventure activities. It includes pedal car tracks, ninja warrior courses, baseball nets, and freestyle zones suitable for visitors of absolutely all ages.', images: ['https://www.superpark.com.sg/wp-content/uploads/2017/08/Adventure-City-1024x683.jpg', 'https://cdn.prod.website-files.com/5e3bef72f3a7cb5bd9d03afe/683829c87e704583e0efa4c1_SuperPark%20Singapore%20(21).webp', 'https://www.superpark.com.sg/wp-content/uploads/2024/02/Zip-400x267.jpg'], url: 'https://superpark.icu/index.html' },
    { id: 's25', name: 'Adventure HQ', type: 'Adventure Park', desc: 'Singapore\'s first and largest multi-installation indoor adventure center, located at HomeTeamNS. It features an exhilarating indoor roll glider, a massive multi-level indoor rock climbing wall, and an expansive challenge ropes course designed to push your limits.', images: ['https://www.hometeamns.sg/frontline/wp-content/uploads/2021/09/Adventure-HQ.jpg', 'https://www.hometeamns.sg/wp-content/uploads/2025/12/climbing-place.webp', 'https://www.hometeamns.sg/wp-content/uploads/2025/12/adventure-hq-slide2.webp'], url: 'https://onehome-facilities-portal.hometeamns.sg/booking/main/overview' },
    { id: 's26', name: 'AirZone', type: 'Suspended Playground', desc: 'The world\'s first indoor suspended net playground, floating beautifully in the atrium of City Square Mall. Experience the thrill of walking on bouncy nets, diving into suspended ball pits, and sliding down giant slides mid-air, several stories above the ground.', images: ['https://cdn.prod.website-files.com/5e3bef72f3a7cb5bd9d03afe/69367270577725733d15a87a_Airzone%20(33).webp', 'https://cdn.prod.website-files.com/5e3bef72f3a7cb5bd9d03afe/69366d3665a229545a6b4c0c_Airzone%20(16).webp', 'https://img.pagecloud.com/PRp4Y552nwbZhZaILicM0wuR6Lo=/1600x0/filters:no_upscale()/airzone/images/IMG_4317.jpeg'], url: 'https://airzone.sg/' },
    { id: 's27', name: 'HyperDrive (Sentosa)', type: 'Indoor Go-Karting', desc: 'An exhilarating indoor, multi-level electric go-kart circuit located on Sentosa Island. Experience highly competitive, gamified racing that seamlessly combines real-life physical driving with exciting virtual video game elements and boosts.', images: ['https://www.thepalawansentosa.com/wp-content/uploads/2023/04/HyperDrive-1-560x480-1-scaled-1.jpg', 'https://www.thepalawansentosa.com/wp-content/uploads/2023/04/HyperDrive-1446x542-1.jpg', 'https://cdn.prod.website-files.com/64df83e71198a43e07d5bf11/65c5c51af7168eb51424e45e_hyperdrive%203.jpg'], url: 'https://www.thepalawansentosa.com/hyperdrive/' },
    { id: 's28', name: 'Skyline Luge Sentosa', type: 'Outdoor Adventure', desc: 'Navigate down beautifully scenic outdoor tracks on a gravity-fueled luge cart. With multiple twisting tracks, fast hairpin corners, and stunning views of the Sentosa coastline, it\'s an iconic and exciting ride for thrill-seekers of all skill levels.', images: ['https://sentosa.skylineluge.com/cdn-cgi/image/quality=85,width=1920,height=1080,f=auto,fit=cover/https://media.skylineluge.com/sentosa/media/uploads/2024/04/19042738/Skyline-Luge-Singapore_friends-night-Luge_M.jpg', 'https://skylineluge.com/cdn-cgi/image/width=2048,quality=90,format=auto/https://media.skylineluge.com/wayfinder-row/media/uploads/2024/04/08205708/Skyline-Luge-Busan-friends-on-chairlift.jpg', 'https://dynamic-media-cdn.tripadvisor.com/media/photo-o/2e/fb/7b/16/caption.jpg?w=1200&h=900&s=1'], url: 'https://sentosa.skylineluge.com/' },
    { id: 's29', name: 'TactSim (HomeTeamNS)', type: 'Tactical Simulator', desc: 'Singapore’s first highly immersive indoor airsoft arena. Participate in realistic CQB (Close Quarters Battle) simulations and tactical shootout scenarios in a safe, controlled environment, perfect for team building and tactical training.', images: ['https://www.hometeamns.sg/frontline/wp-content/uploads/2021/11/TactSim2-scaled.jpg', 'https://thesmartlocal.com/wp-content/uploads/2020/11/HometeamNS-TactSim7.jpg', 'https://thesmartlocal.com/wp-content/uploads/2020/11/HometeamNS-TactSim13.jpg'], url: 'https://www.hometeamns.sg/tactsim/' },
    { id: 's30', name: 'VRace Room', type: 'VR Sim Racing', desc: 'A premium virtual reality simulation racing experience. Strap into high-end professional racing simulators equipped with forceful motion feedback and VR headsets to race on famous global tracks with breathtaking, heart-pounding realism.', images: ['https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUD1yXyaSlS8L52WEtYGU60rwB1h_JUJPjTA&s', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRgUhsH27Ee7pvIimNt62TZs_w-LFFzNybLkQ&s', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSHsqjaNnyhu-2d-mMh9gVZlAkl0sWVc2ahsw&s'], url: 'https://www.instagram.com/vrace_room/' },
    { id: 's31', name: 'SAFRA Indoor Air Weapons Range', type: 'Shooting Range', desc: 'A professional, extremely safe indoor shooting range designed for competitive and recreational air weapons shooting. It is the perfect location for honing your focus, precision, and discipline using specialized air rifles and pistols.', images: ['https://prd-afd-sitefinity-h0ardtc3d4awdubh.a01.azurefd.net/media-library/images/default-source/facilities/iawr/indoor-weapons-range-overview.jpg?sfvrsn=577976f0_2', 'https://prd-afd-sitefinity-h0ardtc3d4awdubh.a01.azurefd.net/media-library/images/default-source/interest-groups/shooting-club/card-size-website-photos-(1)8e333b1744494f7c91c1518233b466c4.png?sfvrsn=9b7a74af_0', 'https://img2.boatcdn.com/review_img/f74b12e9e3a02fddbb1ef3adc9f1bcda'], url: 'https://www.safra.sg/facilities-services/indoor-air-weapons-range' },
    { id: 's32', name: 'Salt & Light Archery', type: 'Archery Range', desc: 'Learn the elegant and ancient sport of archery in a relaxed, beginner-friendly environment. Offering excellent introductory courses and open ranges, it is a fantastic place to build immense focus, patience, and upper body strength.', images: ['https://static.wixstatic.com/media/6a45b5_845554f857414ad1a419f62f43c1cd01~mv2.jpeg/v1/fill/w_985,h_465,q_90,enc_avif,quality_auto/6a45b5_845554f857414ad1a419f62f43c1cd01~mv2.jpeg', 'https://static.wixstatic.com/media/6a45b5_824a043556724aefa4598abe90a23071~mv2.jpg/v1/fill/w_710,h_464,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/6a45b5_824a043556724aefa4598abe90a23071~mv2.jpg', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTt9xzCqOLfdJcZFS17CjRxtOZK_ZhMUDk31A&s'], url: 'https://www.slarchery.sg/ranges-west-coast' },
    { id: 's33', name: 'Golden Village (GV)', type: 'Cinema', desc: 'Singapore’s leading cinema exhibitor, Golden Village (GV) provides a premium movie-going experience. Featuring state-of-the-art visual and audio technologies, incredibly comfortable Gold Class seating options, and a fantastic selection of both local and international blockbuster films.', images: ['https://ik.imagekit.io/zbv7hxlnw/googleMerchantImages/vivo-city/vivo-city-golden-village/00_undefined?tr=w-706%2Cq-70', 'https://www.thebestsingapore.com/wp-content/uploads/2014/07/golden-village-vivocity.jpg', 'https://dam.mediacorp.sg/image/upload/s--p-4AvT9s--/c_fill,g_auto,h_676,w_1200/f_auto,q_auto/v1/8days-migration/golden-village-generic-main-pic-data.jpg?itok=PgJDJBsS'], url: 'https://www.gv.com.sg/' },
    { id: 's34', name: 'Shaw Theatres', type: 'Cinema', desc: 'Catch the latest cinematic releases at Shaw Theatres. Known for their incredible IMAX theatres and luxurious Lumiere seats, Shaw provides an immersive audio-visual experience for movie enthusiasts looking to enjoy their favorite films in total comfort.', images: ['https://shawsgqk.gumlet.io/fetch/https://snow-shaw-cdn.azureedge.net/prd/content/images/location/default/en-sg/stills-theatres-ShawTheatresJewel-01.jpg?w=500&dpr=1.3', 'https://snow-shaw-cdn.azureedge.net/prd/content/images/locations/default/en-sg/1-photo-1775624150775', 'https://snow-shaw-cdn.azureedge.net/prd/content/images/locations/default/en-sg/13-photo-1776844157660'], url: 'https://shaw.sg/' },
    { id: 's35', name: 'Science Centre Singapore', type: 'Science Centre', desc: 'Ignite your curiosity at the Science Centre Singapore! Featuring a wide range of interactive exhibits, immersive educational programs, and mind-boggling scientific displays, it is the perfect destination for both students and families to explore the wonders of science, technology, engineering, and mathematics.', images: ['https://sscglobal.com.sg/wp-content/uploads/2025/12/58b29e9bdb206a1d8c94d8866aef6158-3037-singapore-attractions-science-centre-01.webp', 'https://www.pelago.com/img/products/SG-Singapore/science-centre-singapore/f445e23d-fb23-11e9-9d08-029860b28508_science-centre-singapore-omni-theatre-and-kidsstop-singapore-ticket.jpg', 'https://wonderwall.sg/images/default-source/content/dam/wonderwall/images/2022/03/my-first-time-exploring-the-science-centre/my-first-time-science-centre_rectangle.jpg.jpg?sfvrsn=143aa2f4_0'], url: 'https://www.science.edu.sg/visit-us' },
    { id: 's36', name: 'Singapore Discovery Centre', type: 'Museum / Edutainment', desc: 'The Singapore Discovery Centre offers a fascinating journey through Singapore\'s past, present, and future. Enjoy interactive exhibits, a laser tag arena, escape rooms, and a massive screen theatre. It\'s a fantastic edutainment hub that celebrates the Singaporean narrative and spirit.', images: ['https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS8qUmFIvEPcNH_AbvPW26-JC1yb9ASR8fDnA&s', 'https://www.defencecollectivesg.com/web/image/766-c530ac89/PEG.webp', 'https://cdn.prod.website-files.com/5e3bef72f3a7cb5bd9d03afe/68f186d5bf4dd52a4aa0d158_6095153a93825c58862e8d73_Singapore-Discovery-Centre-(13).jpeg'], url: 'https://www.defencecollectivesg.com/singapore-discovery-centre' },
    { id: 's37', name: 'Singapore Art Museum', type: 'Museum', desc: 'The Singapore Art Museum (SAM) focuses on contemporary art practices in Singapore, Southeast Asia, and Asia. It presents dynamic exhibitions and thought-provoking programs that inspire conversations and introduce visitors to highly innovative forms of artistic expression.', images: ['https://upload.wikimedia.org/wikipedia/commons/3/33/Singapore_Art_Museum_-_20131211.jpg', 'https://www.visitsingapore.com/neighbourhood/featured-neighbourhood/chinatown/singapore-art-museum/_jcr_content/root/responsivegrid/containercomponent/par/columncntrl/par1/containercomponent/par/image.img.jpeg/1723617654809/singapore-art-museum-1354x916.jpeg', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3MW-wfed6t25bCLsnpNQB5Kxi2RKf374EIQ&s'], url: 'https://www.singaporeartmuseum.sg/' },
    { id: 's38', name: 'National Gallery Singapore', type: 'Museum', desc: 'Housed in two awe-inspiring national monuments—City Hall and the former Supreme Court—the National Gallery oversees the largest public collection of Singapore and Southeast Asian modern art. A truly stunning architectural space to wander, reflect, and appreciate regional history.', images: ['https://www.nationalgallery.sg/content/dam/architecture-history/architecture-history-section-divider-desktop.webp', 'https://www.visitsingapore.com/content/dam/mice2-0/venues/national-gallery-singapore/carousel-1.jpg', 'https://c.files.bbci.co.uk/17F88/production/_86848189_sng_opengallery_afp.jpg'], url: 'https://www.nationalgallery.sg/sg/en.html' },
    { id: 's39', name: 'National Museum of Singapore', type: 'Museum', desc: 'As the oldest museum in the country, the National Museum of Singapore delivers a comprehensive, highly immersive, and interactive exploration of Singapore’s history, culture, and development from its early days to the modern era.', images: ['https://www.nationalmuseum.nhb.gov.sg/api/media/6bb72742-9243-41c6-bee7-7fd49c23067e', 'https://www.nationalmuseum.nhb.gov.sg/api/media/6616eca6-aa70-4e7c-b93e-f30ea5f917d3', 'https://www.nationalmuseum.nhb.gov.sg/api/media/a2273c8c-24e3-415d-90a2-cc80dc0300b9/ouat-feat.jpg'], url: 'https://www.nationalmuseum.nhb.gov.sg/' },
    { id: 's40', name: 'Asian Civilisations Museum', type: 'Museum', desc: 'The Asian Civilisations Museum (ACM) explores the rich artistic heritage of Asia, with a special focus on the ancestral cultures of Singaporeans. It highlights the deep historical connections between the diverse cultures of Asia and the world.', images: ['https://www.acm.nhb.gov.sg/api/media/c4e162d4-6935-4bf9-bfc5-66fdd6c566e2/ACM03-00101.jpg?width=null&height=null', 'https://www.visitsingapore.com/neighbourhood/featured-neighbourhood/civic-district/asians-civilisations-museum/_jcr_content/root/responsivegrid/containercomponent/par/columncntrl/par1/containercomponent_c/par/image_copy.img.jpeg/1723617181318/asian-civilisations-museum-1354x916.jpeg', 'https://res.klook.com/images/w_1200,h_630,c_fill,q_65/w_80,x_15,y_15,g_south_west,l_Klook_water_br_trans_yhcmh3/activities/ztiz3pejncycbomliild/AsianCivilisationsMuseumTicket-Klook.jpg'], url: 'https://www.acm.nhb.gov.sg/' },
    { id: 's41', name: 'Singapore City Gallery', type: 'Museum', desc: 'Discover the incredible story of Singapore’s physical transformation over the past 50 years. The Singapore City Gallery features an enormous, detailed architectural model of the city-state, alongside highly interactive exhibits detailing sustainable urban planning.', images: ['https://isomer-user-content.by.gov.sg/467/5220632c-bd38-42ee-822f-e70d95cb5202/progs%20for%20sch%20updated%20pic.png', 'https://cdn.indesignlive.com/wp-content/uploads/web_URA_CityGallery48.jpg', 'https://thesmartlocal.com/wp-content/uploads/2022/03/singapore-city-gallery-4.png'], url: 'https://www.ura.gov.sg/get-involved/singapore-city-gallery/' },
    { id: 's42', name: 'Civil Defence Heritage Gallery', type: 'Museum', desc: 'Located at the iconic Central Fire Station, this gallery showcases the proud history of the Singapore Civil Defence Force. Get up close with vintage fire engines, interactive stations, and learn about the evolution of firefighting and rescue operations in Singapore.', images: ['https://cdn.prod.website-files.com/5e3bef72f3a7cb5bd9d03afe/5e958150c7d8c2948cbed6bd_Civil-Defence-Heritage-Gallery-1.webp', 'https://www.littledayout.com/wp-content/uploads/04-civil-defence-heritage-gallery.jpg', 'https://scontent.fsin16-1.fna.fbcdn.net/v/t39.30808-6/612992643_10214871211210364_5337835336265677524_n.jpg?stp=dst-jpg_tt6&cstp=mx1440x1919&ctp=s1440x1919&_nc_cat=102&ccb=1-7&_nc_sid=aa7b47&_nc_ohc=tVcSZATFJJcQ7kNvwHn9oTV&_nc_oc=Adq-P3gk9mpEwbcOKXqznKGLybHKup7m4JVFfFMNGdQJQq1-dKHNjzHW_2CfME5AVRI&_nc_zt=23&_nc_ht=scontent.fsin16-1.fna&_nc_gid=y211WYgs21_TqwhuoOiQNw&_nc_ss=7b289&oh=00_AQFj-vPstXCjdS83YFlTm72Qp_RanfphNj7d0hwyC7SwRw&oe=6A75D87D'], url: 'https://www.roots.gov.sg/places/places-landing/Places/museums/civil-defence-heritage-gallery' },
    { id: 's43', name: 'Sustainable Singapore Gallery', type: 'Museum', desc: 'Located at the beautiful Marina Barrage, this gallery provides a multimedia tour of Singapore’s dedicated efforts towards environmental sustainability, water management, and eco-friendly innovations to keep the country green and clean.', images: ['https://www.pub.gov.sg/-/media/PUB/Cards/SSG-(4).webp?w=100%25&hash=C6AD9A091C4D4C1B493D70EF328F84B5', 'https://images.squarespace-cdn.com/content/v1/5e280cf36a6c054956c3b3a1/1590466564422-0E3GLQ2R5E1VZYMEPBKI/Gallery%2BOverview.jpg', 'https://images.squarespace-cdn.com/content/v1/5e280cf36a6c054956c3b3a1/1590480408301-WYE1NYZ1UW27S9N9BHSC/SS+Gallery_11_Zone+A+-+Copy.JPG'], url: 'https://www.pub.gov.sg/Public/Places-of-Interest/Marina-Barrage/SSG' },
    { id: 's44', name: 'The Observatory SG', type: 'Arts & Culture', desc: 'The Observatory is a dedicated space focusing on experimental music, art, and interdisciplinary performances. A unique cultural hub that pushes boundaries, offering visitors an alternative artistic experience deeply rooted in Singapore\'s vibrant indie arts scene.', images: ['https://assets.app.optical.gov.sg/science/production/published/collections/scb_happenings/%252Fworkshops-activities%252Fstargazing/053453cb-0bce-4667-879f-517ad0e9c27b.jpg', 'https://cdn.shopify.com/s/files/1/1301/6863/files/7515295822_b4e761043c_b_600x600.jpg?v=1616657299', 'https://lh5.googleusercontent.com/zqohYvqBzO6BkEQYHXdNtL41gS-FTtpWnhh9rrlKp7hcltKo6s95dQOuXyLkeZn82jttYOh0JrNnvE-aOijeH7xksgiPmHaeTU5xHs_rhD2Vb7llpKn9uxylkkrG_E9DoITc5Pf-DDo7ESQ3LJCgwlQ'], url: 'https://theobservatory.com.sg/' },
    { id: 's45', name: 'Esplanade', type: 'Arts Centre', desc: 'Recognized by its iconic durian-like architecture, Esplanade - Theatres on the Bay is Singapore’s premier performing arts center. It constantly hosts world-class music, dance, and theater performances, along with free outdoor concerts by the scenic waterfront.', images: ['https://thenewageparents.com/wp-content/uploads/2020/01/the-esplanade-theatres-by-the-bay.jpg', 'https://www.esplanade.com/_next/image?url=https%3A%2F%2Fedge.sitecorecloud.io%2Ftheesplanad5789-esplanade9e9b-prod2dbd-27bc%2Fmedia%2Fproject%2Fesplanade%2Fimages%2Fs-53-theatre%2Ftheatre-01.jpg%3Fh%3D1050%26iar%3D0%26w%3D1680&w=3840&q=75', 'https://www.thesingaporetravel.com/featured/2026/05/esplanade-singapore-events-calendar.webp'], url: 'https://www.esplanade.com/' },
    { id: 's46', name: 'Suntec Singapore', type: 'Convention Hub', desc: 'Suntec Singapore is a massive, multi-level shopping mall and world-class convention center. Whether you are attending a huge tech exhibition, shopping at global brand stores, or dining, it offers an expansive experience right in the city center.', images: ['https://scontent.fsin16-1.fna.fbcdn.net/v/t1.6435-9/29467857_1712873932131135_4864305944554635264_n.jpg?stp=dst-jpg_tt6&cstp=mx960x503&ctp=s960x503&_nc_cat=108&ccb=1-7&_nc_sid=cc71e4&_nc_ohc=gVHNVSdBPVIQ7kNvwH67b0K&_nc_oc=AdqXt4QS-aDqhgPOvE7SowpAhdiPpHja5gySVHVvljvL2kQj0wsNjnTbTL39EC7-gP4&_nc_zt=23&_nc_ht=scontent.fsin16-1.fna&_nc_gid=ArQjaGbngENQtOEBw9Ut2A&_nc_ss=7b289&oh=00_AQF0oTG3r9kGT-DJkeqHvQYUwAFe2_y3b18Xv7L4XMb6Mw&oe=6A976329', 'https://media.timeout.com/images/105949434/image.jpg', 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjYn3lLfI4h0n7Cu22kvPA1T5DvXlSOTwzAV-ftD4iT5Nvuc6dAt-OFAp3PZRYxoRlxSxCQI45ORKkpO6G6WhLIpl5meQVkSTXmZstvv2rRAZ8Goa5qKl3gPuTx9RUXSxuTmIfv3rxnYuhrvz8_T9Xg9YxmOQYwRGF34NtFesSsZksRLAQQSC1sr9m9xA/s728/all%20singapore%20deals%20it%20show%202023%20a.png'], url: 'https://www.suntecsingapore.com/' },
    { id: 's47', name: 'Singapore EXPO', type: 'Convention Hub', desc: 'Singapore EXPO is the country’s largest purpose-built meetings, incentives, conventions, and exhibitions (MICE) venue. It frequently hosts massive consumer fairs, tech conventions, concerts, and industry events spanning multiple gigantic halls.', images: ['https://www.singaporeexpo.com.sg/wp-content/uploads/2026/06/Getting-here-page-1024x683.jpg', 'https://cassette.sphdigital.com.sg/image/thepeak/db3466bacc7483ed947cf4722b4395d16ea8f8c13c8b86fbfaabc7a27ce1727d?w=1000&q=85', 'https://ik.imgkit.net/3vlqs5axxjf/MC-Asia/uploadedImages/Articles/News/Event_Promotion/new-week-2-image-20220826.jpg?tr=w-920%2Cfo-auto'], url: 'https://www.singaporeexpo.com.sg/' },
    { id: 's48', name: '*SCAPE', type: 'Youth Hub', desc: '*SCAPE is a youth-centric lifestyle destination dedicated to fostering creativity and youth culture. Featuring dance studios, esports arenas, indie retail shops, a skate park, and regular community events, it is a bustling hub for creative expression.', images: ['https://www.scape.sg/app/uploads/2025/08/facade.png', 'https://www.scape.sg/app/uploads/2025/12/SCAPE-Facade-Mural-Tampal-Tampil.jpg', 'https://www.scape.sg/app/uploads/2025/06/Image-Container-1-4.jpg', 'https://www.scape.sg/app/uploads/2025/06/Image-Container-8.jpg'], url: 'https://www.scape.sg/' },
    { id: 's49', name: 'Singapore Changi Airport', type: 'Retail Hub', desc: 'Consistently voted one of the best airports in the world, Changi Airport (along with Jewel) is a destination in itself. It features stunning indoor waterfalls, massive retail spaces, incredibly comfortable 24/7 dining, and scenic study spots.', images: ['https://media.timeout.com/images/106355543/image.jpg', 'https://s.yimg.com/lo/mysterio/api/cf1e92b931ee029532bc6eea2edf93311f4c74196fccac8616b2dc6a9ff189e7/lightyear_networkapi/resizefill_w976;quality_80;format_webp/https:%2F%2Fs.yimg.com%2Fos%2Fcreatr-uploaded-images%2F2024-04%2Fa0d2e510-fc90-11ee-b6f7-7bf9a29a14d3', 'https://scontent.fsin16-1.fna.fbcdn.net/v/t39.30808-6/481713585_1032469588928765_27692586706423470_n.jpg?stp=dst-jpg_tt6&cstp=mx2048x1365&ctp=s2048x1365&_nc_cat=103&ccb=1-7&_nc_sid=127cfc&_nc_ohc=odV61w0PGpAQ7kNvwHdm91O&_nc_oc=AdpLYjP-wbr_IZbcfc9VRePMtuPv1d5Dl2fOguCITSD_HWczx7NQ486tfvodJhJ3klY&_nc_zt=23&_nc_ht=scontent.fsin16-1.fna&_nc_gid=_hWs9GdEmHmqFsPrXxu7RA&_nc_ss=7b289&oh=00_AQFl5FhEbC7kLZvNkTizD9FDx_4q3ldU1Ca4gTZIKhLrwQ&oe=6A75B722'], url: 'https://www.changiairport.com/' },
    { id: 's50', name: 'VivoCity', type: 'Mega Mall', desc: 'As Singapore\'s largest retail and lifestyle destination, VivoCity offers endless shopping, dining, and entertainment. With wide open spaces, a rooftop amphitheater, and stunning waterfront views of Sentosa, it is a bustling hub perfect for hanging out or grabbing a coffee to study.', images: ['https://cdn.prod.website-files.com/66e01067fec39de8a1dc758b/6952a364ffd6b0d764d3625e_blog%20cover%20(2).png', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSBzekT19GveBmMnC21XgVbUFdPhL7HUNZ5VA&s', 'https://media.timeout.com/images/106202796/image.jpg'], url: 'https://www.vivocity.com.sg/' },
    { id: 's51', name: 'GR.iD Mall', type: 'Youth Hub', desc: 'Recognizable by its vibrant, Tetris-like exterior, GR.iD is a youth-centric mall located in the heart of the arts district. It features eclectic food concepts, indie retail, and highly Instagrammable spaces, perfectly tailored for Gen Z and creative hangouts.', images: ['https://gridsingapore.com/wp-content/uploads/2022/06/6N9A8223-5.jpg', 'https://d5mag.com/wp-content/uploads/2023/08/86606-main_1978-2_86606_sc_v2com-1.jpg', 'https://images.adsttc.com/media/images/6281/0226/3e4b/31d7/4d00/0049/newsletter/0367_GRID_Sign_Atrium.jpg?1652621855'], url: 'https://gridsingapore.com/' },
    { id: 's52', name: 'Funan Mall (Mech Mecca)', type: 'Hobby Hub', desc: 'Funan is the ultimate haven for tech enthusiasts, gamers, and pop culture fans. It houses a massive IT retail space, indoor rock climbing walls, a rooftop garden, and dedicated "Geek Culture" zones for all your gaming and collectible needs.', images: ['https://guthrie.com.sg/wp-content/uploads/2019/08/Projects1170x781_Funan.jpg', 'https://sg.tepcdn.com/public/usr/1ihxsf/140a08-LEI-FUNAN-ROBOTIC-ARM-01-SIC.jpg', 'https://cassette.sphdigital.com.sg/image/hardwarezone/ae4929cbe80761fb8fae9bedb8716660e80cf9809b9764bf05a66b7fe2c3777a?w=660&q=85'], url: 'https://www.capitaland.com/sg/malls/funan/en.html' },
    { id: 's53', name: 'La Tendo', type: 'Hobby Store', desc: 'La Tendo is a popular retail destination for anime fans and serious collectors. They offer a vast array of authentic Japanese anime figures, merchandise, mecha model kits, and trading cards from your favorite franchises.', images: ['https://ik.imagekit.io/zbv7hxlnw/googleMerchantImages/suntec-city/suntec-city-la-tendo/07_2020-07-02.jpg?tr=w-706%2Cq-70', 'https://scontent.fsin16-1.fna.fbcdn.net/v/t1.6435-9/158805135_739153376788346_6259372720338934543_n.jpg?stp=dst-jpg_tt6&cstp=mx960x720&ctp=s960x720&_nc_cat=108&ccb=1-7&_nc_sid=833d8c&_nc_ohc=G_blHt1gXEMQ7kNvwFj0PVd&_nc_oc=AdptitDDSiSILNyWYXexa1fv3pagOjt3QplveV367nqzWlav4rasOQ2uB2mSLzRHgbY&_nc_zt=23&_nc_ht=scontent.fsin16-1.fna&_nc_gid=I63LYztIQPFGDBSP2boHJA&_nc_ss=7b289&oh=00_AQHlwc1k69gzgw485Xoz6j9CWRfCpLyzni402XJCyTul6Q&oe=6A9785A3', 'https://ik.imagekit.io/zbv7hxlnw/googleMerchantImages/suntec-city/suntec-city-la-tendo/02_DSC00911.JPG?tr=w-706%2Cq-70'], url: 'https://www.latendo.com/' },
    { id: 's54', name: 'Simply Toys', type: 'Hobby Store', desc: 'Specializing in movie props, replicas, and pop culture collectibles, Simply Toys is a true paradise for collectors looking for high-quality, licensed figures and statues from major franchises like Marvel, DC, Star Wars, and more.', images: ['https://cdn.shopify.com/s/files/1/0299/6564/8008/files/ST_PS_600x600.jpg?v=1734575397', 'https://cdn.shopify.com/s/files/1/0299/6564/8008/files/IMG_4688_1024x1024.jpg?v=1628911785', 'https://threebestrated.sg/images/SimplyToysSingpostCentre-Geylang-Central.jpeg'], url: 'https://simplytoys.sg/' },
    { id: 's55', name: 'Otaku House', type: 'Hobby Store', desc: 'Otaku House is a vibrant retail spot famous for its anime merchandise, cosplay costumes, and wildly popular Ichiban Kuji (Japanese blind box games) where fans can test their luck for exclusive anime prizes.', images: ['https://assets.shopy.page/plazasingapura/shop_images/otaku-house-plaza-singapura_otaku-house-plaza-singapura_58ed9c1a_processed.jpg', 'https://cdn.shopify.com/s/files/1/0367/9101/files/otakuhouse-capsules.png?v=1603168384', 'https://ik.imagekit.io/zbv7hxlnw/googleMerchantImages/suntec-city/suntec-city-otaku-house/00_undefined?tr=w-706%2Cq-70'], url: 'https://shop.otakuhouse.com/' }
  ]);

  const [events, setEvents] = useState([]);
  const [completedEvents, setCompletedEvents] = useState([]);
  const [pendingDeletions, setPendingDeletions] = useState([]);
  const deleteTimeouts = useRef({});

  const [notifications, setNotifications] = useState([{ id: '1', title: 'System Active', msg: 'llava-phi3, llama3.2 & Cloud Sync online.', time: 'Just now', isYellow: false }]);
  const [hasUnreadNotifs, setHasUnreadNotifs] = useState(true);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);
  const [selectedEventIds, setSelectedEventIds] = useState([]);
  
  const longPressTimer = useRef(null);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const isSwipingGesture = useRef(false);
  const didLongPress = useRef(false); 
  const [activeSwipeId, setActiveSwipeId] = useState(null);
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [poppingId, setPopingId] = useState(null);
  const [popType, setPopType] = useState('');

  const [swipedItem, setSwipedItem] = useState(null);

  const [cameraPos, setCameraPos] = useState({ left: 300, top: 600 });
  const [notesAiPos, setNotesAiPos] = useState({ left: 300, top: 600 });

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isMobileAddMenuOpen, setIsMobileAddMenuOpen] = useState(false);
  const [isLensOpen, setIsLensOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // [RE-INIT TRANSLATOR] Forces the widget to render when the Settings Modal is opened
  useEffect(() => {
    if (isProfileOpen && window.googleTranslateElementInit) {
      // A tiny delay ensures React has finished rendering the modal's DOM elements
      setTimeout(() => {
        window.googleTranslateElementInit();
      }, 100);
    }
  }, [isProfileOpen]);

  const [cameraError, setCameraError] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [parsedScheduleItems, setParsedScheduleItems] = useState([]);
  const [showInspection, setShowInspection] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${months[today.getMonth()]} ${today.getDate()} ${today.getFullYear()}`;
  });

  const [modalAiPrompt, setModalAiPrompt] = useState('');
  const [emptyStatePrompt, setEmptyStatePrompt] = useState('');
  
  const [manualEvent, setManualEvent] = useState({ title: '', time: '12:00', summary: '', color: null, image: '', reminder1Hr: false, reminder1Day: false });

  async function handleManualAddEvent() {
    if (!manualEvent.title.trim()) { alert("Title is required"); return; }
    
    // Explicitly package the image and imagePos variables!
    const recordItem = { 
      title: manualEvent.title, 
      date: selectedDate, 
      time: manualEvent.time, 
      summary: manualEvent.summary, 
      color: manualEvent.color, 
      image: manualEvent.image,
      imagePos: manualEvent.imagePos !== undefined ? manualEvent.imagePos : 50,
      reminder1Hr: manualEvent.reminder1Hr,
      reminder1Day: manualEvent.reminder1Day 
    };
    
    await saveEventToDbOrLocal(recordItem);
    pushNotificationLog("Event Created", `Added "${recordItem.title}" manually.`);
    
    // Reset the state with image fields cleared
    setManualEvent({ title: '', time: '12:00', summary: '', color: null, image: '', imagePos: 50, reminder1Hr: false, reminder1Day: false });
    setIsCreateOpen(false);
    setIsMobileAddMenuOpen(false);
  }

  const handleEventImageUpload = (file, isEditModal = false) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        // Compress the image to prevent 10MB mobile photos from crashing PocketBase!
        const canvas = document.createElement('canvas');
        const MAX_DIM = 1024;
        let width = img.width;
        let height = img.height;
        
        if (width > height && width > MAX_DIM) {
          height *= MAX_DIM / width;
          width = MAX_DIM;
        } else if (height > MAX_DIM) {
          width *= MAX_DIM / height;
          height = MAX_DIM;
        }
        
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
        
        if (isEditModal && selectedCalendarEvent) {
          setSelectedCalendarEvent({...selectedCalendarEvent, image: compressedDataUrl, imagePos: 50});
        } else {
          setManualEvent({...manualEvent, image: compressedDataUrl, imagePos: 50});
        }
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const [loading, setLoading] = useState(false);

  const [notes, setNotes] = useState([]);
  const [activeNote, setActiveNote] = useState(null);
  const [isNotesAiOpen, setIsNotesAiOpen] = useState(false);
  const [notesAiChatInput, setNotesAiChatInput] = useState('');
  
  const [isCoverMenuOpen, setIsCoverMenuOpen] = useState(false);
  const [isGridMenuOpen, setIsGridMenuOpen] = useState(false);
  const [coverDragY, setCoverDragY] = useState(null);
  const [hoveredGrid, setHoveredGrid] = useState({ r: 0, c: 0 });

  const noteEditableRef = useRef(null);
  const latestHtmlRef = useRef('');
  const activeNoteRef = useRef(null);
  const notesRef = useRef([]);
  const noteSaveTimeout = useRef(null);
  const forceSaveRef = useRef(null);

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const isAuthenticating = useRef(false);

  useEffect(() => { activeTabRef.current = activeTab; }, [activeTab]);

  // Sync state to refs for fast localStorage saving without re-renders
  useEffect(() => {
    activeNoteRef.current = activeNote;
    notesRef.current = notes;
    forceSaveRef.current = handleNoteHtmlInput;
  }, [activeNote, notes]);

  // Global Mouse tracking for Flashlight Spotlight
  useEffect(() => {
    const handleMouseMove = (e) => {
      document.documentElement.style.setProperty('--cursor-x', `${e.clientX}px`);
      document.documentElement.style.setProperty('--cursor-y', `${e.clientY}px`);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // [NOTION STYLE DRAG AND DROP HANDLER FOR BLOCKS]
  // Adds basic drag handles when hovering over block-level elements in the editor.
  useLayoutEffect(() => {
    if (activeTab !== 'notes' || !noteEditableRef.current) return;
    const editor = noteEditableRef.current;
    
    // Using simple HTML5 drag constraints on inner elements for block sorting
    const handleDragStart = (e) => {
      if (e.target.classList && e.target.classList.contains('resizable-embed')) {
        e.dataTransfer.setData('text/html', e.target.outerHTML);
        e.dataTransfer.effectAllowed = 'move';
        setTimeout(() => e.target.style.opacity = '0.5', 0);
      }
    };
    const handleDragEnd = (e) => {
      if (e.target.style) e.target.style.opacity = '1';
      handleNoteHtmlInput();
    };

    editor.addEventListener('dragstart', handleDragStart);
    editor.addEventListener('dragend', handleDragEnd);
    return () => {
      editor.removeEventListener('dragstart', handleDragStart);
      editor.removeEventListener('dragend', handleDragEnd);
    };
  }, [activeTab]);

  // Emergency safety net: If tab closes/refreshes, force final local save
  useEffect(() => {
    const handleBeforeUnload = () => { saveNoteImmediately(); };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  // Sync Resize Handle updates
  useEffect(() => {
    const handleResizeSave = () => { if (forceSaveRef.current) forceSaveRef.current(); };
    window.addEventListener('note-resize-save', handleResizeSave);
    return () => window.removeEventListener('note-resize-save', handleResizeSave);
  }, []);

  // [TIMER LOGIC] Handles countdown and triggers audio alert upon completion, respecting user's volume preference.
  useEffect(() => {
    let interval = null;
    if (timerRunning && totalSecondsLeft > 0) {
      interval = setInterval(() => { setTotalSecondsLeft(s => s - 1); }, 1000);
    } else if (totalSecondsLeft === 0 && timerRunning) {
      setTimerRunning(false);
      setIsScreenShaking(true);
      
      // Single clean log entry for the completed session
      pushNotificationLog("Timer Finished!", `Session "${timerTitle}" completed successfully. Gmail alert dispatched.`);
      
      console.log("⏱️ Timer hit 0! Checking target email...");
      const targetEmail = userRecord?.email || userSettings.gmailAddress;
      console.log("📧 Target Email evaluated to:", targetEmail);

      if (targetEmail) {
        console.log("🚀 Dispatches fetch request to /api/ai...");
        fetch('/api/ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            context: 'send-timer-alert',
            email: targetEmail,
            prompt: timerTitle
          })
        }).then(res => res.json()).then(data => {
          console.log("📥 Response from /api/ai:", data);
          if (data.success) {
            pushNotificationLog("Email Sent", `Study session alert sent to ${targetEmail}`);
          }
        }).catch(err => console.error("❌ Email fetch error:", err));
      } else {
        console.warn("⚠️ No email address found for user! Skipping email dispatch.");
      }

      // Play Audio Notification with user set volume
      try {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/995/995-preview.mp3');
        audio.volume = userSettings.alarmVolume;
        audio.play().catch((err) => console.warn("Browser blocked audio autoplay:", err));
      } catch(e) {}
      
      setTimeout(() => setIsScreenShaking(false), 2000);
    }
    return () => clearInterval(interval);
  }, [timerRunning, totalSecondsLeft, timerTitle, userSettings.alarmVolume]);

  // Sync background seconds to the UI inputs while running!
  useEffect(() => {
    if (timerRunning) {
      setTimerMinutes(Math.floor(totalSecondsLeft / 60));
      setTimerSecondsInput(totalSecondsLeft % 60);
    }
  }, [totalSecondsLeft, timerRunning]);
  // -----------------------------------

  const updateTimerValues = (m, s) => {
    const mins = parseInt(m) || 0;
    const secs = parseInt(s) || 0;
    setTimerMinutes(mins);
    setTimerSecondsInput(secs);
    setTotalSecondsLeft(mins * 60 + secs);
  };

  useEffect(() => {
    if (swipedItem) {
      const timer = setTimeout(() => { setSwipedItem(null); }, 3000);
      return () => clearTimeout(timer);
    }
  }, [swipedItem]);

  useEffect(() => {
    if (calendarEditableRef.current && selectedCalendarEvent) {
      if (calendarEditableRef.current.dataset.eventId !== selectedCalendarEvent.id) {
        calendarEditableRef.current.innerHTML = selectedCalendarEvent.summary || '';
        calendarEditableRef.current.dataset.eventId = selectedCalendarEvent.id;
      }
    }
  }, [selectedCalendarEvent]);

  function syncCalendarSummaryHtml() {
    if (calendarEditableRef.current && selectedCalendarEvent) {
      const html = calendarEditableRef.current.innerHTML;
      setSelectedCalendarEvent(prev => ({...prev, summary: html}));
    }
  }

  function executeCalendarFormat(command, value = null) {
    document.execCommand(command, false, value);
    syncCalendarSummaryHtml();
  }

  function insertCalendarCustomHtml(html) {
    document.execCommand('insertHTML', false, html);
    syncCalendarSummaryHtml();
  }

  // [INIT] Runs on load to parse OAuth codes, resume sessions, and verify auth status.
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const rightX = window.innerWidth - 80;
      const bottomY = window.innerHeight - 180;
      setCameraPos({ left: rightX, top: bottomY });
      setNotesAiPos({ left: rightX, top: bottomY });
    }

    async function initApp() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('code');
      const verifyToken = params.get('verify');

      // --- NEW: IN-APP EMAIL VERIFICATION HANDLER ---
      if (verifyToken) {
        try {
          await pb.collection('users').confirmVerification(verifyToken);
          alert("Email verified successfully! 🎉");
          
          // Silently wipe the token from the URL bar so it looks clean
          window.history.replaceState({}, document.title, window.location.pathname);
          
          // If the user happens to already be logged in locally, refresh their badge instantly
          if (pb.authStore.isValid && pb.authStore.model) {
            const updatedUser = await pb.collection('users').getOne(pb.authStore.model.id);
            pb.authStore.save(pb.authStore.token, updatedUser);
            setUserSession({ isGuest: false, user: updatedUser });
          }
        } catch (err) {
          alert("Verification link is invalid or has expired. You can request a new one from settings.");
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      }
      // ----------------------------------------------

      if (code) {
        if (isAuthenticating.current) return;
        isAuthenticating.current = true;
        try {
          const codeVerifier = localStorage.getItem('provider_codeVerifier');
          const redirectUrl = `${window.location.origin}/`;
          const authData = await pb.collection('users').authWithOAuth2Code('google', code, codeVerifier, redirectUrl);

          pb.authStore.save(authData.token, authData.record);
          let userRec = authData.record;
          try { userRec = await pb.collection('users').getOne(authData.record.id); pb.authStore.save(authData.token, userRec); } catch(e) {}
          window.history.replaceState({}, document.title, window.location.pathname);

          setIsGuestMode(false); setUserSession({ isGuest: false, user: userRec }); 
          if (userRec.theme) setTheme(userRec.theme);
          if (userRec.lang) setLang(userRec.lang);
          setEditableUsername(userRec.name || userRec.username || '');
          
          // STRICT DB CHECK: Ignores local storage.
          if (userRec.tcAccepted !== true) setShowTcModal(true);
          else if (!userRec.verified && !localStorage.getItem(`verify_prompt_${userRec.id}`)) setTimeout(() => setShowVerifyPrompt(true), 400);;
          
          if (!userRec.name || userRec.name.trim() === '') setIsNameModalOpen(true);
          else { setAuthMode('app'); fetchUserData(false, userRec.id); }
        } catch (err) { setAuthMode('gateway'); }
        return;
      }

      if (pb.authStore.isValid && pb.authStore.model) {
        let userRec = pb.authStore.model;
        // The strict verification lockout has been removed so users can access the app immediately!
        try { userRec = await pb.collection('users').getOne(pb.authStore.model.id); pb.authStore.save(pb.authStore.token, userRec); } catch(err) {}
        setIsGuestMode(false); setUserSession({ isGuest: false, user: userRec }); 
        if (userRec.theme) setTheme(userRec.theme);
        if (userRec.lang) setLang(userRec.lang);
        setEditableUsername(userRec.name || userRec.username || '');
        
        // STRICT DB CHECK: Ignores local storage.
        if (userRec.tcAccepted !== true) setShowTcModal(true);
          else if (!userRec.verified && !localStorage.getItem(`verify_prompt_${userRec.id}`)) setTimeout(() => setShowVerifyPrompt(true), 400);;
        
        if (!userRec.name || userRec.name.trim() === '') setIsNameModalOpen(true);
        else { setAuthMode('app'); fetchUserData(false, userRec.id); }
        return;
      }

      if (localStorage.getItem('studybuddy_guest_active') === 'true') {
        setIsGuestMode(true); setUserSession({ isGuest: true, user: { name: 'Guest Student', email: 'Saved on Device' } });
        if (!localStorage.getItem('tc_accepted_guest')) setShowTcModal(true);
        setAuthMode('app'); fetchUserData(true, null);
      }
    }
    initApp();
  }, []);

  async function fetchUserData(isGuest, userId, forceCloudRefresh = false) {
    if (isGuest) {
      const localEvents = localStorage.getItem('studybuddy_guest_events');
      if (localEvents) setEvents(JSON.parse(localEvents));
      const localNotes = localStorage.getItem('studybuddy_nullable_notes');
      if (localNotes) {
        const parsed = JSON.parse(localNotes);
        setNotes(parsed);
        if (parsed.length > 0) setActiveNote(parsed[0]);
      }
    } else if (userId) {
      try {
        const eventRecords = await pb.collection('events').getFullList({ filter: `user = "${userId}"`, sort: '-date' });
        
        // Map PocketBase image filenames to full download URLs with raw GIF support
        const formattedEvents = eventRecords.map(evt => {
          let imageUrl = '';
          if (evt.image) {
            imageUrl = pb.files.getUrl(evt, evt.image);
            if (evt.image.toLowerCase().endsWith('.gif') && !imageUrl.includes('download=1')) {
              imageUrl += (imageUrl.includes('?') ? '&' : '?') + 'download=1';
            }
          }
          return {
            ...evt,
            image: imageUrl
          };
        });
        setEvents(formattedEvents);
        
        // Force bypass browser cache to pull absolute latest state from DB
        const noteRecords = await pb.collection('notes').getFullList({ 
          filter: `user = "${userId}"`, 
          sort: '-created',
          requestKey: forceCloudRefresh ? Math.random().toString() : null 
        });
         
        const formattedNotes = noteRecords.map(note => ({
          ...note,
          htmlContent: note.htmlContent || '<p><br></p>'
        }));

        setNotes(formattedNotes);
        safeSetLocalStorage('studybuddy_nullable_notes', formattedNotes);

        if (formattedNotes.length > 0) {
          setActiveNote(prev => formattedNotes.find(n => n.id === prev?.id) || formattedNotes[0]);
        } else {
          setActiveNote(null);
        }
      } catch (err) {}
    }
  }

  async function handleThemeToggle() {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme); localStorage.setItem('studybuddy_theme', nextTheme);
    const userId = pb.authStore.model?.id;
    if (!isGuestMode && userId) {
      try {
        const updated = await pb.collection('users').update(userId, { theme: nextTheme });
        pb.authStore.save(pb.authStore.token, updated); setUserSession({ isGuest: false, user: updated });
      } catch (e) {}
    }
  }

  async function handleLangChange(newLang) {
    setLang(newLang);
    const userId = pb.authStore.model?.id;
    if (!isGuestMode && userId) {
      try {
        const updated = await pb.collection('users').update(userId, { lang: newLang });
        pb.authStore.save(pb.authStore.token, updated); setUserSession({ isGuest: false, user: updated });
      } catch (e) {}
    }
  }

  async function handleUpdateUsername(e) {
    e.preventDefault();
    if (isGuestMode) return alert("Guest mode cannot sync username changes to cloud.");
    const userId = pb.authStore.model?.id;
    if (!userId) return;
    try {
      const updated = await pb.collection('users').update(userId, { name: editableUsername });
      pb.authStore.save(pb.authStore.token, updated); setUserSession({ isGuest: false, user: updated }); 
      alert("Display name updated successfully!");
    } catch (err) {}
  }

  async function handleSetPassword(e) {
    e.preventDefault();
    if (isGuestMode) return alert("Guest mode cannot set passwords.");
    if (newPasswordUpdate.length < 8) return alert("Password must be at least 8 characters long.");
    const userId = pb.authStore.model?.id;
    if (!userId) return;
    try {
      await pb.collection('users').update(userId, { password: newPasswordUpdate, passwordConfirm: newPasswordUpdate });
      alert("Account password successfully set/updated!");
      setNewPasswordUpdate('');
    } catch (err) { alert("Failed to update password. Ensure your account permissions allow this."); }
  }

  async function handleRequestVerification() {
    if (!userRecord?.email) return;
    try {
      await pb.collection('users').requestVerification(userRecord.email);
      alert(`Verification email sent to ${userRecord.email}! Please check your inbox (and spam folder).`);
    } catch (err) {
      alert("Failed to send verification email. Please check your backend connection.");
    }
  }

  function pushNotificationLog(title, msg, isYellow = false) {
    const newLog = { 
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`, 
      title, 
      msg, 
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
      isYellow 
    };
    setNotifications((prev) => [newLog, ...prev]); 
    setHasUnreadNotifs(true);
  }

  // Converts a base64 data URL string into a JavaScript File object for PocketBase file fields
  function dataURLtoFile(dataurl, filename) {
    if (!dataurl || typeof dataurl !== 'string' || !dataurl.startsWith('data:')) return null;
    try {
      const arr = dataurl.split(',');
      const mime = arr[0].match(/:(.*?);/)[1];
      const bstr = atob(arr[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      // Use Blob instead of File for strict mobile browser compatibility
      return new Blob([u8arr], { type: mime });
    } catch (e) {
      return null;
    }
  }

  async function saveEventToDbOrLocal(recordItem) {
    const userId = pb.authStore.model?.id;
    
    if (isGuestMode || !userId) {
      const newEvent = { id: Date.now().toString(), ...recordItem };
      setEvents((prev) => {
        const updated = [newEvent, ...prev];
        safeSetLocalStorage('studybuddy_guest_events', updated);
        return updated;
      });
    } else {
      try {
        const formData = new FormData();
        formData.append('title', recordItem.title || 'New Event');
        formData.append('date', recordItem.date || new Date().toDateString());
        formData.append('time', recordItem.time || '12:00');
        formData.append('summary', recordItem.summary || '');
        if (recordItem.color) formData.append('color', recordItem.color);
        formData.append('imagePos', recordItem.imagePos !== undefined ? recordItem.imagePos : 50);
        formData.append('reminder1Hr', recordItem.reminder1Hr ? 'true' : 'false');
        formData.append('reminder1Day', recordItem.reminder1Day ? 'true' : 'false');
        formData.append('user', userId);

        if (recordItem.image && recordItem.image.startsWith('data:')) {
          const fileObj = dataURLtoFile(recordItem.image, 'event-cover.png');
          if (fileObj) formData.append('image', fileObj, 'event-cover.jpg');
        }

        const created = await pb.collection('events').create(formData);
        let finalImageUrl = recordItem.image;
        if (created.image) {
          finalImageUrl = pb.files.getUrl(created, created.image);
          if (created.image.toLowerCase().endsWith('.gif')) {
            finalImageUrl += (finalImageUrl.includes('?') ? '&' : '?') + 'download=1';
          }
        }
        setEvents((prev) => [{ ...recordItem, ...created, image: finalImageUrl }, ...prev]);
      } catch (err) {
        console.warn("PocketBase Event Creation Warning:", err);
        const fallbackEvent = { id: Date.now().toString(), ...recordItem };
        setEvents((prev) => [fallbackEvent, ...prev]);
      }
    }
  }

  async function handleUpdateSelectedEvent() {
    if (!selectedCalendarEvent) return;
    const userId = pb.authStore.model?.id;
    const target = selectedCalendarEvent;
    
    if (isGuestMode || !userId) {
      const updatedEventsList = events.map(e => e.id === target.id ? target : e);
      setEvents(updatedEventsList);
      safeSetLocalStorage('studybuddy_guest_events', updatedEventsList);
    } else {
      try {
        const formData = new FormData();
        formData.append('title', target.title || 'New Event');
        formData.append('date', target.date || new Date().toDateString());
        formData.append('time', target.time || '12:00');
        formData.append('summary', target.summary || '');
        if (target.color) formData.append('color', target.color);
        formData.append('imagePos', target.imagePos !== undefined ? target.imagePos : 50);
        formData.append('reminder1Hr', target.reminder1Hr ? 'true' : 'false');
        formData.append('reminder1Day', target.reminder1Day ? 'true' : 'false');
        formData.append('user', userId);

        if (target.image && target.image.startsWith('data:')) {
          const fileObj = dataURLtoFile(target.image, 'event-cover.png');
          if (fileObj) formData.append('image', fileObj, 'event-cover.jpg');
        } else if (!target.image) {
          formData.append('image', ''); 
        }

        const updatedRecord = await pb.collection('events').update(target.id, formData);
        let finalImageUrl = target.image;
        if (updatedRecord.image) {
          finalImageUrl = pb.files.getUrl(updatedRecord, updatedRecord.image);
          if (updatedRecord.image.toLowerCase().endsWith('.gif')) {
            finalImageUrl += (finalImageUrl.includes('?') ? '&' : '?') + 'download=1';
          }
        }

        const finalTarget = { ...target, ...updatedRecord, image: finalImageUrl };
        const updatedEventsList = events.map(e => e.id === target.id ? finalTarget : e);
        setEvents(updatedEventsList);
      } catch(e) {
        console.warn("Failed to update in DB:", e);
      }
    }

    const targetEmail = userRecord?.email || userSettings.gmailAddress;
    if (targetEmail) {
      if (target.reminder1Hr) {
        fetch('/api/ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            context: 'send-timer-alert',
            email: targetEmail,
            prompt: `[1-Hour Reminder Set] ${target.title} on ${target.date} at ${target.time}`
          })
        }).catch(err => {});
      }

      if (target.reminder1Day) {
        fetch('/api/ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            context: 'send-timer-alert',
            email: targetEmail,
            prompt: `[1-Day Reminder Set] ${target.title} on ${target.date} at ${target.time}`
          })
        }).catch(err => {});
      }
    }

    pushNotificationLog("Event Updated", `Saved changes to "${target.title}"`);
    setSelectedCalendarEvent(null);
  }


  async function handleManualAddEvent() {
    if (!manualEvent.title.trim()) { alert("Title is required"); return; }
    const recordItem = { 
      title: manualEvent.title, 
      date: selectedDate, 
      time: manualEvent.time, 
      summary: manualEvent.summary, 
      color: manualEvent.color, 
      reminder1Hr: manualEvent.reminder1Hr,
      reminder1Day: manualEvent.reminder1Day 
    };
    await saveEventToDbOrLocal(recordItem);
    pushNotificationLog("Event Created", `Added "${recordItem.title}" manually.`);
    setManualEvent({ title: '', time: '12:00', summary: '', color: null, reminder1Hr: false, reminder1Day: false });
    setIsCreateOpen(false);
  }

  // [FEATURE] Dynamic Intent-Aware Traffic Light Milestones via Backend API
  async function handleGenerateMilestones() {
    if (!selectedCalendarEvent) return;
    setLoadingMilestones(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          context: 'milestones',
          targetEvent: selectedCalendarEvent,
          currentDate: new Date().toDateString()
        })
      });

      const data = await res.json();
      if (data.error) {
        alert(data.error);
        setLoadingMilestones(false);
        return;
      }

      const generatedMilestones = data.events || [];
      for (const item of generatedMilestones) {
        await saveEventToDbOrLocal(item);
      }

      const userId = pb.authStore.model?.id;
      if (!isGuestMode && userId) {
        const eventRecords = await pb.collection('events').getFullList({ filter: `user = "${userId}"`, sort: '-date' });
        const formattedEvents = eventRecords.map(evt => {
          let imageUrl = '';
          if (evt.image) {
            imageUrl = pb.files.getUrl(evt, evt.image);
            if (evt.image.toLowerCase().endsWith('.gif') && !imageUrl.includes('download=1')) {
              imageUrl += (imageUrl.includes('?') ? '&' : '?') + 'download=1';
            }
          }
          return { ...evt, image: imageUrl };
        });
        setEvents(formattedEvents);
      } else {
        const localEvents = JSON.parse(localStorage.getItem('studybuddy_guest_events') || '[]');
        setEvents(localEvents);
      }

      pushNotificationLog("Milestones Added", `Generated AI intent-aware milestones for ${selectedCalendarEvent.title}.`);
      setSelectedCalendarEvent(null);
    } catch (err) {
      console.warn(err);
      alert("Failed to generate milestones.");
    } finally {
      setLoadingMilestones(false);
    }
  }
    

  async function handleGoogleLogin() {
    try {
      const authMethods = await pb.collection('users').listAuthMethods();
      const googleProvider = authMethods.authProviders?.find((p) => p.name === 'google');
      if (!googleProvider) return alert("Google provider not enabled in PocketBase.");
      
      localStorage.setItem('provider_codeVerifier', googleProvider.codeVerifier);
      localStorage.setItem('provider_state', googleProvider.state);
      
      const callbackUrl = `${window.location.origin}/`;
      const authUrlObj = new URL(googleProvider.authUrl);
      authUrlObj.searchParams.set('redirect_uri', callbackUrl);
      window.location.href = authUrlObj.toString();
    } catch (err) {
      console.error("Google Login Error:", err);
      alert("Failed to connect to authentication server. Check your backend connection.");
    }
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    try {
      // Force email to lowercase to prevent PocketBase from creating duplicate ghost accounts due to auto-capitalization!
      const safeEmail = authForm.email.toLowerCase().trim();
      const safeLoginStr = authForm.email ? safeEmail : authForm.username.trim();

      if (authTab === 'signup') {
        await pb.collection('users').create({ 
          username: authForm.username, 
          email: safeEmail, 
          password: authForm.password, 
          passwordConfirm: authForm.password, 
          name: authForm.username 
        });
        
        // Auto-trigger the verification email right after signup!
        try { await pb.collection('users').requestVerification(safeEmail); } catch(e) { console.warn("Failed to auto-send verification"); }
        
        alert("Account created successfully! We've sent an optional verification email to your inbox. You can now sign in.");
        setAuthTab('login');
      } else {
        const authData = await pb.collection('users').authWithPassword(safeLoginStr, authForm.password);
        pb.authStore.save(authData.token, authData.record);
        setUserSession({ isGuest: false, user: authData.record });
        
        if (authData.record.theme) setTheme(authData.record.theme);
        if (authData.record.lang) setLang(authData.record.lang);
        setEditableUsername(authData.record.name || authData.record.username || '');
        
        // STRICT DB CHECK:
        if (authData.record.tcAccepted !== true) setShowTcModal(true);
        else if (!authData.record.verified && !localStorage.getItem(`verify_prompt_${authData.record.id}`)) setTimeout(() => setShowVerifyPrompt(true), 400);
        
        if (!authData.record.name || authData.record.name.trim() === '') {
          setCustomDisplayName(authData.record.username || ''); setIsNameModalOpen(true);
        } else { 
          setAuthMode('app'); 
          fetchUserData(false, authData.record.id); 
        }
      }
    } catch (err) { 
      alert("Authentication failed. Please check credentials."); 
    }
  }

  const handleGuestAccess = () => {
    setIsGuestMode(true); setUserSession({ isGuest: true, user: { name: 'Guest Student', email: 'Saved on Device' } });
    localStorage.setItem('studybuddy_guest_active', 'true');
    const acceptedTc = localStorage.getItem('tc_accepted_guest');
    if (!acceptedTc) setShowTcModal(true);
    setAuthMode('app'); fetchUserData(true);
  };

  const handleLogout = () => {
    pb.authStore.clear(); localStorage.removeItem('studybuddy_guest_active');
    setUserSession({ isGuest: false, user: null }); setAuthMode('gateway'); setIsProfileOpen(false);
  };

  async function handleAvatarUpload(e) {
    const file = e.target.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    const userId = pb.authStore.model?.id;
    if (isGuestMode || !userId) return alert("Guest mode cannot upload avatars.");
    
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const updated = await pb.collection('users').update(userId, formData);
      pb.authStore.save(pb.authStore.token, updated);
      setUserSession({ isGuest: false, user: updated });
      pushNotificationLog("Profile Updated", "Avatar successfully uploaded.");
    } catch (err) { alert("Failed to upload avatar. File may be too large."); }
  }

  // Safe Cross-Tab Switching Engine with Force Cloud Revalidation
  const handleTabSwitch = (newTab) => {
    if (activeTabRef.current === 'notes' && newTab !== 'notes') {
      saveNoteImmediately();
    }
    setActiveTab(newTab);
    localStorage.setItem('studybuddy_activeTab', newTab); // Saves state for page refreshes
    if (newTab === 'notes' && !isGuestMode && pb.authStore.model?.id) {
      fetchUserData(false, pb.authStore.model.id, true);
    }
  };

  const switchNote = (newNote) => {
    if (activeTabRef.current === 'notes') saveNoteImmediately();
    setActiveNote(newNote);
  };

  function triggerInstantDelete(item, type) {
    const backupItem = { ...item };
    setPendingDeletions(prev => [...prev, { item: backupItem, type }]);
    
    if (type === 'event') {
      setEvents(prev => prev.filter(e => e.id !== backupItem.id));
    } else if (type === 'note') {
      setNotes(prev => prev.filter(n => n.id !== backupItem.id));
      if (activeNote?.id === backupItem.id) setActiveNote(null);
    }

    const timeoutId = setTimeout(async () => {
      setPendingDeletions(prev => prev.filter(d => d.item.id !== backupItem.id));
      if (type === 'event') {
        if (!isGuestMode) { try { await pb.collection('events').delete(backupItem.id); } catch(e){} }
        else { const stored = JSON.parse(localStorage.getItem('studybuddy_guest_events')||'[]'); safeSetLocalStorage('studybuddy_guest_events', stored.filter(x=>x.id!==backupItem.id)); }
      } else if (type === 'note') {
        if (!isGuestMode) { try { await pb.collection('notes').delete(backupItem.id); } catch(e){} }
        else { const stored = JSON.parse(localStorage.getItem('studybuddy_nullable_notes')||'[]'); safeSetLocalStorage('studybuddy_nullable_notes', stored.filter(x=>x.id!==backupItem.id)); }
      }
    }, 5000);
    deleteTimeouts.current[backupItem.id] = timeoutId;
  }

  function handleRestoreUndo(id) {
    const pendingObj = pendingDeletions.find(d => d.item.id === id);
    if (!pendingObj) return;
    clearTimeout(deleteTimeouts.current[id]); delete deleteTimeouts.current[id];

    if (pendingObj.type === 'event') {
      setEvents(prev => [pendingObj.item, ...prev]);
    } else if (pendingObj.type === 'note') {
      setNotes(prev => [pendingObj.item, ...prev]);
      if (!activeNote) setActiveNote(pendingObj.item);
    }
    setPendingDeletions(prev => prev.filter(d => d.item.id !== id));
  }

  const handlePillTouchStart = (evt, e) => {
    touchStartX.current = e.touches ? e.touches[0].clientX : e.clientX;
    touchStartY.current = e.touches ? e.touches[0].clientY : e.clientY;
    isSwipingGesture.current = false; didLongPress.current = false; setActiveSwipeId(evt.id);
    longPressTimer.current = setTimeout(() => {
      if (!isSwipingGesture.current) { didLongPress.current = true; setIsMultiSelectMode(true); toggleSelectEvent(evt.id); }
    }, 500);
  };

  const handlePillTouchMove = (e) => {
    if (!activeSwipeId) return;
    const currentX = e.touches ? e.touches[0].clientX : e.clientX;
    const currentY = e.touches ? e.touches[0].clientY : e.clientY;
    const diffX = currentX - touchStartX.current;
    if (Math.abs(diffX) > 15 && Math.abs(diffX) > Math.abs(currentY - touchStartY.current)) {
      isSwipingGesture.current = true;
      if (longPressTimer.current) clearTimeout(longPressTimer.current);
      setSwipeOffset(diffX);
    }
  };

  const handlePillTouchEnd = (evt) => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
    if (!activeSwipeId) return;
    const threshold = window.innerWidth * 0.45;
    if (isSwipingGesture.current) {
      if (swipeOffset > threshold) triggerBubblePop(evt, 'complete');
      else if (swipeOffset < -threshold) triggerInstantDelete(evt, 'event');
    }
    setActiveSwipeId(null); setSwipeOffset(0); isSwipingGesture.current = false;
  };

  function triggerBubblePop(evt, actionType) {
    setPopingId(evt.id); setPopType(actionType);
    setTimeout(() => { executeSwipeAction(evt, actionType); setPopingId(null); }, 600);
  }

  async function executeSwipeAction(evt, actionType) {
    if (actionType === 'complete') {
      const updated = events.filter((item) => item.id !== evt.id);
      setEvents(updated); setCompletedEvents((prev) => [evt, ...prev]);
      pushNotificationLog("Task Completed", `Marked "${evt.title}" as completed.`);
      if (!isGuestMode) { try { await pb.collection('events').delete(evt.id); } catch (err) {} }
      else safeSetLocalStorage('studybuddy_guest_events', updated);
    }
  }

  const toggleSelectEvent = (id) => {
    if (selectedEventIds.includes(id)) {
      const next = selectedEventIds.filter((item) => item !== id);
      setSelectedEventIds(next);
      if (next.length === 0) setIsMultiSelectMode(false);
    } else {
      setSelectedEventIds([...selectedEventIds, id]);
    }
  };

  const handleBatchDelete = () => {
    selectedEventIds.forEach(id => {
      const ev = events.find(e => e.id === id);
      if (ev) triggerInstantDelete(ev, 'event');
    });
    setSelectedEventIds([]); setIsMultiSelectMode(false);
  };

  const handleBatchComplete = () => {
    const completed = events.filter((e) => selectedEventIds.includes(e.id));
    setCompletedEvents((prev) => [...completed, ...prev]);
    handleBatchDelete();
  };

  async function handleAiPromptSubmission(promptText) {
    if (!promptText.trim()) return;
    setLoading(true);
    try {
      const aiEnhancedPrompt = `You are an intelligent calendar and task scheduling assistant for a student app.
      User Input: "${promptText}"
      Current Date: ${new Date().toDateString()}

      TASK:
      Extract or generate:
      1. "title": A clear, concise event or assignment title.
      2. "date": The target date (format: "MMM DD YYYY", e.g., "Aug 15 2026"). Default to current date if missing.
      3. "time": Time in 12-hour format with AM/PM (e.g., "02:00 PM"). Default to "12:00 PM" if missing.
      4. "summary": A rich HTML checklist containing 2 to 4 relevant actionable sub-tasks or checkpoints using this exact format:
         <ul><li><input type="checkbox" class="dark-checkbox"/> Subtask 1</li><li><input type="checkbox" class="dark-checkbox"/> Subtask 2</li></ul>
         If it's a simple appointment or event rather than an assignment, provide helpful reminder bullet points instead.

      Return ONLY a clean JSON object or array of objects with keys: title, date, time, summary. No markdown fences.`;

      const res = await fetch("/api/ai", { 
        method: "POST", 
        headers: { "Content-Type": "application/json" }, 
        body: JSON.stringify({ prompt: aiEnhancedPrompt, currentDate: new Date().toDateString() }) 
      });

      // --- NEW ANTI-CRASH FAILSAFE ---
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const textError = await res.text();
        console.error("Backend Crash - Received HTML instead of JSON:", textError.substring(0, 500));
        alert("The AI server crashed and returned an error page instead of data. Please check your VS Code terminal for syntax errors in route.js!");
        setLoading(false);
        return;
      }
      // -------------------------------

      const data = await res.json();
      
      if (data.error) {
        alert(`AI Failsafe: ${data.error}`);
        setLoading(false);
        return;
      }
      
      const extractedList = data.events || (data.title ? [data] : []);
      if (extractedList.length === 0) {
        alert("Could not identify events from prompt. You might need to rephrase it.");
        setLoading(false);
        return;
      }
      
      for (const item of extractedList) {
        let isAbsurdTime = false;
        let isAbsurdDate = false;

        // STRICT TIME VALIDATION (Catches 111:00, 25:00, etc.)
        if (item.time) {
          const timeParts = item.time.match(/(\d+):(\d+)/);
          if (timeParts) {
            const hours = parseInt(timeParts[1], 10);
            const minutes = parseInt(timeParts[2], 10);
            if (hours > 23 || minutes > 59 || item.time.includes("111:")) {
              isAbsurdTime = true;
            }
          }
        }

        // STRICT CALENDAR DATE VALIDATION (Catches Feb 30, Day 0, Leap Year errors)
        if (item.date) {
          const parsedDate = new Date(item.date);
          if (isNaN(parsedDate.getTime())) {
            isAbsurdDate = true; // Completely invalid format
          } else {
            const dateParts = item.date.trim().split(" ");
            if (dateParts.length >= 2) {
              const dayMatch = dateParts[1].match(/\d+/);
              if (dayMatch) {
                const dayNum = parseInt(dayMatch[0], 10);
                
                // JS Date auto-corrects overflow (e.g., Feb 30 becomes Mar 2).
                // If the parsed day doesn't match the written day, the date was impossible!
                if (dayNum <= 0 || parsedDate.getDate() !== dayNum) {
                  isAbsurdDate = true;
                }
              }
            }
          }
        }

        // TRIGGER THE FAILSAFE PROMPT
        if (isAbsurdDate || isAbsurdTime) {
          alert(`⚠️ AI Failsafe Triggered:\n\nThe AI attempted to create an event with an invalid date or time ("${item.date || 'Unknown'} at ${item.time || 'Unknown'}").\n\nPlease rephrase your prompt with clearer timing!`);
          setLoading(false);
          return;
        }

        await saveEventToDbOrLocal({ 
          title: item.title || 'New Smart Event', 
          date: item.date || selectedDate, 
          time: item.time || '12:00 PM', 
          summary: item.summary || '<ul><li><input type="checkbox" class="dark-checkbox"/> Review details</li></ul>', 
          color: item.color || '#3b82f6',
          reminder1Hr: true 
        });
      }
      
      pushNotificationLog("Smart AI Events Created", `Added ${extractedList.length} item(s) with generated checkpoints.`);
      setModalAiPrompt(''); setEmptyStatePrompt(''); setIsMobileAddMenuOpen(false);
    } catch (err) { 
      console.error(err); 
      alert("Something went wrong processing your request.");
    } finally { 
      setLoading(false); 
    }
  }

  function calculateAspectRatioFit(srcWidth, srcHeight, maxWidth, maxHeight) {
    const ratio = Math.min(maxWidth / srcWidth, maxHeight / srcHeight);
    return { width: Math.round(srcWidth * ratio), height: Math.round(srcHeight * ratio) };
  }

  async function processImageForSchedule(imageDataBase64) {
    setIsScanning(true);
    if (videoRef.current) videoRef.current.pause();
    try {
      const isNoteMode = activeTabRef.current === 'notes';
      const promptText = isNoteMode 
        ? "Extract all the handwritten or typed text from this image and format it into clean HTML paragraphs. DO NOT use markdown. Return ONLY pure HTML."
        : "Analyze this image. If it contains a schedule, timetable, or list of dates, extract them into a JSON array of events with title, date, time, and summary. IF THE IMAGE IS BLANK, OR IF IT DOES NOT CONTAIN A SCHEDULE, YOU MUST STRICTLY RETURN AN EMPTY ARRAY []. DO NOT INVENT, GUESS, OR HALLUCINATE ANY DATA.";

      const res = await fetch("/api/ai", { 
        method: "POST", 
        headers: { "Content-Type": "application/json" }, 
        body: JSON.stringify({ 
          image: imageDataBase64, 
          currentDate: new Date().toDateString(),
          prompt: promptText
        }) 
      });
      const data = await res.json();

      if (isNoteMode) {
        let extractedHtml = typeof data === 'string' ? data : (data.html || data.text || data.response || "");
        extractedHtml = extractedHtml.replace(/^```html\s*/i, '').replace(/^```\s*/, '').replace(/```$/s, '').trim();
        
        if (!extractedHtml || extractedHtml === "[]") {
           alert("No text detected in image.");
        } else {
           if (noteEditableRef.current) {
             noteEditableRef.current.innerHTML += '<br/>' + extractedHtml + '<p><br></p>';
             handleNoteHtmlInput();
             pushNotificationLog("Scanned to Note", "Appended extracted text to your note.");
           }
        }
        closeLensModal();
      } else {
        const extracted = data.events || (data.title ? [data] : []);
        if (extracted.length === 0) {
          alert("No schedule or dates detected in image.");
          if (videoRef.current) videoRef.current.play().catch(() => {});
        } else {
          setParsedScheduleItems(extracted); setShowInspection(true); stopCamera();
        }
      }
    } catch (err) {
      alert("AI Processing Failed.");
    } finally { setIsScanning(false); }
  }

  function handleSnapPicture() {
    if (!videoRef.current || !canvasRef.current) return;
    // 1024px max dimension at 0.75 JPEG quality = ultra-fast transfer (~300KB payload)
    const { width, height } = calculateAspectRatioFit(videoRef.current.videoWidth, videoRef.current.videoHeight, 1024, 1024);
    canvasRef.current.width = width; canvasRef.current.height = height;
    canvasRef.current.getContext('2d').drawImage(videoRef.current, 0, 0, width, height);
    processImageForSchedule(canvasRef.current.toDataURL('image/jpeg', 0.75));
  }

  function handleGalleryUpload(e) {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          // 1024px max dimension at 0.75 JPEG quality prevents modern 50MP phone photos from crashing the server
          const { width, height } = calculateAspectRatioFit(img.width, img.height, 1024, 1024);
          canvasRef.current.width = width; canvasRef.current.height = height;
          canvasRef.current.getContext('2d').drawImage(img, 0, 0, width, height);
          processImageForSchedule(canvasRef.current.toDataURL('image/jpeg', 0.75));
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  async function handleConfirmKeepScanned() {
    setLoading(true);
    try {
      for (const item of parsedScheduleItems) {
        await saveEventToDbOrLocal({ title: item.title, date: item.date || selectedDate, time: item.time || '09:00', summary: item.summary || '' });
      }
      pushNotificationLog("Schedule Appended", `Saved ${parsedScheduleItems.length} items from scan.`);
      closeLensModal(); handleTabSwitch('calendar');
    } catch (err) {} finally { setLoading(false); }
  }

  function closeLensModal() {
    stopCamera(); setIsLensOpen(false); setShowInspection(false); setIsScanning(false); setParsedScheduleItems([]); handleTabSwitch('calendar');
  }

  const handleLensClick = () => {
    if (userSettings.cameraAccess) { setIsLensOpen(true); startCamera(); } 
    else { alert("Camera access is disabled."); }
  };

  async function handleCreateNewNoteCard() {
    const newCardData = { 
      title: 'Untitled Note', 
      htmlContent: '<p><br></p>', 
      coverType: 'color', 
      coverValue: '#1e293b', 
      coverPos: 50 
    };
    const userId = pb.authStore.model?.id;

    if (isGuestMode || !userId) {
      const cardWithId = { id: Date.now().toString(), ...newCardData };
      const updated = [cardWithId, ...notes];
      setNotes(updated); 
      safeSetLocalStorage('studybuddy_nullable_notes', updated); 
      setActiveNote(cardWithId);
    } else {
      try {
        // FIX: Only send strictly required fields to PocketBase to prevent Schema 500 errors.
        const created = await pb.collection('notes').create({ 
          title: newCardData.title, 
          htmlContent: newCardData.htmlContent, 
          user: userId 
        });
        
        // Merge the DB record with our UI defaults so the covers still work
        const completeCard = { ...newCardData, ...created };
        setNotes((prev) => [completeCard, ...prev]); 
        setActiveNote(completeCard);
        pushNotificationLog("Note Created", "New note card synchronized to PocketBase.");
      } catch (err) {
        // Use console.warn instead of console.error to prevent the Next.js Red Screen of Death
        console.warn("PocketBase Note Creation Warning:", err);
        const fallbackCard = { id: Date.now().toString(), ...newCardData };
        setNotes((prev) => [fallbackCard, ...prev]);
        setActiveNote(fallbackCard);
      }
    }
  }

  async function handleDeleteNote(noteId) {
    const targetNote = notes.find(n => n.id === noteId);
    if (!targetNote) return;
    triggerInstantDelete(targetNote, 'note');
  }

  // ABSOLUTELY FOOLPROOF CURSOR GUARD: Strictly force mobile to read exact server state on load
  useEffect(() => {
    if (activeTab === 'notes' && noteEditableRef.current && activeNote && !isSearchActive) {
      if (noteEditableRef.current.dataset.noteId !== activeNote.id || latestHtmlRef.current !== activeNote.htmlContent) {
        const content = activeNote.htmlContent || '<p><br></p>';
        noteEditableRef.current.innerHTML = content;
        noteEditableRef.current.dataset.noteId = activeNote.id;
        latestHtmlRef.current = content;
      }
    }
  }, [activeNote, activeTab, isSearchActive]); 

  // ZERO DATA LOSS HTML INPUT ENGINE
  function handleNoteHtmlInput() {
    if (!noteEditableRef.current || !activeNoteRef.current) return;
    const html = noteEditableRef.current.innerHTML;
    latestHtmlRef.current = html;
    
    const updatedCard = { ...activeNoteRef.current, htmlContent: html };
    const updatedList = notesRef.current.map(n => n.id === updatedCard.id ? updatedCard : n);
    safeSetLocalStorage('studybuddy_nullable_notes', updatedList);

    if (noteSaveTimeout.current) clearTimeout(noteSaveTimeout.current);
    noteSaveTimeout.current = setTimeout(async () => {
      saveNoteImmediately(html);
    }, 1000);
  }

  function saveNoteImmediately(fallbackHtml = null) {
    if (!activeNoteRef.current) return;
    const html = fallbackHtml ?? latestHtmlRef.current;
    if (!html) return;

    const currentId = activeNoteRef.current.id;
    const updatedCard = { ...activeNoteRef.current, htmlContent: html };
    const updatedList = notesRef.current.map(n => n.id === currentId ? updatedCard : n);
    
    setNotes(updatedList);
    if (activeNoteRef.current.id === currentId) setActiveNote(updatedCard);
    
    const userId = pb.authStore.model?.id;
    safeSetLocalStorage('studybuddy_nullable_notes', updatedList);
    if (!isGuestMode && userId) {
      try { pb.collection('notes').update(currentId, { htmlContent: html }).catch(e => {}); } catch (e) {}
    }
  }

  // DISCORD-STYLE AUTO-EMBEDDER
  function injectAutoEmbed(url) {
    if (noteEditableRef.current) noteEditableRef.current.focus();
    
    const cleanUrl = url.trim();
    const ytMatch = cleanUrl.match(/(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    const isImg = cleanUrl.match(/\.(jpeg|jpg|gif|png|webp|svg)(\?.*)?$/i);
    const isVid = cleanUrl.match(/\.(mp4|webm|ogg|mov)(\?.*)?$/i);
    
    let embedHtml = `<a href="${cleanUrl}" target="_blank" style="color: #60a5fa; text-decoration: underline; font-weight: 500;">${cleanUrl}</a>`;
    let preview = '';

    const deleteBtn = `<button contenteditable="false" onpointerdown="this.parentElement.remove(); window.dispatchEvent(new Event('note-resize-save'));" style="position: absolute; top: 8px; right: 8px; background: #dc2626; color: white; border: none; border-radius: 50%; width: 24px; height: 24px; cursor: pointer; z-index: 50; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; box-shadow: 0 4px 6px rgba(0,0,0,0.3); pointer-events: auto;">✕</button>`;

    if (ytMatch && ytMatch[1]) {
      preview = `<div class="my-4 w-full overflow-hidden rounded-2xl shadow-xl border border-slate-700 bg-black aspect-video"><iframe width="100%" height="100%" src="https://www.youtube.com/embed/${ytMatch[1]}" frameborder="0" allowfullscreen class="w-full h-full pointer-events-auto"></iframe></div>`;
    } else if (isImg) {
      preview = `<img src="${cleanUrl}" style="width: 100%; height: 100%; object-fit: contain; pointer-events: none;" />`;
    } else if (isVid) {
      preview = `<video controls style="width: 100%; height: 100%; pointer-events: auto;"><source src="${cleanUrl}">Your browser does not support video.</video>`;
    }

    if (preview) {
       const resizableWrapper = `<div class="resizable-embed relative group" draggable="true" contenteditable="false" style="position: relative; resize: both; overflow: hidden; width: 300px; max-width: 100%; min-width: 50px; min-height: 50px; border-radius: 12px; display: inline-block; border: 2px solid transparent; transition: border 0.2s; margin-top: 10px;" onmouseover="this.style.border='2px dashed #64748b'" onmouseout="this.style.border='2px solid transparent'">${deleteBtn}${preview}</div>`;
       embedHtml += `<br/>${resizableWrapper}<p><br></p>`;
    } else {
       embedHtml += `&nbsp;`;
    }

    document.execCommand('insertHTML', false, embedHtml);
    handleNoteHtmlInput();
    saveNoteImmediately();
  }

  // TRUE POCKETBASE FILE ATTACHMENTS (Ensures Cloud Sync for Images)
  const processImageFile = async (file) => {
    if (noteEditableRef.current) noteEditableRef.current.focus();
    const userId = pb.authStore.model?.id;
    let finalUrl = null;

    if (!isGuestMode && userId && activeNoteRef.current) {
      try {
        const formData = new FormData();
        // Preserves original extension/type (supports .gif, .png, .jpg)
        formData.append('files', file, file.name || 'media.png'); 
        const updatedNote = await pb.collection('notes').update(activeNoteRef.current.id, formData, { "$autoCancel": false });
        const fileObj = updatedNote.files || updatedNote.images;
        if (fileObj && fileObj.length > 0) {
          const fileName = Array.isArray(fileObj) ? fileObj[fileObj.length - 1] : fileObj;
          finalUrl = pb.files.getUrl(updatedNote, fileName);
        }
      } catch (err) { 
        console.error("Media upload failed", err); 
        alert("File upload failed. The file may be too large.");
      }
    }

    if (!finalUrl) {
      if (!isGuestMode) return;
      const reader = new FileReader();
      reader.onload = (ev) => { injectImageToEditor(ev.target.result); };
      reader.readAsDataURL(file);
    } else {
      injectImageToEditor(finalUrl);
    }
  };

  const injectImageToEditor = (src) => {
    const deleteBtn = `<button contenteditable="false" onpointerdown="this.parentElement.remove(); window.dispatchEvent(new Event('note-resize-save'));" style="position: absolute; top: 8px; right: 8px; background: #dc2626; color: white; border: none; border-radius: 50%; width: 24px; height: 24px; cursor: pointer; z-index: 50; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; box-shadow: 0 4px 6px rgba(0,0,0,0.3); pointer-events: auto;">✕</button>`;

    // Ensure GIFs and images get the download flag if they point to PocketBase files
    let finalSrc = src;
    if (finalSrc.toLowerCase().endsWith('.gif') && !finalSrc.includes('download=1')) {
      finalSrc += (finalSrc.includes('?') ? '&' : '?') + 'download=1';
    }

    const imgHtml = `
      <div class="resizable-embed relative group" draggable="true" contenteditable="false" style="position: relative; resize: both; overflow: hidden; width: 300px; max-width: 100%; min-width: 50px; min-height: 50px; border-radius: 12px; display: inline-block; border: 2px solid transparent; transition: border 0.2s;" onmouseover="this.style.border='2px dashed #64748b'" onmouseout="this.style.border='2px solid transparent'">
        ${deleteBtn}
        <img src="${finalSrc}" style="width: 100%; height: 100%; object-fit: contain; pointer-events: none;" />
      </div><p><br></p>
    `;
    document.execCommand('insertHTML', false, imgHtml);
    handleNoteHtmlInput();
    saveNoteImmediately();
  };

  const handleEditorDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (!file.type.startsWith('image/')) return;
      processImageFile(file);
    }
  };

  const handleNotePaste = (e) => {
    if (e.clipboardData && e.clipboardData.files.length > 0) {
      const file = e.clipboardData.files[0];
      if (!file.type.startsWith('image/')) return;
      e.preventDefault();
      processImageFile(file);
      return;
    }

    const pastedText = e.clipboardData.getData('text');
    if (pastedText) {
       const urlRegex = /^(https?:\/\/[^\s]+)/i;
       if (urlRegex.test(pastedText.trim())) {
          e.preventDefault();
          injectAutoEmbed(pastedText.trim());
       }
    }
  };

  const handleCoverDrop = async (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (!file.type.startsWith('image/')) return;
      
      const userId = pb.authStore.model?.id;
      let finalUrl = null;

      if (!isGuestMode && userId && activeNoteRef.current) {
        try {
          const formData = new FormData();
          formData.append('files', file, file.name || 'cover.png'); 
          const updatedNote = await pb.collection('notes').update(activeNoteRef.current.id, formData);
          const fileObj = updatedNote.files || updatedNote.images;
          if (fileObj && fileObj.length > 0) {
            const fileName = Array.isArray(fileObj) ? fileObj[fileObj.length - 1] : fileObj;
            finalUrl = pb.files.getUrl(updatedNote, fileName);
          }
        } catch (err) { alert("Cover upload failed."); }
      }

      if (!finalUrl) {
        if (!isGuestMode) return;
        const reader = new FileReader();
        reader.onload = (ev) => { handleUpdateNoteMetaBatch({ coverType: 'image', coverValue: ev.target.result }); };
        reader.readAsDataURL(file);
      } else {
        handleUpdateNoteMetaBatch({ coverType: 'image', coverValue: finalUrl });
      }
    }
  };

  const handleCoverFileSelect = async (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const userId = pb.authStore.model?.id;
    let finalUrl = null;
    if (!isGuestMode && userId && activeNoteRef.current) {
      try {
        const formData = new FormData();
        formData.append('files', file, file.name || 'cover.png'); 
        const updatedNote = await pb.collection('notes').update(activeNoteRef.current.id, formData);
        const fileObj = updatedNote.files || updatedNote.images;
        if (fileObj && fileObj.length > 0) {
          const fileName = Array.isArray(fileObj) ? fileObj[fileObj.length - 1] : fileObj;
          finalUrl = pb.files.getUrl(updatedNote, fileName);
        }
      } catch (err) { alert("Cover upload failed."); }
    }
    if (!finalUrl) {
      if (!isGuestMode) return;
      const reader = new FileReader();
      reader.onload = (ev) => { handleUpdateNoteMetaBatch({ coverType: 'image', coverValue: ev.target.result }); };
      reader.readAsDataURL(file);
    } else {
      handleUpdateNoteMetaBatch({ coverType: 'image', coverValue: finalUrl });
    }
  };

  async function handleUpdateNoteMetaBatch(updates) {
    if (!activeNoteRef.current) return;
    const updatedCard = { ...activeNoteRef.current, ...updates };
    setActiveNote(updatedCard);
    const updatedList = notesRef.current.map((n) => (n.id === updatedCard.id ? updatedCard : n));
    setNotes(updatedList);

    const userId = pb.authStore.model?.id;
    if (isGuestMode || !userId) {
      safeSetLocalStorage('studybuddy_nullable_notes', updatedList);
    } else {
      try { await pb.collection('notes').update(updatedCard.id, updates); } catch (e) {}
    }
  }

  function executeRichFormat(command, value = null) {
    if (noteEditableRef.current) noteEditableRef.current.focus();
    document.execCommand(command, false, value);
    handleNoteHtmlInput();
    saveNoteImmediately();
  }

  function insertCustomHtml(html) {
    if (noteEditableRef.current) noteEditableRef.current.focus();
    document.execCommand('insertHTML', false, html);
    handleNoteHtmlInput();
    saveNoteImmediately();
  }

  function handleInsertGrid(rows, cols) {
    let tableHtml = `<br><div class="w-full overflow-x-auto" draggable="true" ondragstart="event.dataTransfer.setData('text/html', event.target.outerHTML)"><table style="width: 100%; min-width: 400px; border-collapse: collapse; border: 1px solid #475569; margin: 1rem 0;"><tbody>`;
    for (let r = 0; r < rows; r++) {
      tableHtml += `<tr>`;
      for (let c = 0; c < cols; c++) { tableHtml += `<td style="border: 1px solid #475569; padding: 8px; min-width: 50px; min-height: 24px;"></td>`; }
      tableHtml += `</tr>`;
    }
    tableHtml += `</tbody></table></div><p><br></p>`;
    insertCustomHtml(tableHtml);
    setIsGridMenuOpen(false);
  }

  function handleInsertLink() {
    const url = prompt("Enter Media/Link URL (Image, Video MP4, YouTube, or Website):");
    if (!url) return;
    injectAutoEmbed(url);
  }

  function handleInsertCodeBlock(defaultLang = 'javascript', defaultCode = '// Type or paste your code here...\nfunction studyBuddy() {\n  console.log("Ready to code!");\n}') {
    const block = `
      <div contenteditable="false" draggable="true" class="draggable-block my-4 rounded-2xl overflow-hidden border border-slate-700 bg-[#0b1329] shadow-2xl font-mono text-xs relative group flex items-stretch select-none" ondragstart="event.dataTransfer.setData('text/html', event.target.outerHTML)">
        <div class="bg-[#121c38] px-2 flex items-center justify-center cursor-grab text-slate-500 hover:text-white border-r border-slate-700" title="Drag to reorder">⠿</div>
        <div class="flex-1 flex flex-col">
          <div class="flex justify-between items-center px-4 py-2 bg-[#121c38] border-b border-slate-700 text-slate-300 pointer-events-auto">
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-red-500 inline-block"></span>
              <span class="w-3 h-3 rounded-full bg-yellow-500 inline-block"></span>
              <span class="w-3 h-3 rounded-full bg-green-500 inline-block"></span>
              <span class="text-[11px] text-slate-400 font-semibold ml-2">Code Snippet</span>
            </div>
            <select class="bg-slate-900 text-blue-400 text-[11px] px-2 py-1 rounded border border-slate-700 focus:outline-none font-semibold cursor-pointer">
              <option value="javascript" ${defaultLang === 'javascript' ? 'selected' : ''}>JavaScript</option>
              <option value="python" ${defaultLang === 'python' ? 'selected' : ''}>Python</option>
              <option value="html" ${defaultLang === 'html' ? 'selected' : ''}>HTML</option>
              <option value="css" ${defaultLang === 'css' ? 'selected' : ''}>CSS</option>
              <option value="cpp" ${defaultLang === 'cpp' ? 'selected' : ''}>C++</option>
              <option value="bash" ${defaultLang === 'bash' ? 'selected' : ''}>Bash</option>
              <option value="json" ${defaultLang === 'json' ? 'selected' : ''}>JSON</option>
            </select>
          </div>
          <div class="p-4 text-sky-300 overflow-x-auto whitespace-pre leading-relaxed select-all flex-1 pointer-events-auto" contenteditable="true">${defaultCode}</div>
          <div class="flex justify-between items-center px-4 py-2 bg-[#121c38] border-t border-slate-700 text-[10px] text-slate-400 pointer-events-auto">
            <span>Editable Code Block</span>
            <button onclick="navigator.clipboard.writeText(this.parentElement.previousElementSibling.innerText); alert('Code copied!');" class="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded-lg font-bold transition flex items-center gap-1 shadow">
              📋 Copy Code
            </button>
          </div>
        </div>
      </div>
      <p><br></p>
    `;
    insertCustomHtml(block);
  }

  function handleNoteContentFocus() {
    if (noteEditableRef.current && noteEditableRef.current.innerHTML.includes('Start typing or ask AI')) {
      noteEditableRef.current.innerHTML = '<p><br></p>';
      handleNoteHtmlInput();
    }
  }

  async function handleUpdateNoteTitle(newTitle) {
    if (!activeNoteRef.current) return;
    const updatedCard = { ...activeNoteRef.current, title: newTitle };
    setActiveNote(updatedCard);
    const updatedList = notesRef.current.map((n) => (n.id === updatedCard.id ? updatedCard : n));
    setNotes(updatedList);

    const userId = pb.authStore.model?.id;
    if (isGuestMode || !userId) {
      safeSetLocalStorage('studybuddy_nullable_notes', updatedList);
    } else {
      try {
        if (activeNoteRef.current.id.length < 15) {
          const created = await pb.collection('notes').create({ title: newTitle, htmlContent: activeNoteRef.current.htmlContent, user: userId });
          setActiveNote(created);
        } else {
          await pb.collection('notes').update(activeNoteRef.current.id, { title: newTitle, user: userId });
        }
      } catch (e) {}
    }
  }

  // === THIS IS THE NEW CODE YOU ARE PASTING IN ===
  async function handleGenerateMCQ() {
    if (!activeNoteRef.current || !activeNoteRef.current.htmlContent) return alert("Note is empty!");
    
    // Ask the user to name their quiz before generating!
    const quizName = prompt("Enter a name for this new quiz:", `${activeNoteRef.current.title} - Quiz`);
    if (!quizName) return; // Stop if they hit cancel

    setIsGeneratingQuiz(true);
    
    // Strip HTML to save tokens
    const plainTextNote = activeNoteRef.current.htmlContent.replace(/<[^>]+>/g, ' ').trim();

    const promptText = `You are an expert tutor. Create a 3-question Multiple Choice Quiz based STRICTLY on the following study notes.
    Notes: "${plainTextNote.substring(0, 3000)}"
    You MUST return ONLY a raw JSON array of objects using this exact structure, with no markdown fences:
    [
      {
        "question": "What is the main concept?",
        "options": ["A", "B", "C", "D"],
        "correctIndex": 1,
        "explainRight": "B is correct because...",
        "explainWrong": "The others are incorrect because..."
      }
    ]`;

    try {
      const res = await fetch("/api/ai", { 
        method: "POST", 
        headers: { "Content-Type": "application/json" }, 
        body: JSON.stringify({ prompt: promptText, context: 'mcq' }) 
      });
      
      const data = await res.json();
      let quizArray = typeof data === 'string' ? JSON.parse(data) : data.events || data;
      
      // Package the questions into a named quiz object
      const newQuizObj = {
        quizId: Date.now().toString(),
        quizName: quizName,
        questions: quizArray
      };

      // Append it to the existing quizzes (or create a new array if it's the first one)
      const existingQuizzes = activeNoteRef.current.quizData || [];
      await handleUpdateNoteMetaBatch({ quizData: [...existingQuizzes, newQuizObj] });
      
      alert(`"${quizName}" Generated Successfully! Open your Notes Drawer to play it.`);
    } catch (err) {
      alert("Failed to generate quiz. Try adding more text to your note.");
    } finally {
      setIsGeneratingQuiz(false);
    }
  }

  async function handleSendNotesAiPrompt(e) {
    e.preventDefault();
    if (!notesAiChatInput.trim()) return;
    setLoading(true);

    const userId = pb.authStore.model?.id;

    try {
      let targetNote = activeNoteRef.current;
      if (!targetNote) {
        const newCardData = { title: 'Untitled Note', htmlContent: '<p><br></p>', coverType: 'color', coverValue: '#1e293b', coverPos: 50 };
        if (isGuestMode || !userId) { targetNote = { id: Date.now().toString(), ...newCardData }; } 
        else { targetNote = await pb.collection('notes').create({ ...newCardData, user: userId }); }
        setNotes(prev => [targetNote, ...prev]); 
        setActiveNote(targetNote);
        activeNoteRef.current = targetNote; 
      }

      const promptText = notesAiChatInput;
      setNotesAiChatInput(''); 
      setIsNotesAiOpen(false);

      const currentHtml = noteEditableRef.current?.innerHTML || targetNote.htmlContent || "";
      const isNoteEmpty = !currentHtml || currentHtml.trim() === '' || currentHtml === '<p><br></p>' || currentHtml.includes('Start typing or ask AI');
      const safePrompt = promptText.replace(/"/g, '\\"');
      
      const contextualPrompt = `You are a strict HTML generator for a study notes app. 
      You MUST NOT output markdown, you MUST NOT use code fences like \`\`\`html, and you MUST NOT repeat these instructions. Output pure HTML only.

      User Request: "${safePrompt}"
      Current Note: ${isNoteEmpty ? '(Empty)' : currentHtml}

      TASK:
      1. If the user wants to add to the existing note, output [MODE: APPEND] followed by the new HTML.
      2. If the user wants to replace the note or start fresh, output [MODE: OVERWRITE] followed by the complete HTML.

      STRICT FORMATTING RULES - USE THESE EXACT HTML TAGS:
      - Headings: <h1>Text</h1> or <h2>Text</h2>
      - Text styling: <strong>bold</strong>, <i>italic</i>, <u>underline</u>
      - Divider line: <hr style="border-color: #475569; margin: 1rem 0;" />
      - Bullet list: <ul><li>item</li></ul>
      - Checkboxes: <ul><li><input type="checkbox" class="dark-checkbox"/> Task</li></ul>
      - Highlight: <span style="background-color: #06b6d4; color: white; padding: 2px 4px; border-radius: 4px;">text</span> (Pick one hex: #ec4899 pink, #06b6d4 cyan, #84cc16 lime, #a855f7 purple, #f97316 orange)
      - Table/Grid: <div class="w-full overflow-x-auto"><table style="width: 100%; border-collapse: collapse; border: 1px solid #475569; margin: 1rem 0;"><tbody><tr><td style="border: 1px solid #475569; padding: 8px;">Cell</td></tr></tbody></table></div>
      - Web Links: <a href="https://example.com" target="_blank" style="color: #60a5fa; text-decoration: underline;">Link Text</a>
      - Code snippets: [CODE] raw code here [/CODE]

      Respond ONLY with the mode tag and the requested HTML.`;

      const res = await fetch("/api/ai", { 
        method: "POST", 
        headers: { "Content-Type": "application/json" }, 
        body: JSON.stringify({ prompt: contextualPrompt, context: 'notes' }) 
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "AI Route returned an error response.");
      }
      
      let rawHtml = typeof data === 'string' ? data : (data.html || data.text || data.response || "");

      if (typeof rawHtml === 'string' && rawHtml.trim().startsWith('{')) {
        try {
          const parsed = JSON.parse(rawHtml);
          rawHtml = parsed.html || parsed.text || parsed.response || rawHtml;
        } catch(e) {}
      }

      rawHtml = rawHtml.replace(/^```html\s*/i, '').replace(/^```\s*/, '').replace(/```$/s, '').trim();

      // --- INTENT / MODE DETECTION ---
      let isAppendMode = false;
      
      // Robust regex check to catch any variation (with or without brackets, spaces, or markdown)
      if (/MODE:\s*APPEND/i.test(rawHtml)) {
        isAppendMode = true;
      } else if (/MODE:\s*OVERWRITE/i.test(rawHtml)) {
        isAppendMode = false;
      }

      // Mercilessly scrub the instruction tags and any attached markdown formatting from the final output
      rawHtml = rawHtml.replace(/[\*\[]*MODE:\s*(APPEND|OVERWRITE)[\*\]]*/gi, '').trim();
      
      // Clean up any stray dashes, HTML line breaks, or colons the AI might have accidentally attached to the tag
      rawHtml = rawHtml.replace(/^[:-]\s*/, '').replace(/^(<br\s*\/?>)+/, '').trim();

      // --- MACRO PROCESSOR FOR COMPLEX UI ---
      if (rawHtml) {
        rawHtml = rawHtml.replace(/<a /gi, '<a target="_blank" rel="noopener noreferrer" ');
        rawHtml = rawHtml.replace(/target="_blank"\s+target="_blank"/gi, 'target="_blank"');

        rawHtml = rawHtml.replace(/\[YOUTUBE:\s*(https?:\/\/[^\s\]]+)\]/gi, (match, url) => {
          const ytMatch = url.match(/(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
          if (ytMatch && ytMatch[1]) {
            const deleteBtn = `<button contenteditable="false" onpointerdown="this.parentElement.remove(); window.dispatchEvent(new Event('note-resize-save'));" style="position: absolute; top: 8px; right: 8px; background: #dc2626; color: white; border: none; border-radius: 50%; width: 24px; height: 24px; cursor: pointer; z-index: 50; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; box-shadow: 0 4px 6px rgba(0,0,0,0.3); pointer-events: auto;">✕</button>`;
            const preview = `<div class="my-4 w-full overflow-hidden rounded-2xl shadow-xl border border-slate-700 bg-black aspect-video"><iframe width="100%" height="100%" src="https://www.youtube.com/embed/${ytMatch[1]}" frameborder="0" allowfullscreen class="w-full h-full pointer-events-auto"></iframe></div>`;
            const resizableWrapper = `<div class="resizable-embed relative group" draggable="true" contenteditable="false" style="position: relative; resize: both; overflow: hidden; width: 300px; max-width: 100%; min-width: 50px; min-height: 50px; border-radius: 12px; display: inline-block; border: 2px solid transparent; transition: border 0.2s; margin-top: 10px;" onmouseover="this.style.border='2px dashed #64748b'" onmouseout="this.style.border='2px solid transparent'">${deleteBtn}${preview}</div>`;
            return `<br/><a href="${url}" target="_blank" rel="noopener noreferrer" style="color: #60a5fa; text-decoration: underline; font-weight: 500;">${url}</a><br/>${resizableWrapper}<p><br></p>`;
          }
          return match;
        });

        rawHtml = rawHtml.replace(/\[YOUTUBE_SEARCH:\s*([^\]]+)\]/gi, (match, topic) => {
          const encodedTopic = encodeURIComponent(topic.trim());
          const url = `https://www.youtube.com/results?search_query=${encodedTopic}`;
          return `<div class="my-3"><a href="${url}" target="_blank" rel="noopener noreferrer" contenteditable="false" style="display: inline-flex; align-items: center; background-color: #ef4444; color: white; padding: 8px 16px; border-radius: 8px; font-weight: bold; text-decoration: none; font-size: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.2); cursor: pointer;">▶️ Search YouTube: ${topic.trim()}</a></div><p><br></p>`;
        });

        rawHtml = rawHtml.replace(/\[CODE\]([\s\S]*?)\[\/CODE\]/gi, (match, codeText) => {
          const safeCode = codeText.replace(/</g, '&lt;').replace(/>/g, '&gt;').trim();
          return `<div contenteditable="false" draggable="true" class="draggable-block my-4 rounded-2xl overflow-hidden border border-slate-700 bg-[#0b1329] shadow-2xl font-mono text-xs relative group flex items-stretch select-none" ondragstart="event.dataTransfer.setData('text/html', event.target.outerHTML)"><div class="bg-[#121c38] px-2 flex items-center justify-center cursor-grab text-slate-500 hover:text-white border-r border-slate-700" title="Drag to reorder">⠿</div><div class="flex-1 flex flex-col"><div class="flex justify-between items-center px-4 py-2 bg-[#121c38] border-b border-slate-700 text-slate-300 pointer-events-auto"><div class="flex items-center gap-2"><span class="w-3 h-3 rounded-full bg-red-500 inline-block"></span><span class="w-3 h-3 rounded-full bg-yellow-500 inline-block"></span><span class="w-3 h-3 rounded-full bg-green-500 inline-block"></span><span class="text-[11px] text-slate-400 font-semibold ml-2">Code Snippet</span></div><select class="bg-slate-900 text-blue-400 text-[11px] px-2 py-1 rounded border border-slate-700 focus:outline-none font-semibold cursor-pointer"><option value="javascript">Code</option></select></div><div class="p-4 text-sky-300 overflow-x-auto whitespace-pre leading-relaxed select-all flex-1 pointer-events-auto" contenteditable="true">${safeCode}</div><div class="flex justify-between items-center px-4 py-2 bg-[#121c38] border-t border-slate-700 text-[10px] text-slate-400 pointer-events-auto"><span>Editable Code Block</span><button onclick="navigator.clipboard.writeText(this.parentElement.previousElementSibling.innerText); alert('Code copied!');" class="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded-lg font-bold transition flex items-center gap-1 shadow">📋 Copy Code</button></div></div></div><p><br></p>`;
        });

        if (noteEditableRef.current) {
          if (isAppendMode && !isNoteEmpty) {
            noteEditableRef.current.innerHTML += '<br/>' + rawHtml + '<p><br></p>';
          } else {
            noteEditableRef.current.innerHTML = rawHtml + '<p><br></p>';
          }
          latestHtmlRef.current = noteEditableRef.current.innerHTML; 
        }
        
        const updatedTitle = (targetNote.title === 'Untitled Note' || targetNote.title === 'AI Generated Note') 
          ? promptText.slice(0, 30) + '...' 
          : targetNote.title;

        handleUpdateNoteMetaBatch({ title: updatedTitle });
        handleNoteHtmlInput(); 
        pushNotificationLog("AI Note Updated", isAppendMode ? `Appended content to note.` : `Replaced note content.`);
      } else {
        alert("AI returned an empty response. Check if Ollama is running.");
      }
    } catch (err) { 
      console.error("Notes AI Frontend Error:", err);
      alert(`AI Assistant Error: ${err.message || "Failed to process prompt."}`); 
    } finally { 
      setLoading(false); 
    }
  }

  const createSnapToEdgeDrag = (posState, setPosState) => {
    let hasDragged = false;
    return (e) => {
      hasDragged = false;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      dragStart.current = { x: clientX - posState.left, y: clientY - posState.top };

      const handleTouchOrMouseMove = (moveEvent) => {
        const moveX = moveEvent.touches ? moveEvent.touches[0].clientX : moveEvent.clientX;
        const moveY = moveEvent.touches ? moveEvent.touches[0].clientY : moveEvent.clientY;
        if (Math.abs(moveX - clientX) > 4 || Math.abs(moveY - clientY) > 4) { hasDragged = true; isDragging.current = true; }
        if (hasDragged) setPosState({ left: moveX - dragStart.current.x, top: moveY - dragStart.current.y });
      };

      const handleDragEnd = () => {
        window.removeEventListener('mousemove', handleTouchOrMouseMove); window.removeEventListener('mouseup', handleDragEnd);
        window.removeEventListener('touchmove', handleTouchOrMouseMove); window.removeEventListener('touchend', handleDragEnd);
        setTimeout(() => { isDragging.current = false; }, 50);

        if (hasDragged) {
          setPosState((current) => {
            const screenWidth = window.innerWidth;
            const finalLeft = current.left < screenWidth / 2 ? 16 : screenWidth - 72;
            const finalTop = Math.max(60, Math.min(window.innerHeight - 120, current.top));
            return { left: finalLeft, top: finalTop };
          });
        }
      };

      window.addEventListener('mousemove', handleTouchOrMouseMove); window.addEventListener('mouseup', handleDragEnd);
      window.addEventListener('touchmove', handleTouchOrMouseMove); window.addEventListener('touchend', handleDragEnd);
    };
  };

  async function startCamera() {
    setCameraError(null); setIsLensOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) { 
        videoRef.current.srcObject = stream; 
        videoRef.current.play().catch(() => {});
      }
    } catch (err) { setCameraError("Camera unavailable or permission denied."); }
  }

  function stopCamera() { if (videoRef.current?.srcObject) videoRef.current.srcObject.getTracks().forEach(t => t.stop()); }

  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDayIndex = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function formatSelectedDate(day) { return `${monthNames[currentMonth.getMonth()].substring(0, 3)} ${day} ${currentMonth.getFullYear()}`; }

  function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // EXACT REPLICA OF THE CSS MASK GLOW (No harsh borders, pure transparent masking)
  function highlightText(text, query) {
    if (!query || query.length < 3 || !text) return text;
    const safeQuery = escapeRegExp(query);
    const parts = text.split(new RegExp(`(${safeQuery})`, 'gi'));
    return parts.map((part, i) => part.toLowerCase() === query.toLowerCase() ? (
      // Removed the 160px blurred backdrop, leaving just a clean, bold blue text highlight
      <span key={i} className="relative inline-block font-extrabold text-blue-400 bg-blue-500/10 px-0.5 rounded">
        {part}
      </span>
    ) : part);
  }

  // Safely Highlighting inner HTML strings for Active Note search
  function highlightHTMLString(htmlString, query) {
    if (!query || query.length < 3 || !htmlString) return htmlString;
    return htmlString.split('<').map((part, index) => {
      if (index === 0) return highlightTextToString(part, query);
      const tagEnd = part.indexOf('>');
      if (tagEnd === -1) return '<' + part; 
      const tag = part.substring(0, tagEnd + 1);
      const text = part.substring(tagEnd + 1);
      return '<' + tag + highlightTextToString(text, query);
    }).join('');
  }

  function highlightTextToString(text, query) {
    if (!text) return '';
    const safeQuery = escapeRegExp(query);
    const parts = text.split(new RegExp(`(${safeQuery})`, 'gi'));
    return parts.map(part => {
      if (part.toLowerCase() === query.toLowerCase()) {
        // Removed the 160px blurred backdrop for HTML strings as well
        return `<span class="relative inline-block font-extrabold text-blue-400 bg-blue-500/10 px-0.5 rounded">${part}</span>`;
      }
      return part;
    }).join('');
  }

  const handleGridTouchMove = (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const elem = document.elementFromPoint(touch.clientX, touch.clientY);
    if (elem && elem.dataset.r && elem.dataset.c) {
      setHoveredGrid({ r: parseInt(elem.dataset.r), c: parseInt(elem.dataset.c) });
    }
  };

  const isActiveNoteMatch = activeNote && isSearchActive && (
    (activeNote.title && activeNote.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (activeNote.htmlContent && activeNote.htmlContent.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const isDark = theme === 'dark';
  // Make the main background slightly translucent
  const bgClass = isDark ? 'bg-slate-950/90 text-slate-100' : 'bg-slate-50/90 text-slate-900';
  // Apply the new glass-panel CSS class and lower the opacity of the card backgrounds
  const cardClass = isDark ? 'bg-slate-900/60 glass-panel border-slate-700/50' : 'bg-white/60 glass-panel border-slate-200/50 shadow-sm';
  const inputClass = isDark ? 'bg-slate-950/50 border-slate-800 text-white' : 'bg-slate-100/50 border-slate-300 text-slate-900';
  const themeWrapperClass = isDark ? 'dark-theme' : 'light-theme';

  const userRecord = userSession.user;
  const avatarUrl = userRecord?.avatarUrl || (userRecord?.avatar ? pb.files.getUrl(userRecord, userRecord.avatar) : null);
  const t = UI_DICTIONARY[lang] || UI_DICTIONARY.en;

  // Prevents Next.js Hydration errors by waiting for the client to mount before rendering localStorage data
  if (!isMounted) return null;

  if (isNameModalOpen) {
    return (
      <div className={`min-h-screen ${bgClass} ${themeWrapperClass} flex flex-col justify-center items-center p-4 font-sans`}>
        <form onSubmit={handleSaveDisplayName} className={`${cardClass} p-6 rounded-3xl space-y-4 max-w-sm w-full text-center shadow-2xl`}>
          {avatarUrl ? <img src={avatarUrl} alt="Profile" className="w-16 h-16 rounded-full mx-auto border-2 border-blue-500 object-cover" /> : <User className="w-12 h-12 text-blue-400 mx-auto" />}
          <div><h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Welcome to StudyBuddy!</h3><p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'} mt-1`}>What display name would you like to use?</p></div>
          <input type="text" required value={customDisplayName} onChange={(e) => setCustomDisplayName(e.target.value)} placeholder="Enter display name..." className={`w-full p-3 rounded-xl text-center text-sm text-blue-500 font-bold focus:outline-none ${inputClass}`} />
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-xl text-xs transition">Save & Enter App</button>
        </form>
      </div>
    );
  }

  if (showTcRejected) {
    return (
      <div className={`min-h-screen ${bgClass} ${themeWrapperClass} flex flex-col justify-center items-center p-4 font-mono text-center space-y-6 relative overflow-hidden`}>
        <div className="absolute inset-0 bg-red-950/20 blur-3xl rounded-full" />
        <ShieldAlert className="w-24 h-24 text-red-500 relative z-10 animate-pulse" />
        <div className="relative z-10 space-y-2">
          <h1 className="text-6xl font-black text-red-500">304</h1>
          <h2 className="text-2xl font-bold">Access Denied / Not Modified</h2>
        </div>
        <p className={`max-w-lg relative z-10 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          You have declined the Terms & Conditions. StudyBuddy cannot be accessed without agreeing to our data liabilities, AI policies, and storage implementations. Your session data has not been modified.
        </p>
        <button onClick={() => window.location.reload()} className={`px-8 py-4 rounded-xl transition font-bold shadow-2xl relative z-10 ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-800'}`}>
          Reload and Try Again
        </button>
      </div>
    );
  }

  if (showTcModal) {
    return (
      <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-lg z-[9999] flex items-center justify-center p-4">
        <div className={`border p-6 rounded-3xl max-w-2xl w-full space-y-4 shadow-2xl flex flex-col max-h-[90vh] ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className={`flex items-center gap-2 border-b pb-3 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}><ShieldCheck className="w-6 h-6 text-blue-500" /><h2 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{t.tcTitle}</h2></div>
          <div className={`flex-1 overflow-y-auto p-5 border rounded-2xl text-xs space-y-5 leading-relaxed shadow-inner ${isDark ? 'bg-slate-950/80 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
            <p className="font-semibold text-blue-500 text-sm">Please carefully read through the complete terms and conditions below before using StudyBuddy.</p>
            <div className="space-y-2">
              <h3 className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>1. AI Processing, Accuracy & Privacy</h3>
              <p>StudyBuddy integrates advanced Large Language Models to parse schedule inputs and generate study milestones. <strong>AI models can make mistakes.</strong> You are strictly advised to verify critical deadlines, events, and notes generated by the AI Assistant. StudyBuddy takes no liability for missed deadlines or incorrect parsed information.</p>
            </div>
            <div className="space-y-2">
              <h3 className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>2. Data Collection & Liability</h3>
              <p>For Verified users, StudyBuddy collects and stores data in our Database (PocketBase), including but not limited to: Usernames, Emails, Passwords, Calendar Events, Notes (HTML Content), Images, and Files. While we take reasonable security measures, StudyBuddy and its developers are <strong>not fully liable for any damages</strong> arising from data breaches, hacks, or unauthorized access to this system.</p>
            </div>
            <div className="space-y-2">
              <h3 className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>3. Guest Mode Disclaimers</h3>
              <p>If you proceed using "Guest Mode", all data is saved locally on your device's browser (localStorage) and the AI purely functions for your localized use case. StudyBuddy cannot recover, sync, or protect lost local data. We are not liable for any misuse, corruption, or loss of data in this state.</p>
            </div>
            <div className="space-y-2">
              <h3 className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>4. Camera & Device Usage Permissions</h3>
              <p>Camera access is triggered strictly on-demand for OCR document scanning. No visual data is stored passively; it is only sent for processing when you explicitly command the AI to scan.</p>
            </div>
            <div className="space-y-2">
              <h3 className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>5. Background Services & Notifications</h3>
              <p>StudyBuddy utilizes a background Service Worker (sw.js) to deliver Web Push Notifications for your scheduled study timers and event reminders. This script runs in the background of your browser even when the application is closed to actively listen for alerts. You may revoke notification permissions at any time via your device or browser settings.</p>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            {(userSession.user?.tcAccepted || localStorage.getItem(`tc_accepted_${userSession.user?.id || 'guest'}`)) ? (
              <button onClick={() => setShowTcModal(false)} className="w-full py-4 rounded-xl font-bold text-xs transition shadow-lg bg-blue-600 hover:bg-blue-500 text-white cursor-pointer">
                Close Terms & Conditions
              </button>
            ) : (
              <>
                <button onClick={() => setShowTcRejected(true)} className={`flex-1 py-4 rounded-xl font-bold text-xs transition ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}>
                  Decline & Exit
                </button>
                <button onClick={async () => { 
                  // 1. Save locally for guests/fallback
                  localStorage.setItem(`tc_accepted_${userSession.user?.id || 'guest'}`, 'true'); 
                  
                  // 2. Save permanently to PocketBase for logged-in users
                  if (!isGuestMode && userSession.user?.id) {
                    try {
                      const updated = await pb.collection('users').update(userSession.user.id, { tcAccepted: true });
                      pb.authStore.save(pb.authStore.token, updated);
                      setUserSession({ isGuest: false, user: updated });
                      
                      // 3. Trigger Verify Prompt if unverified and not dismissed
                      if (!updated.verified && !localStorage.getItem(`verify_prompt_${updated.id}`)) {
                        setTimeout(() => setShowVerifyPrompt(true), 400);
                      }
                    } catch (e) { console.error(e); }
                  }
                  
                  setShowTcModal(false);
                }} className={`flex-1 py-4 rounded-xl font-bold text-xs transition shadow-lg bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer`}>
                  {t.acceptTc}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (authMode === 'gateway') {
    return (
      <div className={`min-h-screen ${bgClass} ${themeWrapperClass} flex flex-col justify-center items-center p-4 font-sans relative overflow-hidden transition-colors duration-300`}>
        
        {/* [GLOBAL STYLES] Injected directly into the component for scoped interactions and animations like marquees and shaking */}
      <style dangerouslySetInnerHTML={{__html: `
        :root { --cursor-x: 50vw; --cursor-y: 50vh; }
        .nullable-editor { direction: ltr !important; text-align: left !important; }
        .nullable-editor * { direction: ltr !important; text-align: left !important; }
        .nullable-editor ul { list-style-type: disc; padding-left: 1.5rem; margin: 0.5rem 0; }
        .nullable-editor mark { color: #000; border-radius: 2px; padding: 0 4px; font-weight: 600; }
        .nullable-editor h1 { font-size: 1.75rem; font-weight: 800; margin: 1rem 0 0.5rem 0; }
        .nullable-editor h2 { font-size: 1.35rem; font-weight: 700; margin: 0.75rem 0 0.4rem 0; }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.25); border-radius: 9999px; transition: background 0.2s ease; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(148, 163, 184, 0.45); }
        * { scrollbar-width: thin; scrollbar-color: rgba(148, 163, 184, 0.25) transparent; }
        
        /* MODERN BLUE/PURPLE TRANSPARENT CHECKBOX */
        .dark-checkbox { appearance: none; background-color: rgba(59, 130, 246, 0.15); margin: 0; font: inherit; color: currentColor; width: 1.25rem; height: 1.25rem; border: 2px solid rgba(139, 92, 246, 0.6); border-radius: 0.35rem; display: inline-grid; place-content: center; cursor: pointer; vertical-align: middle; margin-right: 0.5rem; transition: all 0.2s ease; }
        .dark-checkbox::before { content: ""; width: 0.65rem; height: 0.65rem; transform: scale(0); transition: 120ms transform ease-in-out; background-color: #38bdf8; transform-origin: center; clip-path: polygon(14% 44%, 0 65%, 50% 100%, 100% 16%, 80% 0%, 43% 62%); }
        .dark-checkbox:checked::before { transform: scale(1); }
        .dark-checkbox:checked { border-color: #3b82f6; background-color: rgba(59, 130, 246, 0.35); box-shadow: 0 0 10px rgba(56, 189, 248, 0.4); }

        /* --- AMBIENT FLUID COLOR-SHIFTING BACKGROUNDS --- */
        @keyframes ambient-drift {
          0% { transform: translate(0vw, 0vh) scale(1); filter: blur(80px) hue-rotate(0deg); opacity: 0.6; }
          25% { transform: translate(15vw, -10vh) scale(1.2); filter: blur(100px) hue-rotate(90deg); opacity: 0.2; }
          50% { transform: translate(-5vw, 15vh) scale(0.9); filter: blur(70px) hue-rotate(180deg); opacity: 0.8; }
          75% { transform: translate(-15vw, -15vh) scale(1.1); filter: blur(100px) hue-rotate(270deg); opacity: 0.3; }
          100% { transform: translate(0vw, 0vh) scale(1); filter: blur(80px) hue-rotate(360deg); opacity: 0.6; }
        }
        .ambient-blob { position: fixed; border-radius: 50%; z-index: 0; animation: ambient-drift ease-in-out infinite alternate; pointer-events: none; }

        /* --- GEOMETRIC SHAPE DRIFT & POPPING (PlayStation Vibe) --- */
        @keyframes shape-drift {
          0% { transform: translateY(calc(10vh + var(--scroll-parallax, 0px))) rotate(0deg) scale(0.8); opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 1; }
          100% { transform: translateY(calc(-110vh + var(--scroll-parallax, 0px))) rotate(360deg) scale(1.2); opacity: 0; }
        }

        @keyframes pop-burst {
          0% { transform: scale(1); opacity: 1; filter: hue-rotate(0deg) drop-shadow(0 0 10px currentColor); }
          50% { transform: scale(1.8); opacity: 0.9; filter: hue-rotate(90deg) drop-shadow(0 0 30px white); stroke-width: 12px; }
          100% { transform: scale(2.5) rotate(45deg); opacity: 0; filter: hue-rotate(180deg); stroke-width: 0px; }
        }

        .shape-layer { position: absolute; z-index: 0; animation: shape-drift linear infinite; }
        .shape-popped { animation: pop-burst 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards !important; pointer-events: none !important; }

        @keyframes shake { 0%, 100% { transform: translateX(0); } 20%, 60% { transform: translateX(-4px); } 40%, 80% { transform: translateX(4px); } }
        .animate-shake { animation: shake 0.35s cubic-bezier(.36,.07,.19,.97) both; }
        @keyframes marquee { 0% { transform: translateX(0%); } 100% { transform: translateX(-50%); } }
        .animate-marquee { display: inline-flex; animation: marquee 35s linear infinite; }

        .resizable-embed { display: inline-block; max-width: 100%; }
        @media (max-width: 768px) {
           .resizable-embed { width: 100% !important; height: auto !important; }
           .resizable-embed img { height: auto !important; width: 100% !important; object-fit: contain; }
           .resizable-embed video, .resizable-embed iframe { width: 100% !important; height: auto !important; aspect-ratio: 16/9; }
           table { display: block; overflow-x: auto; width: 100%; }
        }

        /* MODERN SLIDERS */
        .custom-slider { -webkit-appearance: none; appearance: none; height: 6px; border-radius: 999px; outline: none; transition: background 0.15s ease; }
        .custom-slider::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 16px; height: 16px; border-radius: 50%; background: #ffffff; cursor: pointer; box-shadow: 0 2px 5px rgba(0,0,0,0.5); border: 3.5px solid #3b82f6; transition: transform 0.15s cubic-bezier(0.4, 0, 0.2, 1); }
        .custom-slider::-moz-range-thumb { width: 16px; height: 16px; border-radius: 50%; background: #ffffff; cursor: pointer; box-shadow: 0 2px 5px rgba(0,0,0,0.5); border: 3.5px solid #3b82f6; transition: transform 0.15s cubic-bezier(0.4, 0, 0.2, 1); }
        .custom-slider:active::-webkit-slider-thumb { transform: scale(1.3); }
        .custom-slider:active::-moz-range-thumb { transform: scale(1.3); }

        /* --- OBLITERATE GOOGLE TRANSLATE BANNER --- */
        .goog-te-banner-frame, .skiptranslate > iframe { display: none !important; visibility: hidden !important; }
        body, html { top: 0px !important; }
        #goog-gt-tt, .goog-te-balloon-frame { display: none !important; }
        .goog-text-highlight { background-color: transparent !important; box-shadow: none !important; }
        .goog-te-combo { background-color: #0f172a !important; color: #e2e8f0 !important; border: 1px solid #1e293b !important; padding: 8px !important; border-radius: 8px !important; width: 100% !important; font-weight: 600 !important; cursor: pointer !important; outline: none !important; }
        .goog-logo-link { display: none !important; }
        .goog-te-gadget { color: transparent !important; font-size: 0px !important; }
        .goog-te-gadget .goog-te-combo { margin: 0 !important; }
        .glass-panel { backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); }
        .stagger-enter { opacity: 0; animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
      `}} />

      {/* AMBIENT COLOR-SHIFTING BLOBS */}
      <div className={`ambient-blob w-[60vw] h-[60vw] top-[-10%] left-[-10%] ${isDark ? 'bg-blue-600/30' : 'bg-blue-400/40'}`} style={{ animationDuration: '25s', animationDelay: '0s' }} />
      <div className={`ambient-blob w-[50vw] h-[50vw] bottom-[-10%] right-[-5%] ${isDark ? 'bg-purple-600/30' : 'bg-purple-400/40'}`} style={{ animationDuration: '28s', animationDelay: '-5s' }} />
      <div className={`ambient-blob w-[40vw] h-[40vw] top-[40%] left-[60%] ${isDark ? 'bg-emerald-600/20' : 'bg-emerald-400/30'}`} style={{ animationDuration: '32s', animationDelay: '-10s' }} />

      {/* GEOMETRIC BACKGROUND SHAPES (PlayStation Style & Interactive) */}
      {userSettings.showEffects && (
        <div className="fixed inset-0 z-[1] pointer-events-none overflow-hidden">
          {/* --- LEFT SIDE SHAPES --- */}
          <AnimatedShape shapeClass={`left-[4%] top-[100%] w-16 h-16 ${isDark ? 'text-blue-500/50 hover:text-blue-400/90' : 'text-blue-500/60 hover:text-blue-600/90'}`} duration="24s" delay="0s"><polygon points="50,10 90,90 10,90" /></AnimatedShape>
          <AnimatedShape shapeClass={`left-[12%] top-[100%] w-12 h-12 ${isDark ? 'text-purple-500/50 hover:text-purple-400/90' : 'text-purple-500/60 hover:text-purple-600/90'}`} duration="28s" delay="-7s"><rect x="20" y="20" width="60" height="60" /></AnimatedShape>
          <AnimatedShape shapeClass={`left-[7%] top-[100%] w-10 h-10 ${isDark ? 'text-emerald-500/50 hover:text-emerald-400/90' : 'text-emerald-500/60 hover:text-emerald-600/90'}`} duration="30s" delay="-15s"><circle cx="50" cy="50" r="35" /></AnimatedShape>

          {/* --- RIGHT SIDE SHAPES --- */}
          <AnimatedShape shapeClass={`right-[5%] top-[100%] w-20 h-20 ${isDark ? 'text-pink-500/50 hover:text-pink-400/90' : 'text-pink-500/60 hover:text-pink-600/90'}`} duration="22s" delay="-4s"><path d="M20,50 L80,50 M50,20 L50,80" /></AnimatedShape>
          <AnimatedShape shapeClass={`right-[14%] top-[100%] w-14 h-14 ${isDark ? 'text-cyan-500/50 hover:text-cyan-400/90' : 'text-cyan-500/60 hover:text-cyan-600/90'}`} duration="26s" delay="-12s"><polygon points="50,10 90,90 10,90" /></AnimatedShape>
          <AnimatedShape shapeClass={`right-[9%] top-[100%] w-16 h-16 ${isDark ? 'text-amber-500/50 hover:text-amber-400/90' : 'text-amber-500/60 hover:text-amber-600/90'}`} duration="32s" delay="-20s"><rect x="20" y="20" width="60" height="60" /></AnimatedShape>
        </div>
      )}

        {/* THEME TOGGLE FOR GATEWAY */}
        <button onClick={() => {
          const nextTheme = isDark ? 'light' : 'dark';
          setTheme(nextTheme); localStorage.setItem('studybuddy_theme', nextTheme);
        }} className={`absolute top-6 right-6 p-2.5 rounded-full border ${isDark ? 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700' : 'bg-white border-slate-200 text-slate-600 hover:text-blue-600 hover:bg-slate-50'} transition-all shadow-lg z-50 flex items-center gap-2`}>
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          <span className="text-xs font-bold pr-1">{isDark ? "Light" : "Dark"} Mode</span>
        </button>

        <div className={`w-full max-w-sm ${cardClass} p-6 rounded-3xl space-y-5 shadow-2xl relative z-10`}>
          <div className="text-center space-y-2">
            <span className="bg-blue-600 font-bold text-xs px-3 py-1 rounded-full text-white">Study Buddy</span>
            <h1 className="text-xl font-bold">{t.welcome}</h1>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Sign in to sync your schedule & notes across Phone and Desktop.</p>
          </div>
          <button onClick={handleGoogleLogin} className={`w-full border py-3 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-3 transition shadow-md ${isDark ? 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-white' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'}`}><GoogleIcon className="w-4 h-4" /><span>Sign In with Google</span></button>
          
          <div className={`p-3 border rounded-xl text-[10px] space-y-1 ${isDark ? 'bg-slate-950/80 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
            <p className={`font-bold flex items-center gap-1 ${isDark ? 'text-slate-300' : 'text-slate-800'}`}><ShieldCheck className="w-3.5 h-3.5 text-blue-500" /> Privacy & AI Terms:</p>
            <p>By signing in, you agree that AI is used to process schedules. <strong>{t.aiWarning}</strong> <button type="button" onClick={() => setShowTcModal(true)} className="text-blue-500 font-bold underline">Read T&Cs</button></p>
          </div>

          <div className="flex items-center my-3 w-full">
            <div className={`flex-1 border-t ${isDark ? 'border-slate-800' : 'border-slate-200'}`}></div>
            <span className={`px-4 text-[10px] uppercase font-bold tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Or Email</span>
            <div className={`flex-1 border-t ${isDark ? 'border-slate-800' : 'border-slate-200'}`}></div>
          </div>
          <div className={`flex p-1 rounded-2xl border text-xs font-semibold ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
            <button onClick={() => setAuthTab('login')} className={`flex-1 py-1.5 rounded-xl transition ${authTab === 'login' ? 'bg-blue-600 text-white shadow-sm' : isDark ? 'text-slate-400 hover:text-slate-300' : 'text-slate-500 hover:text-slate-700'}`}>Sign In</button>
            <button onClick={() => setAuthTab('signup')} className={`flex-1 py-1.5 rounded-xl transition ${authTab === 'signup' ? 'bg-blue-600 text-white shadow-sm' : isDark ? 'text-slate-400 hover:text-slate-300' : 'text-slate-500 hover:text-slate-700'}`}>Sign Up</button>
          </div>
          <form onSubmit={handleLoginSubmit} className="space-y-2.5 text-xs">
            <input type="text" required value={authForm.username} onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })} placeholder="Username" className={`w-full p-2.5 rounded-xl focus:outline-none ${inputClass}`} />
            {authTab === 'signup' && <input type="email" required value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} placeholder="Gmail address" className={`w-full p-2.5 rounded-xl focus:outline-none ${inputClass}`} />}
            <input type="password" required value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} placeholder="Password" className={`w-full p-2.5 rounded-xl focus:outline-none ${inputClass}`} />
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition"><KeyRound className="w-4 h-4" /> {authTab === 'login' ? 'Sign In' : 'Create Account'}</button>
          </form>
          <button type="button" onClick={handleGuestAccess} className={`w-full border font-semibold py-2.5 rounded-xl transition text-xs flex items-center justify-center gap-2 ${isDark ? 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300' : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'}`}><Smartphone className="w-4 h-4 text-emerald-500" /> Continue as Guest</button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${bgClass} ${themeWrapperClass} pb-36 md:pb-16 flex flex-col font-sans relative overflow-x-clip select-none transition-colors duration-200`}>
      
      {/* SPOTLIGHT OVERLAY DIMMER WITH MOUSE FLASHLIGHT CUTOUT */}
      <div 
        className={`fixed inset-0 z-[50] pointer-events-none transition-all duration-300`}
        style={{
          backgroundColor: `rgba(0,0,0,${dimmerOpacity})`,
          visibility: dimmerOpacity > 0 ? 'visible' : 'hidden',
          opacity: dimmerOpacity > 0 ? 1 : 0,
          maskImage: `radial-gradient(circle 250px at var(--cursor-x) var(--cursor-y), transparent 0%, rgba(0,0,0,0.8) 50%, black 100%)`,
          WebkitMaskImage: `radial-gradient(circle 250px at var(--cursor-x) var(--cursor-y), transparent 0%, rgba(0,0,0,0.8) 50%, black 100%)`
        }}
      />
      
      {/* ADDITIVE GLOW FOR MOUSE TO MATCH TEXT GLOW */}
      {searchLen > 0 && (
        <div 
          className="fixed top-0 left-0 w-[300px] h-[300px] rounded-full pointer-events-none z-[51] mix-blend-screen transition-opacity duration-300"
          style={{
            background: 'radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%)',
            transform: 'translate(calc(var(--cursor-x) - 50%), calc(var(--cursor-y) - 50%))',
            opacity: searchLen >= 3 ? 1 : searchLen * 0.3
          }}
        />
      )}

      {/* [GLOBAL STYLES] Injected directly into the component for scoped interactions and animations like marquees and shaking */}
      <style dangerouslySetInnerHTML={{__html: `
        :root { --cursor-x: 50vw; --cursor-y: 50vh; }
        .nullable-editor { direction: ltr !important; text-align: left !important; }
        .nullable-editor * { direction: ltr !important; text-align: left !important; }
        .nullable-editor ul { list-style-type: disc; padding-left: 1.5rem; margin: 0.5rem 0; }
        .nullable-editor mark { color: #000; border-radius: 2px; padding: 0 4px; font-weight: 600; }
        .nullable-editor h1 { font-size: 1.75rem; font-weight: 800; margin: 1rem 0 0.5rem 0; }
        .nullable-editor h2 { font-size: 1.35rem; font-weight: 700; margin: 0.75rem 0 0.4rem 0; }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

        {/* Add this inside your existing <style> block */}
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(148, 163, 184, 0.25); /* Subtle grey pill */
          border-radius: 9999px;
          transition: background 0.2s ease;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(148, 163, 184, 0.45); /* Darker on hover */
        }
        
        {/* Firefox support */}
        * {
          scrollbar-width: thin;
          scrollbar-color: rgba(148, 163, 184, 0.25) transparent;
        }
        
        /* MODERN BLUE/PURPLE TRANSPARENT CHECKBOX */
        .dark-checkbox {
          appearance: none; background-color: rgba(59, 130, 246, 0.15); margin: 0; font: inherit; color: currentColor;
          width: 1.25rem; height: 1.25rem; border: 2px solid rgba(139, 92, 246, 0.6); border-radius: 0.35rem;
          display: inline-grid; place-content: center; cursor: pointer; vertical-align: middle; margin-right: 0.5rem; transition: all 0.2s ease;
        }
        .dark-checkbox::before {
          content: ""; width: 0.65rem; height: 0.65rem; transform: scale(0); transition: 120ms transform ease-in-out;
          background-color: #38bdf8; transform-origin: center; clip-path: polygon(14% 44%, 0 65%, 50% 100%, 100% 16%, 80% 0%, 43% 62%);
        }
        .dark-checkbox:checked::before { transform: scale(1); }
        .dark-checkbox:checked { border-color: #3b82f6; background-color: rgba(59, 130, 246, 0.35); box-shadow: 0 0 10px rgba(56, 189, 248, 0.4); }

        /* --- GEOMETRIC SHAPE DRIFT & POPPING (PlayStation Vibe) --- */
        @keyframes shape-drift {
          0% { transform: translateY(calc(10vh + var(--scroll-parallax, 0px))) rotate(0deg) scale(0.8); opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 1; }
          100% { transform: translateY(calc(-110vh + var(--scroll-parallax, 0px))) rotate(360deg) scale(1.2); opacity: 0; }
        }

        @keyframes pop-burst {
          0% { transform: scale(1); opacity: 1; filter: hue-rotate(0deg) drop-shadow(0 0 10px currentColor); }
          50% { transform: scale(1.8); opacity: 0.9; filter: hue-rotate(90deg) drop-shadow(0 0 30px white); stroke-width: 12px; }
          100% { transform: scale(2.5) rotate(45deg); opacity: 0; filter: hue-rotate(180deg); stroke-width: 0px; }
        }

        .shape-layer {
          position: absolute;
          z-index: 0;
          animation: shape-drift linear infinite;
        }

        .shape-popped {
          animation: pop-burst 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards !important;
          pointer-events: none !important;
        }
        .shape-layer {
          position: absolute;
          z-index: 0;
          pointer-events: none;
          animation: shape-drift linear infinite;
          filter: drop-shadow(0 0 10px currentColor);
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-4px); }
          40% { transform: translateX(4px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
        .animate-shake { animation: shake 0.35s cubic-bezier(.36,.07,.19,.97) both; }

        @keyframes marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          display: inline-flex;
          animation: marquee 35s linear infinite;
        }

        .resizable-embed {
           display: inline-block;
           max-width: 100%;
        }
        /* Mobile grid and table fixes */
        @media (max-width: 768px) {
           .resizable-embed {
              width: 100% !important;
              height: auto !important;
           }
           .resizable-embed img {
              height: auto !important;
              width: 100% !important;
              object-fit: contain;
           }
           .resizable-embed video, .resizable-embed iframe {
              width: 100% !important;
              height: auto !important;
              aspect-ratio: 16/9;
           }
           table {
              display: block;
              overflow-x: auto;
              width: 100%;
           }
        }

        /* MODERN SAMSUNG/WINDOWS STYLE SLIDERS */
        .custom-slider {
          -webkit-appearance: none;
          appearance: none;
          height: 6px;
          border-radius: 999px;
          outline: none;
          transition: background 0.15s ease;
        }
        .custom-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #ffffff;
          cursor: pointer;
          box-shadow: 0 2px 5px rgba(0,0,0,0.5);
          border: 3.5px solid #3b82f6;
          transition: transform 0.15s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .custom-slider::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #ffffff;
          cursor: pointer;
          box-shadow: 0 2px 5px rgba(0,0,0,0.5);
          border: 3.5px solid #3b82f6;
          transition: transform 0.15s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .custom-slider:active::-webkit-slider-thumb {
          transform: scale(1.3);
        }
        .custom-slider:active::-moz-range-thumb {
          transform: scale(1.3);
        }

        /* --- OBLITERATE GOOGLE TRANSLATE BANNER & TOOLTIPS --- */
        .goog-te-banner-frame, .skiptranslate > iframe { display: none !important; visibility: hidden !important; }
        body, html { top: 0px !important; }
        #goog-gt-tt, .goog-te-balloon-frame { display: none !important; }
        .goog-text-highlight { background-color: transparent !important; box-shadow: none !important; }

        /* --- DARK MODE TRANSLATOR DROPDOWN --- */
        .goog-te-combo { 
          background-color: #0f172a !important; 
          color: #e2e8f0 !important; 
          border: 1px solid #1e293b !important; 
          padding: 8px !important; 
          border-radius: 8px !important; 
          width: 100% !important; 
          font-weight: 600 !important; 
          cursor: pointer !important; 
          outline: none !important;
        }
        /* --- AMBIENT FLUID BACKGROUNDS --- */
        @keyframes float {
          0%, 100% { transform: translateY(0) scale(1) translateX(0); }
          33% { transform: translateY(-30px) scale(1.05) translateX(20px); }
          66% { transform: translateY(20px) scale(0.95) translateX(-20px); }
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .ambient-blob {
          position: fixed;
          border-radius: 50%;
          filter: blur(100px);
          z-index: 0;
          animation: float 15s ease-in-out infinite;
          pointer-events: none;
        }

        .glass-panel {
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
        }

        .stagger-enter {
          opacity: 0;
          animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        
        /* Hide the bright "Powered by Google" text and logo */
        .goog-logo-link { display: none !important; }
        .goog-te-gadget { color: transparent !important; font-size: 0px !important; }
        .goog-te-gadget .goog-te-combo { margin: 0 !important; }
      `}} /> {/* <--- THIS CLOSES THE CSS BLOCK PROPERLY */}

      {/* GEOMETRIC BACKGROUND SHAPES (PlayStation Style & Interactive) */}
      {userSettings.showEffects && (
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
          {/* --- LEFT SIDE SHAPES --- */}
          <AnimatedShape shapeClass={`left-[4%] top-[100%] w-16 h-16 ${isDark ? 'text-blue-500/30 hover:text-blue-400/80' : 'text-blue-500/40 hover:text-blue-600/80'}`} duration="24s" delay="0s">
            <polygon points="50,10 90,90 10,90" />
          </AnimatedShape>
          <AnimatedShape shapeClass={`left-[12%] top-[100%] w-12 h-12 ${isDark ? 'text-purple-500/30 hover:text-purple-400/80' : 'text-purple-500/40 hover:text-purple-600/80'}`} duration="28s" delay="-7s">
            <rect x="20" y="20" width="60" height="60" />
          </AnimatedShape>
          <AnimatedShape shapeClass={`left-[7%] top-[100%] w-10 h-10 ${isDark ? 'text-emerald-500/30 hover:text-emerald-400/80' : 'text-emerald-500/40 hover:text-emerald-600/80'}`} duration="30s" delay="-15s">
            <circle cx="50" cy="50" r="35" />
          </AnimatedShape>

          {/* --- RIGHT SIDE SHAPES --- */}
          <AnimatedShape shapeClass={`right-[5%] top-[100%] w-20 h-20 ${isDark ? 'text-pink-500/30 hover:text-pink-400/80' : 'text-pink-500/40 hover:text-pink-600/80'}`} duration="22s" delay="-4s">
            <path d="M20,50 L80,50 M50,20 L50,80" />
          </AnimatedShape>
          <AnimatedShape shapeClass={`right-[14%] top-[100%] w-14 h-14 ${isDark ? 'text-cyan-500/30 hover:text-cyan-400/80' : 'text-cyan-500/40 hover:text-cyan-600/80'}`} duration="26s" delay="-12s">
            <polygon points="50,10 90,90 10,90" />
          </AnimatedShape>
          <AnimatedShape shapeClass={`right-[9%] top-[100%] w-16 h-16 ${isDark ? 'text-amber-500/30 hover:text-amber-400/80' : 'text-amber-500/40 hover:text-amber-600/80'}`} duration="32s" delay="-20s">
            <rect x="20" y="20" width="60" height="60" />
          </AnimatedShape>
        </div>
      )}

      {/* [SLIDING DISCLAIMER] A warning strip mandated by T&C to continuously inform users regarding AI constraints and data limits. */}
      {!userSettings.hideWarnings && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 text-amber-500/80 text-[10px] font-bold py-1.5 overflow-hidden flex w-full relative z-[75]">
          <div className="animate-marquee flex gap-16 whitespace-nowrap">
             <span className="flex items-center gap-1"><AlertTriangle className="w-3 h-3"/> AI Assistant can make mistakes. Always verify important dates, schedules, and generated notes.</span>
             <span className="flex items-center gap-1"><ShieldAlert className="w-3 h-3"/> Disclaimer: StudyBuddy collects user emails, credentials, text, images and uploaded files. We are not fully liable for damages arising from data breaches.</span>
             <span className="flex items-center gap-1"><Smartphone className="w-3 h-3"/> Guest Mode saves data locally; StudyBuddy cannot recover lost local data.</span>
             {/* Duplicate for infinite effect */}
             <span className="flex items-center gap-1"><AlertTriangle className="w-3 h-3"/> AI Assistant can make mistakes. Always verify important dates, schedules, and generated notes.</span>
             <span className="flex items-center gap-1"><ShieldAlert className="w-3 h-3"/> Disclaimer: StudyBuddy collects user emails, credentials, text, images and uploaded files. We are not fully liable for damages arising from data breaches.</span>
             <span className="flex items-center gap-1"><Smartphone className="w-3 h-3"/> Guest Mode saves data locally; StudyBuddy cannot recover lost local data.</span>
          </div>
        </div>
      )}

      {/* HEADER WITH MAC SPOTLIGHT SEARCH */}
      <header className={`p-4 ${cardClass} sticky top-0 z-[70] flex flex-col md:flex-row justify-between items-center border-b shadow-sm gap-3`}>
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2 cursor-pointer transition hover:scale-105" onClick={() => handleTabSwitch('calendar')}>
            <span className="bg-blue-600 font-bold text-xs px-2.5 py-1.5 rounded-lg text-white shadow">StudyBuddy</span>
            {isGuestMode ? <span className="text-[10px] bg-amber-500/20 text-amber-400 px-2.5 py-0.5 rounded-md font-bold">{t.guestMode}</span> : <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2.5 py-0.5 rounded-md font-bold">{t.cloudSynced}</span>}
          </div>
          
          <div className="flex items-center gap-2 md:hidden">
            <button onClick={() => setIsProfileOpen(true)} className="p-1.5 rounded-full border border-blue-500/30 bg-blue-500/10">
              {avatarUrl && !isGuestMode ? <img src={avatarUrl} alt="Avatar" className="w-5 h-5 rounded-full object-cover" /> : <User className="w-4 h-4 text-blue-400" />}
            </button>
            <button onClick={() => { setIsNotifOpen(!isNotifOpen); setHasUnreadNotifs(false); }} className={`p-2 rounded-full border relative ${isDark ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-200 border-slate-300 text-slate-700'}`}>
              <Bell className="w-4 h-4" />
              {hasUnreadNotifs && <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-amber-400 rounded-full animate-ping"></span>}
            </button>
          </div>
        </div>

        {/* Global Spotlight Search */}
        <div className="w-full md:max-w-md relative z-[70]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Spotlight Search events, notes, cafes..." className={`w-full pl-9 pr-4 py-2 rounded-xl text-xs font-semibold transition shadow-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${isDark ? 'bg-slate-950/90 border border-slate-800 text-white' : 'bg-slate-100 border border-slate-300 text-slate-900'}`} />
        </div>

        <div className="hidden md:flex items-center gap-3">
          <button onClick={() => handleTabSwitch('booking')} className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${activeTab === 'booking' ? 'bg-blue-600 text-white shadow-md' : isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-200 text-slate-600'}`}>
            <Bookmark className="w-4 h-4" /> Hangout Spots
          </button>
          <button onClick={() => handleTabSwitch('calendar')} className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${activeTab === 'calendar' ? 'bg-blue-600 text-white shadow-md' : isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-200 text-slate-600'}`}>
            <CalendarIcon className="w-4 h-4" /> {t.calendar}
          </button>
          <button onClick={() => handleTabSwitch('notes')} className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${activeTab === 'notes' ? 'bg-blue-600 text-white shadow-md' : isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-200 text-slate-600'}`}>
            <FileText className="w-4 h-4" /> {t.notes}
          </button>
          
          <div className="w-px h-6 bg-slate-700 mx-1"></div>

          <button onClick={() => setIsProfileOpen(true)} className="p-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 transition hover:scale-105">
            {avatarUrl && !isGuestMode ? <img src={avatarUrl} alt="Avatar" className="w-5 h-5 rounded-full object-cover" /> : <User className="w-4 h-4 text-blue-400" />}
          </button>
          <button onClick={() => { setIsNotifOpen(!isNotifOpen); setHasUnreadNotifs(false); }} className={`p-2 rounded-full border relative transition hover:scale-105 ${isDark ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-200 border-slate-300 text-slate-700'}`}>
            <Bell className="w-4 h-4" />
            {hasUnreadNotifs && <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-amber-400 rounded-full animate-ping"></span>}
          </button>
        </div>
      </header>

      {/* NOTES SIDEBAR FAST-TRAVEL DRAWER */}
      {notes.length > 0 && (
        <>
          <button onClick={() => setIsNotesDrawerOpen(!isNotesDrawerOpen)} className="fixed left-0 top-32 z-40 bg-blue-600 text-white p-2 rounded-r-2xl shadow-2xl hover:bg-blue-500 transition flex items-center">
            {isNotesDrawerOpen ? <ChevronLeftIcon className="w-4 h-4" /> : <ChevronRightIcon className="w-4 h-4" />}
          </button>
          <div className={`fixed inset-y-0 left-0 z-[80] w-72 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border-r p-4 shadow-2xl transition-transform duration-300 flex flex-col ${isNotesDrawerOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className={`flex justify-between items-center border-b pb-3 mb-3 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
              <h3 className="font-bold text-sm text-blue-500 flex items-center gap-2"><FileText className="w-4 h-4" /> Notes Drawer</h3>
              <button onClick={() => setIsNotesDrawerOpen(false)} className={`p-1 rounded-lg ${isDark ? 'hover:bg-slate-800 text-slate-400 hover:text-white' : 'hover:bg-slate-100 text-slate-500 hover:text-black'}`}><X className="w-4 h-4" /></button>
            </div>
            <div className="flex-1 overflow-y-auto flex flex-col gap-4 hide-scrollbar">
              {/* TOP HALF: NOTES */}
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-1">📖 Your Notes</p>
                {notes.map((n, index) => {
                  const isMatch = isSearchActive && n.title?.toLowerCase().includes(searchQuery.toLowerCase());
                  return (
                    <button 
                      key={n.id} 
                      ref={isMatch && index === 0 ? spotlightMatchRef : null}
                      onClick={() => { switchNote(n); handleTabSwitch('notes'); setIsNotesDrawerOpen(false); }} 
                      className={`w-full text-left p-2.5 rounded-xl text-xs font-semibold transition truncate flex items-center gap-2 border ${activeNote?.id === n.id ? 'bg-blue-600/20 text-blue-500 border-blue-500/40' : isDark ? 'bg-slate-950/50 border-slate-800 hover:bg-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 hover:bg-slate-200 text-slate-700'} ${isMatch ? 'spotlight-match-card !overflow-visible z-[60] shadow-[0_0_35px_10px_rgba(255,255,255,0.15)] ring-1 ring-white/50 scale-[1.02]' : ''}`}
                    >
                      {n.coverType === 'color' && <div className="w-3 h-3 rounded-full border border-white/20 shrink-0" style={{ backgroundColor: n.coverValue }}></div>}
                      {n.coverType === 'image' && <img src={n.coverValue} className="w-3 h-3 rounded-full object-cover shrink-0" alt="cover" />}
                      <span className="flex-1 truncate text-left">{highlightText(n.title || 'Untitled Card', isSearchActive ? searchQuery : '')}</span>
                    </button>
                  )
                })}
              </div>

              {/* BOTTOM HALF: QUIZZES */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <p className="text-[10px] font-bold text-amber-500 uppercase tracking-wider px-1">🎯 Your Quizzes</p>
                
                {/* Check if there are any quizzes across all notes */}
                {notes.every(n => !n.quizData || n.quizData.length === 0) ? (
                  <p className="text-xs text-slate-600 italic px-1">No quizzes generated yet.</p>
                ) : (
                  notes.flatMap(n => 
                    (n.quizData || []).map((quiz, qIdx) => (
                      <button 
                        key={`${n.id}-quiz-${quiz.quizId || qIdx}`} 
                        onClick={() => { 
                          setCurrentQuiz(quiz.questions); 
                          setCurrentQIndex(0); 
                          setSelectedOptionIndex(null); 
                          setShowAnswerReview(false); 
                          setIsQuizModalOpen(true);
                          setIsNotesDrawerOpen(false); // Close drawer to show modal
                        }} 
                        className={`w-full text-left p-2.5 rounded-xl text-xs font-bold transition flex flex-col gap-1 border ${isDark ? 'bg-amber-950/20 border-amber-900/50 hover:bg-amber-900/40 text-amber-400' : 'bg-amber-50 border-amber-200 hover:bg-amber-100 text-amber-700'}`}
                      >
                        <span className="truncate w-full">{quiz.quizName}</span>
                        <span className="text-[9px] opacity-70 truncate w-full font-medium">From: {n.title || 'Untitled'}</span>
                      </button>
                    ))
                  )
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* NOTIFICATIONS MODAL */}
      {isNotifOpen && (
        <div className={`p-4 border-b ${cardClass} space-y-2 text-xs z-[80] shadow-xl absolute w-full md:w-80 right-0`}>
          <div className="flex justify-between items-center font-bold pb-1 border-b border-slate-800">
            <span>Notifications & Sync Logs</span>
            <div className="flex items-center gap-2">
              <button onClick={() => setNotifications([])} className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-300 hover:text-white">Clear</button>
              <button onClick={() => setIsNotifOpen(false)}><X className="w-3.5 h-3.5" /></button>
            </div>
          </div>
          <div className="space-y-1.5 max-h-64 overflow-y-auto">
            {notifications.map((n) => (
              <div key={n.id} className={`p-2.5 rounded-xl border ${n.isYellow ? 'bg-amber-500/10 border-amber-500/30 text-amber-300' : isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
                <div className="flex justify-between font-semibold"><span>{n.title}</span><span className="text-[10px] opacity-70">{n.time}</span></div>
                <p className="text-[11px] mt-0.5 opacity-90">{n.msg}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SETTINGS MODAL */}
      {isProfileOpen && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-[999] flex items-center justify-center p-4">
          <div className={`p-6 rounded-3xl border ${cardClass} space-y-5 max-w-md md:max-w-4xl w-full shadow-2xl overflow-y-auto max-h-[90vh]`}>
            <div className="flex justify-between items-center border-b pb-3 border-slate-800">
              <h3 className="text-sm font-bold flex items-center gap-2 text-blue-400"><Settings className="w-4 h-4" /> {t.settings}</h3>
              <button onClick={() => setIsProfileOpen(false)}><X className="w-4 h-4" /></button>
            </div>

            <div className="p-3 rounded-2xl border border-blue-500/30 bg-blue-500/10 flex justify-between items-center text-xs">
              <div className="flex items-center gap-3">
                <label className="relative group cursor-pointer rounded-full overflow-hidden border-2 border-blue-500 w-12 h-12 flex items-center justify-center bg-blue-500/20 shadow-md">
                  {avatarUrl && !isGuestMode ? <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover group-hover:opacity-40 transition" /> : <User className="w-6 h-6 text-blue-400 group-hover:opacity-40 transition" />}
                  {!isGuestMode && (
                    <>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition pointer-events-none bg-black/40">
                        <UploadCloud className="w-5 h-5 text-white drop-shadow-md" />
                      </div>
                      <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                    </>
                  )}
                </label>
                <div>
                  <p className="font-bold text-blue-400 text-sm">{userRecord?.name || userRecord?.username || 'Student'}</p>
                  <p className="text-[10px] opacity-70">{isGuestMode ? 'Device Storage Mode' : userRecord?.email}</p>
                </div>
              </div>
              <button onClick={handleLogout} className="p-2 bg-red-600/20 text-red-400 rounded-xl hover:bg-red-600 hover:text-white transition flex items-center gap-1"><LogOut className="w-3.5 h-3.5" /> {t.logout}</button>
            </div>

            {/* RESPONSIVE GRID FOR DESKTOP */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs items-start">
              
              {/* LEFT COLUMN: Account & Profile */}
              <div className="space-y-4">
                {!isGuestMode && (
                  <form onSubmit={handleUpdateUsername} className="space-y-1.5">
                    <label className="font-semibold block text-slate-400">Customize Display Name</label>
                    <div className="flex gap-2">
                      <input type="text" value={editableUsername} onChange={(e) => setEditableUsername(e.target.value)} className={`flex-1 p-2.5 rounded-xl border ${inputClass}`} />
                      <button type="submit" className="bg-blue-600 text-white px-3 py-2 rounded-xl font-bold">{t.save}</button>
                    </div>
                  </form>
                )}

                {!isGuestMode && (
                  <div className="space-y-1.5 pt-2 border-t border-slate-800 md:border-t-0 md:pt-0">
                    <label className="font-semibold block text-slate-400 flex items-center gap-1.5"><KeyRound className="w-3.5 h-3.5 text-blue-400" /> Account Security (Set/Reset Password)</label>
                    <form onSubmit={handleSetPassword} className="flex gap-2">
                      <input type="password" value={newPasswordUpdate} onChange={(e) => setNewPasswordUpdate(e.target.value)} placeholder="New Password (8+ chars)" minLength={8} className={`flex-1 p-2.5 rounded-xl border ${inputClass}`} />
                      <button type="submit" className="bg-emerald-600 text-white px-3 py-2 rounded-xl font-bold">Update</button>
                    </form>
                    <p className="text-[10px] text-slate-500 leading-tight">Allows you to sign in using your username/email if Google Auth is down.</p>
                  </div>
                )}

                <div className="space-y-1.5 pt-2 border-t border-slate-800">
                  <label className="font-semibold block text-slate-400 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-blue-400" /> Connected Email</label>
                  <input 
                    type="email" 
                    value={userRecord?.email || userSettings.gmailAddress} 
                    disabled={!!userRecord?.email}
                    onChange={(e) => setUserSettings({...userSettings, gmailAddress: e.target.value})} 
                    placeholder="student@gmail.com" 
                    className={`w-full p-2.5 rounded-xl border ${inputClass} ${userRecord?.email ? 'opacity-60 cursor-not-allowed' : ''}`} 
                  />
                  {userRecord?.email && (
                    <div className="flex justify-between items-center mt-1">
                      <p className="text-[10px] text-blue-400">Synced from your account.</p>
                      {userRecord.verified ? (
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-md font-bold flex items-center gap-1 shadow-sm"><CheckCircle2 className="w-3 h-3" /> Verified</span>
                      ) : (
                        <button onClick={handleRequestVerification} className="text-[10px] bg-amber-500/20 border border-amber-500/30 hover:bg-amber-500/40 text-amber-400 px-2 py-0.5 rounded-md font-bold flex items-center gap-1 transition shadow-sm">
                          <AlertTriangle className="w-3 h-3" /> Click to Verify
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-800">
                  <label className="font-semibold block text-slate-400 flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-blue-400" /> Global Auto-Translate</label>
                  <div className={`w-full p-2 rounded-xl border ${inputClass} font-medium min-h-[44px] flex items-center overflow-hidden`}>
                    <div id="google_translate_element" className="w-full"></div>
                  </div>
                  <p className="text-[9px] text-slate-500 leading-tight mt-1">Dynamically translates UI, custom notes, and calendar events on the fly.</p>
                </div>
              </div>

              {/* RIGHT COLUMN: App Preferences & Sliders */}
              <div className="space-y-4">
                <div className="space-y-1.5 pt-4 border-t border-slate-800 md:pt-0 md:border-t-0">
                  <label className="font-semibold block text-slate-400 flex items-center gap-1.5"><Type className="w-3.5 h-3.5 text-blue-400" /> Global App Text Size</label>
                  <div className="flex items-center gap-3 bg-slate-950/50 p-3 rounded-xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 transition-all">A</span>
                    <div className="flex-1 relative flex items-center h-6">
                      <div className="absolute left-0 right-0 h-[6px] rounded-full bg-slate-800 pointer-events-none"></div>
                      <div className="absolute left-0 h-[6px] rounded-full bg-blue-500 pointer-events-none transition-all duration-200" style={{ width: `${((userSettings.fontSize - 14) / 6) * 100}%` }}></div>
                      <div className="absolute left-0 right-0 flex justify-between px-[5px] pointer-events-none z-0">
                        {[14, 16, 18, 20].map((stepVal) => (
                          <div key={stepVal} className={`w-1.5 h-1.5 rounded-full z-0 transition-colors duration-200 ${userSettings.fontSize >= stepVal ? 'bg-white' : 'bg-slate-600'}`}></div>
                        ))}
                      </div>
                      <input 
                        type="range" 
                        min="14" max="20" step="2" 
                        value={userSettings.fontSize} 
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          setUserSettings({...userSettings, fontSize: v});
                          localStorage.setItem('studybuddy_font_size', v);
                        }} 
                        className="w-full absolute inset-0 opacity-0 cursor-pointer z-10 m-0 p-0"
                      />
                      <div 
                        className="w-4 h-4 bg-white border-[3.5px] border-blue-500 rounded-full absolute pointer-events-none z-20 shadow-[0_2px_5px_rgba(0,0,0,0.5)] transition-all duration-200"
                        style={{ left: `calc(${((userSettings.fontSize - 14) / 6) * 100}% - 8px)` }}
                      ></div>
                    </div>
                    <span className="text-[16px] font-bold text-slate-300 transition-all">A</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded w-12 text-center shadow-inner ${isDark ? 'bg-slate-800 text-white' : 'bg-slate-200 text-slate-800'}`}>
                      {Math.round((userSettings.fontSize / 16) * 100)}%
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold block text-slate-400 flex items-center gap-1.5"><Volume2 className="w-3.5 h-3.5 text-blue-400" /> Timer Alarm Volume</label>
                  <div className="flex items-center gap-3 bg-slate-950/50 p-3 rounded-xl border border-slate-800">
                    <Volume2 className="w-3.5 h-3.5 text-slate-500 opacity-50 transition-all" />
                    <input 
                      type="range" min="0" max="1" step="0.01" 
                      value={userSettings.alarmVolume} 
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setUserSettings({...userSettings, alarmVolume: v});
                        localStorage.setItem('studybuddy_alarm_volume', v);
                      }} 
                      className="flex-1 custom-slider cursor-pointer"
                      style={{ background: `linear-gradient(to right, #3b82f6 ${userSettings.alarmVolume * 100}%, #1e293b ${userSettings.alarmVolume * 100}%)` }}
                    />
                    <Volume2 className="w-4 h-4 text-slate-300 transition-all" />
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded w-12 text-center shadow-inner ${isDark ? 'bg-slate-800 text-white' : 'bg-slate-200 text-slate-800'}`}>
                      {Math.round(userSettings.alarmVolume * 100)}%
                    </span>
                  </div>
                </div>

                <label className="font-semibold block text-slate-400 pt-2 border-t border-slate-800">Preferences & Theme</label>
                
                {/* NEW: Background Effects Toggle */}
                <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-800 bg-slate-950/50">
                  <span className="flex items-center gap-2"><Sparkles className="w-3.5 h-3.5 text-blue-400" /> Background Effects</span>
                  <input type="checkbox" checked={userSettings.showEffects} onChange={(e) => {
                    setUserSettings({ ...userSettings, showEffects: e.target.checked });
                    localStorage.setItem('studybuddy_show_effects', e.target.checked);
                  }} className="dark-checkbox" />
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-800 bg-slate-950/50">
                  <span>{t.themeMode}</span>
                  <button onClick={handleThemeToggle} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg font-bold text-[11px] flex items-center gap-1">
                    {isDark ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
                    {isDark ? t.lightMode : t.darkMode}
                  </button>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-800 bg-slate-950/50">
                  <span className="flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-blue-400" /> Show Study Timer</span>
                  <input type="checkbox" checked={userSettings.showTimer} onChange={(e) => setUserSettings({ ...userSettings, showTimer: e.target.checked })} className="dark-checkbox" />
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-800 bg-slate-950/50">
                  <span className="flex items-center gap-2"><Camera className="w-3.5 h-3.5 text-blue-400" /> {t.cameraAccess}</span>
                  <input type="checkbox" checked={userSettings.cameraAccess} onChange={(e) => setUserSettings({ ...userSettings, cameraAccess: e.target.checked })} className="dark-checkbox" />
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl border border-red-500/20 bg-red-500/5 mt-2">
                  <div className="flex flex-col">
                    <span className="flex items-center gap-1 text-red-400 font-bold"><ShieldAlert className="w-3.5 h-3.5" /> Disable T&C Warnings</span>
                    <span className="text-[9px] text-slate-500">I know what I am doing. Hide login checks.</span>
                  </div>
                  <input type="checkbox" checked={userSettings.hideWarnings} onChange={(e) => {
                    if (e.target.checked) {
                      if (window.confirm("Are you absolutely sure? You will no longer be reminded of AI hallucination risks or data liability terms.")) {
                        setUserSettings({ ...userSettings, hideWarnings: true });
                        localStorage.setItem('studybuddy_hide_warnings', 'true');
                        localStorage.setItem(`tc_accepted_${userSession.user?.id || 'guest'}`, 'true');
                      }
                    } else {
                      setUserSettings({ ...userSettings, hideWarnings: false });
                      localStorage.setItem('studybuddy_hide_warnings', 'false');
                    }
                  }} className="dark-checkbox !border-red-500" />
                </div>

                <button onClick={() => setShowTcModal(true)} className="p-3 w-full text-left bg-amber-500/10 border border-amber-500/30 rounded-xl text-[11px] text-amber-300 hover:bg-amber-500/20 transition mt-2 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> <span className="font-bold">Read AI & Privacy Terms</span>
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* CREATE NEW EVENT MODAL (MOBILE & EXPLICIT ADD) */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm" onClick={() => setIsCreateOpen(false)}>
          <div className={`w-full max-w-lg rounded-t-3xl md:rounded-3xl border ${cardClass} shadow-2xl flex flex-col max-h-[85vh] transition-transform`} onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/80 rounded-t-3xl md:rounded-t-3xl">
              <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2"><Plus className="w-4 h-4 text-blue-400" /> Create Manual Event</h2>
              <button onClick={() => setIsCreateOpen(false)} className="p-1.5 rounded-full hover:bg-slate-800"><X className="w-5 h-5 text-slate-400 hover:text-white transition" /></button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Event Title</label>
                <input type="text" placeholder="e.g. Maths Study Session" value={manualEvent.title} onChange={(e) => setManualEvent({...manualEvent, title: e.target.value})} className={`w-full p-3.5 rounded-xl border text-sm font-semibold ${inputClass} shadow-inner focus:outline-none`} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Date</label>
                  <input type="text" value={selectedDate} readOnly className={`w-full p-3.5 rounded-xl border text-sm ${inputClass} opacity-60 cursor-not-allowed`} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Time</label>
                  <input type="time" value={manualEvent.time} onChange={(e) => setManualEvent({...manualEvent, time: e.target.value})} className={`w-full p-3.5 rounded-xl border text-sm ${inputClass} shadow-inner focus:outline-none`} />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Summary (Optional)</label>
                <input type="text" placeholder="Short description..." value={manualEvent.summary} onChange={(e) => setManualEvent({...manualEvent, summary: e.target.value})} className={`w-full p-3.5 rounded-xl border text-sm ${inputClass} focus:outline-none`} />
              </div>

              {/* DUAL REMINDER OPTIONS */}
              <div className="space-y-2 py-2 border-y border-slate-800/50">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-300 cursor-pointer">
                  <input type="checkbox" checked={manualEvent.reminder1Hr || false} onChange={(e) => setManualEvent({...manualEvent, reminder1Hr: e.target.checked})} className="dark-checkbox" />
                  <span>🔔 1-Hour Email & Push Reminder</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-300 cursor-pointer">
                  <input type="checkbox" checked={manualEvent.reminder1Day || false} onChange={(e) => setManualEvent({...manualEvent, reminder1Day: e.target.checked})} className="dark-checkbox" />
                  <span>📅 1-Day Email & Push Reminder</span>
                </label>
              </div>

              {/* EVENT CUSTOM IMAGE */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex justify-between items-center">
                  <span>Event Background Image</span>
                  <label className="text-xs text-blue-400 cursor-pointer hover:underline">
                    {manualEvent.image ? 'Change Image' : 'Upload Image'}
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleEventImageUpload(e.target.files[0], false)} />
                  </label>
                </label>
                {manualEvent.image && (
                  <div className="w-full h-24 rounded-2xl relative overflow-hidden border border-slate-700 shadow-inner select-none" style={{ backgroundImage: `url(${manualEvent.image})`, backgroundSize: 'cover', backgroundPosition: 'center 50%' }}>
                    <button type="button" onClick={() => setManualEvent({...manualEvent, image: '', imagePos: 50})} className="absolute top-2 right-2 bg-red-600/80 p-1.5 rounded-full text-white shadow backdrop-blur-sm"><X className="w-3 h-3" /></button>
                  </div>
                )}
              </div>

              {/* SEVERITY TAG */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Severity Tag</label>
                <div className="flex gap-3">
                  {['#3b82f6', '#10b981', '#f59e0b', '#ef4444'].map(color => (
                    <button key={color} onClick={() => setManualEvent({...manualEvent, color: color})} style={{ backgroundColor: color }} className={`w-8 h-8 rounded-full border-2 transition-all ${manualEvent.color === color ? 'border-white scale-110 shadow-xl' : 'border-transparent opacity-50'}`} />
                  ))}
                  <button onClick={() => setManualEvent({...manualEvent, color: null})} className={`w-8 h-8 rounded-full border-2 flex items-center justify-center bg-slate-800 ${!manualEvent.color ? 'border-white shadow-xl' : 'border-slate-700 opacity-50'}`}><X className="w-4 h-4 text-white"/></button>
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-slate-800 bg-slate-900/80 rounded-b-3xl md:rounded-b-3xl">
              <button onClick={handleManualAddEvent} className="w-full bg-blue-600 text-white font-bold py-3.5 rounded-xl text-sm transition hover:bg-blue-500 shadow-lg hover:shadow-blue-500/25">Add to Calendar</button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL FOR CALENDAR EVENTS */}
      {selectedCalendarEvent && (
        <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm" onClick={() => setSelectedCalendarEvent(null)}>
          <div className={`w-full max-w-lg rounded-t-3xl md:rounded-3xl border ${cardClass} shadow-2xl flex flex-col max-h-[85vh] transition-transform`} onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/80 rounded-t-3xl md:rounded-t-3xl">
              <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2"><CalendarIcon className="w-4 h-4 text-blue-400" /> Edit Event Details</h2>
              <button onClick={() => { setSelectedCalendarEvent(null); }} className="p-1.5 rounded-full hover:bg-slate-800"><X className="w-5 h-5 text-slate-400 hover:text-white transition" /></button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Event Title</label>
                <input type="text" value={selectedCalendarEvent.title} onChange={(e) => setSelectedCalendarEvent({...selectedCalendarEvent, title: e.target.value})} className={`w-full p-3.5 rounded-xl border text-sm font-semibold ${inputClass} shadow-inner focus:outline-none`} />
              </div>

              {/* Native Date Picker for Editing Events */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Date</label>
                  <input 
                    type="date" 
                    value={convertToInputDate(selectedCalendarEvent.date)} 
                    onChange={(e) => setSelectedCalendarEvent({...selectedCalendarEvent, date: convertFromInputDate(e.target.value)})} 
                    className={`w-full p-3.5 rounded-xl border text-sm ${inputClass} shadow-inner focus:outline-none`} 
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Time</label>
                  <input 
                    type="time" 
                    value={selectedCalendarEvent.time} 
                    onChange={(e) => setSelectedCalendarEvent({...selectedCalendarEvent, time: e.target.value})} 
                    className={`w-full p-3.5 rounded-xl border text-sm ${inputClass} shadow-inner focus:outline-none`} 
                  />
                </div>
              </div>

              {/* DUAL REMINDER OPTIONS */}
              <div className="space-y-2 py-2 border-y border-slate-800/50">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-300 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={selectedCalendarEvent.reminder1Hr || false} 
                    onChange={(e) => setSelectedCalendarEvent({...selectedCalendarEvent, reminder1Hr: e.target.checked})} 
                    className="dark-checkbox" 
                  />
                  <span>🔔 1-Hour Before Email & Push Reminder</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-bold text-slate-300 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={selectedCalendarEvent.reminder1Day || false} 
                    onChange={(e) => setSelectedCalendarEvent({...selectedCalendarEvent, reminder1Day: e.target.checked})} 
                    className="dark-checkbox" 
                  />
                  <span>📅 1-Day Before Email & Push Reminder</span>
                </label>
              </div>

              {/* EVENT CUSTOM IMAGE & REPOSITIONING PREVIEW */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex justify-between items-center">
                  <span>Event Cover Background</span>
                  <label className="text-xs text-blue-400 cursor-pointer hover:underline">
                    {selectedCalendarEvent.image ? 'Change Image' : 'Upload Image'}
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={(e) => handleEventImageUpload(e.target.files[0], true)} 
                      className="hidden" 
                    />
                  </label>
                </label>

                {selectedCalendarEvent.image && (
                  <div className="space-y-2">
                    {/* Live Preview Banner with Drag-to-Reposition */}
                    <div 
                      className="w-full h-24 rounded-2xl relative overflow-hidden border border-slate-700 cursor-grab active:cursor-grabbing shadow-inner group select-none"
                      style={{
                        backgroundImage: `url(${selectedCalendarEvent.image})`,
                        backgroundSize: 'cover',
                        backgroundPosition: `center ${selectedCalendarEvent.imagePos !== undefined ? selectedCalendarEvent.imagePos : 50}%`
                      }}
                      onMouseDown={(e) => setEventCoverDragY(e.clientY)}
                      onMouseMove={(e) => {
                        if (eventCoverDragY !== null) {
                          const delta = eventCoverDragY - e.clientY;
                          let newPos = (selectedCalendarEvent.imagePos || 50) + (delta * 0.4);
                          newPos = Math.max(0, Math.min(100, newPos));
                          setSelectedCalendarEvent({...selectedCalendarEvent, imagePos: newPos});
                          setEventCoverDragY(e.clientY);
                        }
                      }}
                      onMouseUp={() => setEventCoverDragY(null)}
                      onMouseLeave={() => setEventCoverDragY(null)}
                      onTouchStart={(e) => setEventCoverDragY(e.touches[0].clientY)}
                      onTouchMove={(e) => {
                        if (eventCoverDragY !== null && e.touches[0]) {
                          const delta = eventCoverDragY - e.touches[0].clientY;
                          let newPos = (selectedCalendarEvent.imagePos || 50) + (delta * 0.4);
                          newPos = Math.max(0, Math.min(100, newPos));
                          setSelectedCalendarEvent({...selectedCalendarEvent, imagePos: newPos});
                          setEventCoverDragY(e.touches[0].clientY);
                        }
                      }}
                      onTouchEnd={() => setEventCoverDragY(null)}
                    >
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition backdrop-blur-[1px] pointer-events-none">
                        <span className="text-[10px] font-bold bg-black/70 text-white px-2.5 py-1 rounded-lg flex items-center gap-1 shadow">
                          <MoveVertical className="w-3 h-3" /> Drag Up/Down to Reposition
                        </span>
                      </div>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => setSelectedCalendarEvent({...selectedCalendarEvent, image: '', imagePos: 50})} 
                      className="text-[10px] text-red-400 hover:text-red-300 font-semibold transition block"
                    >
                      Remove Background Image
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex justify-between items-center">
                  <span>Summary / Notes</span>
                  <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-lg p-1">
                    <button onClick={() => insertCalendarCustomHtml('<ul><li><input type="checkbox" class="dark-checkbox" /> Task item</li></ul>')} className="p-1 rounded hover:bg-slate-800 text-slate-300"><CheckSquare className="w-3.5 h-3.5" /></button>
                    <button onClick={() => executeCalendarFormat('bold')} className="p-1 rounded hover:bg-slate-800 text-slate-300"><Bold className="w-3.5 h-3.5" /></button>
                    <button onClick={() => executeCalendarFormat('underline')} className="p-1 rounded hover:bg-slate-800 text-slate-300"><Underline className="w-3.5 h-3.5" /></button>
                    <button onClick={() => executeCalendarFormat('italic')} className="p-1 rounded hover:bg-slate-800 text-slate-300"><Italic className="w-3.5 h-3.5" /></button>
                  </div>
                </label>
                <div 
                  ref={calendarEditableRef}
                  contentEditable 
                  suppressContentEditableWarning 
                  onInput={syncCalendarSummaryHtml} 
                  onBlur={syncCalendarSummaryHtml}
                  onClick={(e) => {
                    if (e.target.tagName === 'INPUT' && e.target.type === 'checkbox') {
                      if (e.target.checked) e.target.setAttribute('checked', 'checked');
                      else e.target.removeAttribute('checked');
                      syncCalendarSummaryHtml();
                    }
                  }}
                  className={`w-full p-3.5 rounded-xl border text-sm nullable-editor ${inputClass} min-h-[5rem] overflow-y-auto focus:outline-none`} 
                />
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Severity Tag</label>
                <div className="flex gap-3">
                  {['#3b82f6', '#10b981', '#f59e0b', '#ef4444'].map(color => (
                    <button key={color} onClick={() => setSelectedCalendarEvent({...selectedCalendarEvent, color: color})} style={{ backgroundColor: color }} className={`w-8 h-8 rounded-full border-2 transition-all ${selectedCalendarEvent.color === color ? 'border-white scale-110 shadow-xl' : 'border-transparent opacity-50'}`} />
                  ))}
                  <button onClick={() => setSelectedCalendarEvent({...selectedCalendarEvent, color: null})} className={`w-8 h-8 rounded-full border-2 flex items-center justify-center bg-slate-800 ${!selectedCalendarEvent.color ? 'border-white shadow-xl' : 'border-slate-700 opacity-50'}`}><X className="w-4 h-4 text-white"/></button>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800">
                <button onClick={handleGenerateMilestones} disabled={loadingMilestones} className="w-full py-3 bg-gradient-to-r from-purple-600/20 to-indigo-600/20 text-purple-300 hover:from-purple-600/30 hover:to-indigo-600/30 border border-purple-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition shadow-sm">
                  {loadingMilestones ? <Sparkles className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} {loadingMilestones ? 'AI Generating Milestones...' : 'Generate Traffic-Light Milestones'}
                </button>
              </div>
            </div>

            <div className="p-5 border-t border-slate-800 bg-slate-900/80 rounded-b-3xl md:rounded-b-3xl flex gap-3">
              <button onClick={() => { triggerInstantDelete(selectedCalendarEvent, 'event'); setSelectedCalendarEvent(null); }} className="flex-1 bg-slate-800 text-slate-300 font-bold py-3.5 rounded-xl text-sm transition hover:bg-slate-700">Discard</button>
              <button onClick={handleUpdateSelectedEvent} className="flex-1 bg-blue-600 text-white font-bold py-3.5 rounded-xl text-sm transition hover:bg-blue-500 shadow-lg hover:shadow-blue-500/25">Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTAINER */}
      <main className={`flex-1 p-4 max-w-md md:max-w-full lg:max-w-[90rem] md:px-8 mx-auto w-full space-y-4 ${isScreenShaking ? 'animate-shake' : ''}`}>
        
        {/* [UI VIEW] HANGOUTS / STUDY SPOTS TAB (Collapsible Categories Setup) */}
        {activeTab === 'booking' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-sm font-semibold text-slate-400 flex items-center gap-2"><Bookmark className="w-4 h-4 text-blue-500" /> Curated Student Hangouts</h2>
            </div>
            
            <div className="space-y-6">
              {SPOT_CATEGORIES.map((category) => {
                // Filter spots that match the category types
                const spotsInCategory = studySpots.filter(spot => category.types.includes(spot.type));
                if (spotsInCategory.length === 0) return null;
                
                const isCollapsed = collapsedCategories[category.id];

                return (
                  <div key={category.id} className="space-y-3">
                    <button 
                      onClick={() => toggleCategory(category.id)} 
                      className={`w-full flex items-center justify-between p-3 rounded-2xl border transition ${isDark ? 'bg-slate-900 border-slate-800 hover:bg-slate-800' : 'bg-white border-slate-200 hover:bg-slate-50 shadow-sm'}`}
                    >
                      <span className={`font-bold text-sm flex items-center gap-2 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{category.icon} {category.name}</span>
                      {isCollapsed ? <ChevronDown className="w-5 h-5 text-slate-500" /> : <ChevronUp className="w-5 h-5 text-slate-500" />}
                    </button>
                    
                    {!isCollapsed && (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
                        {spotsInCategory.map((spot, index) => {
                          const isMatch = isSearchActive && spot.name.toLowerCase().includes(searchQuery.toLowerCase());
                          return (
                            <div key={spot.id} ref={isMatch && index === 0 ? spotlightMatchRef : null} className={`rounded-2xl border ${cardClass} transition-all flex flex-col ${isMatch ? 'spotlight-match-card !overflow-visible z-[60] shadow-[0_0_35px_10px_rgba(255,255,255,0.15)] ring-1 ring-white/50 scale-[1.02] bg-slate-800' : 'overflow-hidden hover:shadow-lg z-10'}`}>
                              <ImageCarousel images={spot.images} onClick={() => setSelectedSpot(spot)} />
                              <div className={`p-5 space-y-2 flex-1 flex flex-col ${isDark ? 'bg-slate-900' : 'bg-slate-50'} ${isMatch ? '!overflow-visible' : ''}`}>
                                <div className={isMatch ? '!overflow-visible' : ''}>
                                  <h3 className={`font-bold text-sm ${isMatch ? '' : 'truncate'} ${isDark ? 'text-white' : 'text-slate-900'}`}>{highlightText(spot.name, isSearchActive ? searchQuery : '')}</h3>
                                  <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold mt-1 inline-block ${isDark ? 'bg-blue-600/20 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>{spot.type}</span>
                                </div>
                                <p className={`text-xs flex-1 ${isDark ? 'text-slate-400' : 'text-slate-600'} ${isMatch ? '' : 'line-clamp-3'}`}>{highlightText(spot.desc, isSearchActive ? searchQuery : '')}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {selectedSpot && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm" onClick={() => setSelectedSpot(null)}>
                <div className={`w-full max-w-sm rounded-3xl overflow-hidden border ${cardClass} shadow-2xl`} onClick={e => e.stopPropagation()}>
                  <ImageCarousel images={selectedSpot.images} onClick={() => {}} />
                  <div className="p-6 space-y-4">
                    <div className="flex justify-between items-start">
                      <div><h2 className="text-lg font-bold">{selectedSpot.name}</h2><span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">{selectedSpot.type}</span></div>
                      <button onClick={() => setSelectedSpot(null)} className="p-1.5 bg-slate-800 rounded-full hover:bg-slate-700"><X className="w-4 h-4 text-white" /></button>
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed">{selectedSpot.desc}</p>
                    <div className="pt-4 border-t border-slate-800">
                      <a href={selectedSpot.url} target="_blank" rel="noreferrer" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition">
                        <span>Visit Official Website</span><ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* [UI VIEW] CALENDAR & SCHEDULING TAB */}
        {activeTab === 'calendar' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
              
              <div className={`md:col-span-2 lg:col-span-3 space-y-4 ${isSearchActive ? '' : 'relative z-20'}`}>
                <div className="flex justify-between items-center relative z-20">
                  <h2 className="text-sm font-semibold text-slate-400">{t.scheduled}</h2>
                  <div className="flex items-center gap-3">
                    {isMultiSelectMode && (
                      <>
                        <span className="text-xs font-bold text-blue-400 px-1">{selectedEventIds.length} Selected</span>
                        
                        {/* [NEW] Select All / Deselect All Toggle */}
                        <button 
                          onClick={() => selectedEventIds.length === events.length ? setSelectedEventIds([]) : setSelectedEventIds(events.map(e => e.id))} 
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition"
                        >
                          <CheckSquare className="w-3.5 h-3.5" /> {selectedEventIds.length === events.length ? 'None' : 'All'}
                        </button>

                        <button onClick={handleBatchComplete} className="p-1.5 bg-emerald-600 text-white rounded-lg text-xs font-semibold flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Done</button>
                        <button onClick={handleBatchDelete} className="p-1.5 bg-red-600 text-white rounded-lg text-xs font-semibold flex items-center gap-1"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
                      </>
                    )}
                    <button onClick={() => setIsMultiSelectMode(!isMultiSelectMode)} className={`hidden md:block text-xs font-bold px-3 py-1.5 rounded-lg border transition ${isMultiSelectMode ? 'bg-blue-600 text-white border-blue-500' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'}`}>
                      {isMultiSelectMode ? 'Cancel Selection' : 'Select Mode'}
                    </button>
                    <span className="text-xs text-slate-500">{events.length} Items</span>
                  </div>
                </div>

                {/* AI LOADING VISUAL OVERLAY */}
                {loading && (
                  <div className="p-4 rounded-2xl border border-purple-500/30 bg-purple-900/20 flex items-center gap-3 shadow-lg relative z-30 mb-4 animate-pulse">
                    <RefreshCw className="w-5 h-5 text-purple-400 animate-spin" />
                    <p className="text-sm font-bold text-purple-300">AI is analyzing and creating your schedule...</p>
                  </div>
                )}

                {events.length === 0 ? (
                  <div className="space-y-4 py-8 text-center">
                    <div className="p-6 rounded-3xl border border-dashed border-slate-800 space-y-2 bg-slate-900/40 max-w-md mx-auto relative z-30">
                      <Sparkles className="w-8 h-8 text-blue-400 mx-auto animate-pulse" />
                      <p className="text-xs font-semibold text-slate-300">Your Calendar is Empty</p>
                      <p className="text-[11px] text-slate-500">Type a prompt: e.g., "Dental appointment on 30 July at 2pm"</p>
                    </div>

                    <form onSubmit={(e) => { e.preventDefault(); handleAiPromptSubmission(emptyStatePrompt); }} className={`p-2 rounded-2xl border ${cardClass} flex items-center gap-2 shadow-lg max-w-md mx-auto relative z-30`}>
                      <Sparkles className="w-4 h-4 text-blue-400 ml-2 shrink-0" />
                      <input type="text" value={emptyStatePrompt} onChange={(e) => setEmptyStatePrompt(e.target.value)} placeholder='Type multi-event prompt...' className="flex-1 bg-transparent text-xs focus:outline-none placeholder-slate-500" />
                      <button type="submit" disabled={loading || !emptyStatePrompt.trim()} className="bg-blue-600 text-white p-2 rounded-xl">
                        {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                      </button>
                    </form>
                  </div>
                ) : (
                  Object.entries(groupAndSortEvents(events)).map(([dateKey, groupEvents]) => {
                    const groupHasMatch = isSearchActive && groupEvents.some(evt => evt.title?.toLowerCase().includes(searchQuery.toLowerCase()) || evt.summary?.toLowerCase().includes(searchQuery.toLowerCase()));
                    return (
                      <div key={dateKey} className={`space-y-2 ${isSearchActive && groupHasMatch ? 'relative z-[60]' : 'relative z-30'}`}>
                        <div className="flex items-center gap-2 px-1">
                          <h3 className="text-xs font-bold text-blue-400 uppercase tracking-wider">{formatGroupHeader(dateKey)}</h3>
                          <div className="flex-1 h-px bg-slate-800/80"></div>
                        </div>

                        <div className="grid grid-cols-1 gap-3">
                          {groupEvents.map((evt, idx) => {
                            const isSwipingThis = activeSwipeId === evt.id;
                            const isPopping = poppingId === evt.id;
                            const offset = isSwipingThis ? swipeOffset : 0;
                            const isSelected = selectedEventIds.includes(evt.id);
                            const isMatch = isSearchActive && (evt.title?.toLowerCase().includes(searchQuery.toLowerCase()) || evt.summary?.toLowerCase().includes(searchQuery.toLowerCase()));

                            let dynamicPillStyle = cardClass;
                            if (offset > 0) dynamicPillStyle = `bg-gradient-to-r from-emerald-600 to-emerald-500 text-white border-emerald-400 shadow-lg`;
                            else if (offset < 0) dynamicPillStyle = `bg-gradient-to-r from-red-600 to-rose-600 text-white border-red-400 shadow-lg`;

                            const plainTextSummary = evt.summary ? evt.summary.replace(/<[^>]+>/g, '').trim() : '';

                            return (
                              <div
                              key={evt.id || `evt-${idx}`}
                              ref={isMatch ? spotlightMatchRef : null}
                              onTouchStart={(e) => handlePillTouchStart(evt, e)} onTouchMove={handlePillTouchMove} onTouchEnd={() => handlePillTouchEnd(evt)} 
                              onMouseDown={(e) => handlePillTouchStart(evt, e)} onMouseMove={handlePillTouchMove} onMouseUp={() => handlePillTouchEnd(evt)} 
                              style={{ 
                                transform: `translateX(${offset}px) scale(${isPopping ? 1.05 : 1})`, 
                                /* Allow box-shadow and border-color to transition smoothly alongside the swipe logic */
                                transition: isSwipingThis ? 'none' : 'transform 0.2s ease, box-shadow 0.3s ease, border-color 0.3s ease' 
                              }}
                              className={`relative group w-full p-3.5 rounded-2xl border flex items-center justify-between text-left overflow-hidden cursor-pointer ${isMatch ? 'spotlight-match-card !overflow-visible z-[70] ring-1 ring-white/50 shadow-[0_0_35px_10px_rgba(255,255,255,0.15)] bg-slate-800 scale-[1.02]' : 'z-10 hover:z-[60] hover:border-blue-500/60 hover:shadow-[0_10px_40px_-10px_rgba(59,130,246,0.3)]'} ${dynamicPillStyle} ${isSelected ? 'ring-2 ring-blue-500 bg-blue-900/20' : ''}`}
                            >
                              {/* 🖼️ Background Image Layer with Left-Hand Fade & Custom Position */}
                              {evt.image && (
                              <div 
                                className="absolute inset-0 pointer-events-none z-0 opacity-40 group-hover:opacity-80 group-hover:scale-105 transition-all duration-700 ease-out"
                                style={{
                                  backgroundImage: `url(${evt.image})`,
                                  backgroundSize: 'cover',
                                  backgroundPosition: `center ${evt.imagePos || 50}%`,
                                  WebkitMaskImage: 'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.1) 25%, rgba(0,0,0,0.7) 65%, rgba(0,0,0,1) 100%)',
                                  maskImage: 'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.1) 25%, rgba(0,0,0,0.7) 65%, rgba(0,0,0,1) 100%)'
                                }}
                              />
                              )}

                              {evt.color && <div style={{ backgroundColor: evt.color }} className="absolute left-0 top-0 bottom-0 w-1.5 opacity-80 z-20 transition-transform duration-300 group-hover:scale-y-110" />}

                              <div 
                                className="flex items-center space-x-3 overflow-hidden flex-1 pl-2 cursor-pointer relative z-10"
                                onClick={(e) => { 
                                  e.stopPropagation(); 
                                  if (isMultiSelectMode) toggleSelectEvent(evt.id); 
                                  else if (window.innerWidth >= 768) setSelectedCalendarEvent(evt); 
                                }}
                                onDoubleClick={(e) => { 
                                  e.stopPropagation(); 
                                  if (!isMultiSelectMode && window.innerWidth < 768) setSelectedCalendarEvent(evt); 
                                }}
                              >
                                <div 
                                  className={`shrink-0 pt-0.5 ${isMultiSelectMode ? 'block' : 'hidden md:block opacity-0 group-hover:opacity-100 transition-opacity pointer-events-auto cursor-pointer'}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (!isMultiSelectMode) setIsMultiSelectMode(true);
                                    toggleSelectEvent(evt.id);
                                  }}
                                >
                                  {isSelected ? <CheckSquare className="w-5 h-5 text-blue-400 opacity-100" /> : <Square className="w-5 h-5 text-slate-500 hover:text-white" />}
                                </div>

                                <div className={`flex-1 ${isMatch ? '!overflow-visible whitespace-normal' : 'overflow-hidden pr-14 md:pr-20'} pointer-events-none`}>
                                  <div className="flex items-center gap-1.5">
                                    <span className={`font-semibold text-sm block ${isMatch ? '!overflow-visible' : 'truncate'}`}>{highlightText(evt.title, isSearchActive ? searchQuery : '')}</span>
                                    
                                    {/* 🔔 / 📅 Visual Reminder Badges */}
                                    {evt.reminder1Hr && <span className="text-[10px] bg-amber-500/30 border border-amber-500/40 text-amber-300 px-1.5 py-0.5 rounded-md font-bold shrink-0 shadow-sm" title="1-Hour Reminder Active">🔔</span>}
                                    {evt.reminder1Day && <span className="text-[10px] bg-blue-500/30 border border-blue-500/40 text-blue-300 px-1.5 py-0.5 rounded-md font-bold shrink-0 shadow-sm" title="1-Day Reminder Active">📅</span>}
                                  </div>
                                  {plainTextSummary && <p className={`text-[11px] opacity-90 mt-1 ${isMatch ? '!overflow-visible' : 'line-clamp-2 md:line-clamp-none md:whitespace-normal'}`}>{highlightText(plainTextSummary, isSearchActive ? searchQuery : '')}</p>}
                                </div>
                              </div>

                              <div className="hidden md:flex absolute right-16 opacity-0 group-hover:opacity-100 transition-opacity gap-1 bg-slate-950/80 p-1 rounded-lg backdrop-blur-sm shadow-md z-20">
                                 <button onClick={(e) => { e.stopPropagation(); setSelectedCalendarEvent(evt); }} className="p-1.5 rounded-md hover:bg-slate-800 text-slate-300 hover:text-blue-400 transition" title="Edit"><Edit className="w-3.5 h-3.5"/></button>
                                 <button onClick={(e) => { e.stopPropagation(); triggerInstantDelete(evt, 'event'); }} className="p-1.5 rounded-md hover:bg-slate-800 text-slate-300 hover:text-red-400 transition" title="Delete"><Trash2 className="w-3.5 h-3.5"/></button>
                              </div>

                              <div className="flex items-center space-x-2 shrink-0 ml-2 relative z-10 pointer-events-none">
                                {isPopping ? (
                                  <span className="font-bold text-xs flex items-center gap-1 text-white">{popType === 'complete' ? <CheckCircle2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4 animate-pulse" />}{popType === 'complete' ? 'Completed!' : 'Deleted!'}</span>
                                ) : (
                                  <span className={`text-xs px-2.5 py-1 rounded-full border flex items-center gap-1 ${offset !== 0 ? 'bg-white/20 text-white' : isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-300 text-slate-700'}`}><Clock className="w-3 h-3 text-blue-400" /> {evt.time}</span>
                                )}
                              </div>
                            </div>
                            );
                          })}
                        </div>
                      </div>
                    )
                  })
                )}
              </div>

              {/* Right Column on Desktop: Mini Calendar & AI Form */}
              <div className="hidden md:block lg:col-span-1 space-y-4 relative z-10">
                <div className={`p-4 rounded-3xl border ${cardClass} space-y-3 shadow-sm`}>
                  <div className="flex justify-between items-center text-xs font-bold px-1">
                    <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))}><ChevronLeft className="w-4 h-4" /></button>
                    <span>{monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}</span>
                    <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))}><ChevronRight className="w-4 h-4" /></button>
                  </div>
                  <div className="grid grid-cols-7 gap-1 text-[11px] text-center">
                    {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => <span key={d} className="font-bold text-slate-500">{d}</span>)}
                    {Array.from({ length: firstDayIndex }).map((_, i) => <div key={`empty-${i}`} />)}
                    {Array.from({ length: daysInMonth }).map((_, i) => {
                      const dayNum = i + 1;
                      const formatted = formatSelectedDate(dayNum);
                      const isSelected = selectedDate === formatted;
                      return (
                        <button key={dayNum} onClick={() => setSelectedDate(formatted)} className={`h-8 rounded-lg font-medium transition flex items-center justify-center ${isSelected ? 'bg-blue-600 text-white shadow' : 'hover:bg-slate-800'}`}>
                          {dayNum}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Manual Add Form */}
                <div className={`p-4 rounded-3xl border ${cardClass} space-y-3 shadow-sm`}>
                  <p className="text-xs font-bold text-blue-400 flex items-center gap-1.5"><Plus className="w-3.5 h-3.5" /> {t.manualAdd}</p>
                  <div className="space-y-2">
                    <input type="text" placeholder="Event Title" value={manualEvent.title} onChange={(e) => setManualEvent({...manualEvent, title: e.target.value})} className={`w-full p-2.5 rounded-xl border text-xs ${inputClass} focus:outline-none`} />
                    <div className="flex gap-2">
                      <input type="text" value={selectedDate} readOnly className={`w-1/2 p-2.5 rounded-xl border text-xs ${inputClass} opacity-60 cursor-not-allowed`} />
                      <input type="time" value={manualEvent.time} onChange={(e) => setManualEvent({...manualEvent, time: e.target.value})} className={`w-1/2 p-2.5 rounded-xl border text-xs ${inputClass} focus:outline-none`} />
                    </div>
                    <input type="text" placeholder="Summary (Optional)" value={manualEvent.summary} onChange={(e) => setManualEvent({...manualEvent, summary: e.target.value})} className={`w-full p-2.5 rounded-xl border text-xs ${inputClass} focus:outline-none`} />
                    
                    {/* MANUAL ADD DUAL REMINDER OPTIONS */}
                    <div className="space-y-1.5 pt-1">
                      <label className="flex items-center gap-2 text-[11px] font-semibold text-slate-300 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={manualEvent.reminder1Hr || false} 
                          onChange={(e) => setManualEvent({...manualEvent, reminder1Hr: e.target.checked})} 
                          className="dark-checkbox" 
                        />
                        <span>🔔 1-Hour Email Reminder</span>
                      </label>
                      <label className="flex items-center gap-2 text-[11px] font-semibold text-slate-300 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={manualEvent.reminder1Day || false} 
                          onChange={(e) => setManualEvent({...manualEvent, reminder1Day: e.target.checked})} 
                          className="dark-checkbox" 
                        />
                        <span>📅 1-Day Email Reminder</span>
                      </label>
                    </div>

                    {/* MANUAL ADD IMAGE UPLOAD */}
                    <div className="space-y-1 pt-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Event Image</label>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={(e) => handleEventImageUpload(e.target.files[0], false)} 
                        className="w-full text-[10px] text-slate-400 file:py-1 file:px-2 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-slate-800 file:text-white hover:file:bg-slate-700" 
                      />
                    </div>

                    <div className="flex items-center gap-2 pb-1 group cursor-pointer">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Tag:</span>
                      {['#3b82f6', '#10b981', '#f59e0b', '#ef4444'].map(color => (
                        <button key={color} onMouseEnter={() => setManualEvent({...manualEvent, color: color})} onClick={() => setManualEvent({...manualEvent, color: color})} style={{ backgroundColor: color }} className={`w-5 h-5 rounded-full border-2 transition-all ${manualEvent.color === color ? 'border-white scale-125 shadow-lg z-10 relative' : 'border-transparent opacity-60 group-hover:opacity-100 hover:scale-110'}`} />
                      ))}
                      <button onMouseEnter={() => setManualEvent({...manualEvent, color: null})} onClick={() => setManualEvent({...manualEvent, color: null})} className={`w-5 h-5 rounded-full border-2 transition-all flex items-center justify-center bg-slate-800 ${!manualEvent.color ? 'border-white shadow-lg scale-110' : 'border-slate-700 opacity-60 group-hover:opacity-100'}`}><X className="w-3 h-3 text-white"/></button>
                    </div>
                    <button onClick={handleManualAddEvent} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded-xl text-xs transition">Add to Calendar</button>
                  </div>
                </div>

                <div className={`p-4 rounded-3xl border ${cardClass} space-y-2 shadow-sm`}>
                  <p className="text-xs font-bold text-purple-400 flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5" /> {t.aiHelper}</p>
                  <form onSubmit={(e) => { e.preventDefault(); handleAiPromptSubmission(modalAiPrompt); }} className="space-y-2">
                    <input type="text" value={modalAiPrompt} onChange={(e) => setModalAiPrompt(e.target.value)} placeholder='e.g. "Meeting tomorrow at 3pm"' className={`w-full p-2.5 rounded-xl border text-xs ${inputClass} focus:outline-none`} />
                    <button type="submit" disabled={loading || !modalAiPrompt.trim()} className="w-full bg-purple-600 hover:bg-purple-500 text-white py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2">
                       {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null} 
                       {loading ? 'AI Processing...' : 'Add via AI'}
                    </button>
                  </form>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* [UI VIEW] NOTES & DOCUMENTATION TAB */}
        {activeTab === 'notes' && (
          <div className={`space-y-3 relative ${activeTab === 'notes' && isSearchActive ? 'z-[60]' : 'z-30'}`}>
            <div className="flex justify-between items-center">
              <h2 className="text-sm font-semibold text-slate-400 flex items-center gap-2"><FileText className="w-4 h-4 text-blue-400" /> Nullable Notes</h2>
              <button onClick={handleCreateNewNoteCard} className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 transition"><Plus className="w-3.5 h-3.5" /> New Card</button>
            </div>

            {notes.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
                {notes.map((n, index) => {
                  const isMatch = isSearchActive && n.title?.toLowerCase().includes(searchQuery.toLowerCase());
                  return (
                    <button 
                      key={n.id} 
                      ref={isMatch && index === 0 ? spotlightMatchRef : null}
                      onClick={() => { switchNote(n); handleTabSwitch('notes'); setIsNotesDrawerOpen(false); }} 
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap transition flex items-center gap-2 ${activeNote?.id === n.id ? 'bg-blue-600 text-white border-blue-500 shadow-md' : cardClass} ${isMatch ? 'spotlight-match-card !overflow-visible z-[60] shadow-[0_0_35px_10px_rgba(255,255,255,0.15)] ring-1 ring-white/50 scale-[1.05] bg-slate-800' : 'truncate overflow-hidden whitespace-nowrap z-10'}`}
                    >
                      {n.coverType === 'color' && <div className="w-3 h-3 rounded-full border border-white/20 shrink-0" style={{ backgroundColor: n.coverValue }}></div>}
                      {n.coverType === 'image' && <img src={n.coverValue} className="w-3 h-3 rounded-full object-cover shrink-0" alt="cover" />}
                      {highlightText(n.title || 'Untitled Card', isSearchActive ? searchQuery : '')}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex flex-col md:flex-row gap-4 relative">
              {/* Note Editor Container */}
              <div className="flex-1 space-y-3">
                {/* [FIX] ENLARGED FORMATTING TOOLBAR ON PC */}
                <div onMouseDown={(e) => e.preventDefault()} className={`sticky top-[9.5rem] md:top-[5.5rem] p-2 md:p-3 md:px-4 md:gap-3 rounded-2xl border ${cardClass} flex flex-wrap gap-1 items-center text-xs overflow-x-auto hide-scrollbar shadow-md transition-all ${isActiveNoteMatch ? 'z-[75] ring-1 ring-white/50 scale-[1.02] bg-slate-800' : 'z-40'}`}>
                  <button onClick={() => executeRichFormat('bold')} className="p-1.5 md:p-2.5 rounded-lg hover:bg-slate-800 transition" title="Bold"><Bold className="w-3.5 h-3.5 md:w-5 md:h-5" /></button>
                  <button onClick={() => executeRichFormat('italic')} className="p-1.5 md:p-2.5 rounded-lg hover:bg-slate-800 transition" title="Italic"><Italic className="w-3.5 h-3.5 md:w-5 md:h-5" /></button>
                  <button onClick={() => executeRichFormat('underline')} className="p-1.5 md:p-2.5 rounded-lg hover:bg-slate-800 transition" title="Underline"><Underline className="w-3.5 h-3.5 md:w-5 md:h-5" /></button>
                  
                  <div className="flex items-center gap-2 md:gap-3 mx-2 px-3 py-1 border-l border-r border-slate-700">
                    <Highlighter className="w-3.5 h-3.5 md:w-5 md:h-5 text-slate-500" />
                    <button onClick={() => executeRichFormat('hiliteColor', '#ec4899')} className="w-4 h-4 md:w-6 md:h-6 rounded-full bg-pink-500 hover:ring-2 ring-white transition-all shadow-sm" title="Neon Pink"></button>
                    <button onClick={() => executeRichFormat('hiliteColor', '#06b6d4')} className="w-4 h-4 md:w-6 md:h-6 rounded-full bg-cyan-500 hover:ring-2 ring-white transition-all shadow-sm" title="Cyber Cyan"></button>
                    <button onClick={() => executeRichFormat('hiliteColor', '#84cc16')} className="w-4 h-4 md:w-6 md:h-6 rounded-full bg-lime-500 hover:ring-2 ring-white transition-all shadow-sm" title="Toxic Lime"></button>
                    <button onClick={() => executeRichFormat('hiliteColor', '#a855f7')} className="w-4 h-4 md:w-6 md:h-6 rounded-full bg-purple-500 hover:ring-2 ring-white transition-all shadow-sm" title="Electric Purple"></button>
                    <button onClick={() => executeRichFormat('hiliteColor', '#f97316')} className="w-4 h-4 md:w-6 md:h-6 rounded-full bg-orange-500 hover:ring-2 ring-white transition-all shadow-sm" title="Blaze Orange"></button>
                  </div>

                  <button onClick={() => executeRichFormat('formatBlock', '<h1>')} className="p-1.5 md:p-2.5 rounded-lg hover:bg-slate-800 transition" title="Heading 1"><Heading1 className="w-3.5 h-3.5 md:w-5 md:h-5" /></button>
                  <button onClick={() => executeRichFormat('formatBlock', '<h2>')} className="p-1.5 md:p-2.5 rounded-lg hover:bg-slate-800 transition" title="Heading 2"><Heading2 className="w-3.5 h-3.5 md:w-5 md:h-5" /></button>
                  <button onClick={() => executeRichFormat('insertUnorderedList')} className="p-1.5 md:p-2.5 rounded-lg hover:bg-slate-800 transition" title="Bullet List"><List className="w-3.5 h-3.5 md:w-5 md:h-5" /></button>
                  <button onClick={() => insertCustomHtml('<ul><li><input type="checkbox" class="dark-checkbox" /> Task item</li></ul>')} className="p-1.5 md:p-2.5 rounded-lg hover:bg-slate-800 transition" title="Checkbox"><CheckSquare className="w-3.5 h-3.5 md:w-5 md:h-5" /></button>
                  
                  {/* GOOGLE DOCS STYLE GRID TABLE INSERTER */}
                  <div className="relative group">
                    <button onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); setIsGridMenuOpen(!isGridMenuOpen); }} className="p-1.5 md:p-2.5 rounded-lg hover:bg-slate-800 transition" title="Insert Grid Table"><Grid3x3 className="w-3.5 h-3.5 md:w-5 md:h-5" /></button>
                    {isGridMenuOpen && (
                      <>
                        <div className="fixed inset-0 z-[9998]" onMouseDown={() => setIsGridMenuOpen(false)}></div>
                        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-900 border border-slate-700 p-4 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.8)] z-[9999] w-auto max-w-[90vw]">
                          <div className="text-xs font-bold text-slate-400 mb-3 uppercase text-center flex justify-between items-center">
                            <span>Insert Table</span>
                            <button onMouseDown={() => setIsGridMenuOpen(false)}><X className="w-4 h-4 text-slate-500 hover:text-white"/></button>
                          </div>
                          <div className="grid grid-cols-12 gap-1 p-2 bg-slate-950 rounded-xl border border-slate-800" onMouseLeave={() => setHoveredGrid({r:0,c:0})} onTouchMove={handleGridTouchMove} onTouchEnd={() => { if(hoveredGrid.r > 0 && hoveredGrid.c > 0) handleInsertGrid(hoveredGrid.r, hoveredGrid.c); }}>
                            {Array.from({ length: 12 }).map((_, r) => 
                              Array.from({ length: 12 }).map((_, c) => {
                                const row = r + 1;
                                const col = c + 1;
                                const isHighlighted = row <= hoveredGrid.r && col <= hoveredGrid.c;
                                return (
                                  <div 
                                    key={`${row}-${col}`} 
                                    data-r={row} data-c={col}
                                    onMouseEnter={() => setHoveredGrid({ r: row, c: col })} 
                                    onMouseDown={() => handleInsertGrid(row, col)} 
                                    className={`w-4 h-4 sm:w-5 sm:h-5 border border-slate-700/60 rounded-[2px] cursor-pointer transition-colors ${isHighlighted ? 'bg-blue-500 border-blue-400 shadow-sm' : 'bg-transparent hover:bg-slate-800'}`} 
                                  />
                                );
                              })
                            )}
                          </div>
                          <div className="text-center text-sm font-bold text-blue-400 mt-3">{hoveredGrid.c || 0} x {hoveredGrid.r || 0}</div>
                        </div>
                      </>
                    )}
                  </div>

                  <button onClick={() => handleInsertCodeBlock()} className="p-1.5 md:p-2.5 rounded-lg hover:bg-slate-800 transition" title="Code Block"><Code className="w-3.5 h-3.5 md:w-5 md:h-5" /></button>
                  <button onClick={() => executeRichFormat('insertHorizontalRule')} className="p-1.5 md:p-2.5 rounded-lg hover:bg-slate-800 transition" title="Divider"><Minus className="w-3.5 h-3.5 md:w-5 md:h-5" /></button>
                  <button onClick={handleInsertLink} className="p-1.5 md:p-2.5 rounded-lg hover:bg-slate-800 transition" title="Link/Embed (YouTube/Media URLs)"><LinkIcon className="w-3.5 h-3.5 md:w-5 md:h-5" /></button>
                  
                  {/* EXPLICIT IMAGE UPLOAD BUTTON ON TOOLBAR */}
                  <label className="p-1.5 md:p-2.5 rounded-lg hover:bg-slate-800 cursor-pointer text-slate-300 hover:text-white transition" title="Insert Local Image">
                    <ImageIcon className="w-3.5 h-3.5 md:w-5 md:h-5" />
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => { if (e.target.files[0]) processImageFile(e.target.files[0]); e.target.value = ''; }} />
                  </label>
                  <button onClick={handleGenerateMCQ} disabled={isGeneratingQuiz} className="p-1.5 md:p-2.5 rounded-lg hover:bg-slate-800 transition text-amber-500 hover:text-amber-400 flex items-center gap-1 font-bold" title="Generate MCQ Quiz">
                    {isGeneratingQuiz ? <RefreshCw className="w-3.5 h-3.5 md:w-5 md:h-5 animate-spin" /> : <Bot className="w-3.5 h-3.5 md:w-5 md:h-5" />}
                  </button>
                </div>

                {notes.length === 0 ? (
                  <div className="py-16 text-center space-y-3 border-2 border-dashed border-slate-800 rounded-3xl max-w-2xl mx-auto">
                    <FileText className="w-10 h-10 text-slate-600 mx-auto" />
                    <p className="text-xs text-slate-400">No notes found. Click "+ New Card" to begin.</p>
                    <button onClick={handleCreateNewNoteCard} className="bg-blue-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition hover:bg-blue-500 shadow-md">Create First Card</button>
                  </div>
                ) : activeNote && (
                  <div className={`rounded-3xl border ${cardClass} shadow-2xl relative w-full min-h-[40rem] flex flex-col transition-all ${isActiveNoteMatch ? '!overflow-visible z-[70] ring-1 ring-white/50 shadow-[0_0_35px_10px_rgba(255,255,255,0.15)] scale-[1.02] bg-slate-800' : 'overflow-hidden z-10'}`}>
                    
                    {/* NOTION STYLE COVER IMAGE/COLOR */}
                    <div 
                      className={`h-40 w-full relative group transition-all bg-slate-900 ${isActiveNoteMatch ? 'rounded-t-3xl' : ''}`}
                      style={{ 
                        backgroundColor: activeNote.coverType === 'color' ? activeNote.coverValue : 'transparent',
                        backgroundImage: activeNote.coverType === 'image' ? `url(${activeNote.coverValue})` : 'none',
                        backgroundPosition: `center ${activeNote.coverPos || 50}%`,
                        backgroundSize: 'cover'
                      }}
                      onMouseMove={(e) => {
                        if (coverDragY !== null && activeNote.coverType === 'image') {
                          const delta = coverDragY - e.clientY;
                          let newPos = (activeNote.coverPos || 50) + (delta * 0.2);
                          newPos = Math.max(0, Math.min(100, newPos));
                          handleUpdateNoteMetaBatch({ coverPos: newPos });
                          setCoverDragY(e.clientY);
                        }
                      }}
                      onMouseUp={() => setCoverDragY(null)}
                      onMouseLeave={() => setCoverDragY(null)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={handleCoverDrop}
                    >
                      <div className="absolute inset-0 bg-black/10 transition flex items-start justify-end p-4 opacity-100 md:opacity-0 md:group-hover:opacity-100">
                        <button onClick={() => setIsCoverMenuOpen(!isCoverMenuOpen)} className="bg-black/60 hover:bg-black text-white px-3 py-1.5 rounded-lg text-[10px] font-bold backdrop-blur-md transition flex items-center gap-1.5 shadow-xl">
                          <Palette className="w-3.5 h-3.5" /> Customize Cover
                        </button>
                        {activeNote.coverType === 'image' && (
                          <button onMouseDown={(e) => setCoverDragY(e.clientY)} className="bg-black/60 hover:bg-black text-white px-3 py-1.5 rounded-lg text-[10px] font-bold backdrop-blur-md transition flex items-center gap-1.5 shadow-xl ml-2 cursor-grab active:cursor-grabbing">
                            <MoveVertical className="w-3.5 h-3.5" /> Reposition
                          </button>
                        )}
                      </div>
                      
                      {isCoverMenuOpen && (
                        <div className="absolute top-12 right-4 bg-slate-900 border border-slate-700 shadow-2xl p-4 rounded-xl w-64 z-[999]">
                          <div className="flex justify-between items-center mb-3 border-b border-slate-800 pb-2">
                            <span className="text-xs font-bold text-white">Cover Appearance</span>
                            <button onClick={() => setIsCoverMenuOpen(false)}><X className="w-3.5 h-3.5 text-slate-400" /></button>
                          </div>
                          <div className="space-y-3">
                            <div>
                              <p className="text-[10px] text-slate-400 font-bold mb-1.5 uppercase">Colors</p>
                              <div className="flex flex-wrap gap-1.5">
                                {NOTE_COLORS.map(c => (
                                  <button key={c} onClick={() => handleUpdateNoteMetaBatch({ coverType: 'color', coverValue: c })} className="w-6 h-6 rounded-full border border-white/20 hover:scale-110 transition shadow-sm" style={{ backgroundColor: c }} />
                                ))}
                              </div>
                            </div>
                            <div>
                              <p className="text-[10px] text-slate-400 font-bold mb-1.5 uppercase flex items-center justify-between gap-1">
                                <span className="flex items-center gap-1"><ImageIcon className="w-3 h-3" /> Image Link</span>
                                <label className="bg-slate-800 hover:bg-slate-700 text-white px-2 py-1 rounded cursor-pointer transition">
                                   Upload File
                                   <input type="file" accept="image/*" className="hidden" onChange={(e) => { if(e.target.files[0]) handleCoverFileSelect(e.target.files[0]); }} />
                                </label>
                              </p>
                              <input type="text" placeholder="[https://example.com/img.jpg](https://example.com/img.jpg)" className="w-full bg-slate-950 border border-slate-800 text-xs text-white p-2 rounded-lg mt-1.5" 
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    handleUpdateNoteMetaBatch({ coverType: 'image', coverValue: e.target.value });
                                  }
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 p-6 md:p-10 relative flex flex-col">
                      {loading && (
                        <div className="absolute inset-0 z-20 backdrop-blur-sm bg-slate-950/70 flex flex-col items-center justify-center space-y-3 p-4 rounded-b-3xl">
                          <div className="relative flex items-center justify-center"><div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div><Sparkles className="w-5 h-5 text-purple-400 absolute animate-pulse" /></div>
                          <p className="text-xs font-bold text-purple-300">AI Formatting Note Content...</p>
                        </div>
                      )}

                      <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-4">
                        {isSearchActive ? (
                          <div className={`w-full bg-transparent text-3xl font-extrabold pb-2 ${isActiveNoteMatch ? 'text-white' : ''}`}>
                             {highlightText(activeNote.title, searchQuery)}
                          </div>
                        ) : (
                          <input type="text" value={activeNote.title} onChange={(e) => handleUpdateNoteTitle(e.target.value)} className="w-full bg-transparent text-3xl font-extrabold focus:outline-none" />
                        )}
                        <button onClick={() => triggerInstantDelete(activeNote, 'note')} className="p-2 text-slate-500 hover:bg-red-500/10 hover:text-red-400 rounded-xl transition" title="Delete Note"><Trash2 className="w-5 h-5" /></button>
                      </div>
                      
                      {isSearchActive ? (
                        <div 
                          className="nullable-editor flex-1 leading-relaxed w-full min-h-[30rem] text-base"
                          dangerouslySetInnerHTML={{ __html: highlightHTMLString(activeNote.htmlContent, searchQuery) }}
                        />
                      ) : (
                        <div 
                          key={`editor-${activeNote.id}`}
                          ref={noteEditableRef} 
                          contentEditable 
                          suppressContentEditableWarning 
                          onFocus={handleNoteContentFocus} 
                          onInput={handleNoteHtmlInput} 
                          onBlur={() => saveNoteImmediately()}
                          onPaste={handleNotePaste}
                          onDrop={handleEditorDrop}
                          onDragOver={(e) => e.preventDefault()}
                          onMouseUp={() => setTimeout(handleNoteHtmlInput, 50)} 
                          onKeyUp={(e) => {
                             if (e.key === 'Backspace' || e.key === 'Delete') {
                                handleNoteHtmlInput();
                             }
                          }}
                          onCut={() => setTimeout(handleNoteHtmlInput, 50)}
                          onClick={(e) => {
                            if (e.target.tagName === 'INPUT' && e.target.type === 'checkbox') {
                              if (e.target.checked) e.target.setAttribute('checked', 'checked');
                              else e.target.removeAttribute('checked');
                              handleNoteHtmlInput();
                            }
                          }}
                          className="nullable-editor focus:outline-none flex-1 leading-relaxed w-full min-h-[30rem] text-base"
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              {/* PC Timer / Sidebar space (Renders on Desktop right side if enabled, otherwise bottom for mobile) */}
              {userSettings.showTimer && (
                <div className="hidden md:block w-72 shrink-0 space-y-4 relative z-40">
                  <div className={`p-5 rounded-3xl border ${cardClass} space-y-4 shadow-lg sticky top-[5.5rem] text-center ${isScreenShaking ? 'animate-shake' : ''} ${timerRunning ? 'bg-emerald-950/10 border-emerald-500/30 ring-1 ring-emerald-500/20' : ''} transition-all duration-300`}>
                    <p className="text-xs font-bold text-emerald-400 flex items-center justify-center gap-1.5"><Clock className={`w-4 h-4 ${timerRunning ? 'animate-pulse' : ''}`} /> {t.timerTitle}</p>
                    <input type="text" value={timerTitle} onChange={(e) => setTimerTitle(e.target.value)} className={`w-full text-center p-2 rounded-xl border text-xs font-semibold ${inputClass} ${timerRunning ? 'bg-transparent text-emerald-100' : ''}`} />
                    <div className="flex justify-center items-center gap-2 font-mono">
                      <div className="flex flex-col items-center"><span className="text-[10px] text-slate-500 uppercase">Mins</span><input type="number" min="0" max="120" value={timerMinutes} onChange={(e) => updateTimerValues(e.target.value, timerSecondsInput)} className={`w-14 text-center p-1 rounded-lg border text-base font-bold ${inputClass} ${timerRunning ? 'bg-emerald-950 text-emerald-400' : ''}`} /></div>
                      <span className={`text-xl font-bold pb-4 ${timerRunning ? 'animate-pulse text-emerald-400' : ''}`}>:</span>
                      <div className="flex flex-col items-center"><span className="text-[10px] text-slate-500 uppercase">Secs</span><input type="number" min="0" max="59" value={timerSecondsInput} onChange={(e) => updateTimerValues(timerMinutes, e.target.value)} className={`w-14 text-center p-1 rounded-lg border text-base font-bold ${inputClass} ${timerRunning ? 'bg-emerald-950 text-emerald-400' : ''}`} /></div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => setTimerRunning(!timerRunning)} className={`flex-1 py-2 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 transition ${timerRunning ? 'bg-amber-600 hover:bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.4)]' : 'bg-emerald-600 hover:bg-emerald-500 shadow-md'}`}>
                        {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />} {timerRunning ? 'Pause' : 'Start'}
                      </button>
                      <button onClick={() => { setTimerRunning(false); updateTimerValues(25, 0); }} className="p-2 bg-slate-800 text-slate-300 rounded-xl hover:bg-slate-700 transition"><RefreshCw className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* FLOATING ACTION BUTTONS */}
      {activeTab === 'notes' && (
        <div 
          className="fixed z-[100] flex flex-col gap-3"
          style={{ left: notesAiPos.left, top: notesAiPos.top }}
        >
          <div 
            className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center shadow-lg shadow-purple-500/40 cursor-grab active:cursor-grabbing text-white transition hover:scale-105"
            onMouseDown={createSnapToEdgeDrag(notesAiPos, setNotesAiPos)}
            onTouchStart={createSnapToEdgeDrag(notesAiPos, setNotesAiPos)}
            onClick={() => setIsNotesAiOpen(!isNotesAiOpen)}
          >
            <Bot className="w-6 h-6" />
          </div>
          {isNotesAiOpen && (
            <div 
              className="absolute bg-slate-900 border border-slate-700 p-4 rounded-3xl shadow-2xl"
              style={{
                width: '18rem',
                // Dynamically anchor top or bottom based on vertical position
                ...(notesAiPos.top > (typeof window !== 'undefined' ? window.innerHeight / 2 : 400) 
                    ? { bottom: '4rem' } 
                    : { top: '3.5rem' }),
                // Dynamically anchor left or right based on horizontal position
                ...(notesAiPos.left > (typeof window !== 'undefined' ? window.innerWidth / 2 : 200) 
                    ? { right: '0' } 
                    : { left: '0' })
              }}
            >
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold text-purple-400">AI Assistant</span>
                <button onClick={() => setIsNotesAiOpen(false)}><X className="w-4 h-4 text-slate-400 hover:text-white transition" /></button>
              </div>
              <form onSubmit={handleSendNotesAiPrompt} className="flex gap-2">
                <input type="text" value={notesAiChatInput} onChange={(e) => setNotesAiChatInput(e.target.value)} placeholder="What should I write?" className="flex-1 bg-slate-950 border border-slate-800 text-xs text-white p-2.5 rounded-xl focus:outline-none" />
                <button type="submit" disabled={loading} className="bg-purple-600 hover:bg-purple-500 transition text-white p-2.5 rounded-xl flex items-center justify-center">
                  {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
              </form>
              <div className="mt-3 pt-3 border-t border-slate-800">
                <button 
                  onClick={handleGenerateMCQ} 
                  disabled={isGeneratingQuiz} 
                  className="w-full bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                >
                  {isGeneratingQuiz ? <RefreshCw className="w-4 h-4 animate-spin" /> : '🎯'} 
                  {isGeneratingQuiz ? 'Analyzing Notes...' : 'Make Quiz from Note!'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'calendar' && (
        <div 
          className="fixed z-[100] flex flex-col gap-3"
          style={{ left: cameraPos.left, top: cameraPos.top }}
        >
          <div 
            className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/40 cursor-grab active:cursor-grabbing text-white transition hover:scale-105"
            onMouseDown={createSnapToEdgeDrag(cameraPos, setCameraPos)}
            onTouchStart={createSnapToEdgeDrag(cameraPos, setCameraPos)}
            onClick={() => { if (!isDragging.current) handleLensClick(); }}
          >
            <Camera className="w-6 h-6" />
          </div>
        </div>
      )}

      {/* MOBILE TIMER WIDGET */}
      {userSettings.showTimer && activeTab === 'notes' && (
        <div className={`md:hidden p-4 mx-4 mb-20 rounded-3xl border ${cardClass} space-y-3 shadow-lg text-center ${isScreenShaking ? 'animate-shake' : ''} ${timerRunning ? 'bg-emerald-950/10 border-emerald-500/30' : ''} transition-all duration-300`}>
          <p className="text-xs font-bold text-emerald-400 flex items-center justify-center gap-1.5"><Clock className={`w-4 h-4 ${timerRunning ? 'animate-pulse' : ''}`} /> {t.timerTitle}</p>
          <input type="text" value={timerTitle} onChange={(e) => setTimerTitle(e.target.value)} className={`w-full text-center p-2 rounded-xl border text-xs font-semibold ${inputClass} ${timerRunning ? 'bg-transparent text-emerald-100' : ''}`} />
          <div className="flex justify-center items-center gap-2 font-mono">
            <div className="flex flex-col items-center"><span className="text-[10px] text-slate-500 uppercase">Mins</span><input type="number" min="0" max="120" value={timerMinutes} onChange={(e) => updateTimerValues(e.target.value, timerSecondsInput)} className={`w-14 text-center p-1 rounded-lg border text-base font-bold ${inputClass} ${timerRunning ? 'bg-emerald-950 text-emerald-400' : ''}`} /></div>
            <span className={`text-xl font-bold pb-4 ${timerRunning ? 'animate-pulse text-emerald-400' : ''}`}>:</span>
            <div className="flex flex-col items-center"><span className="text-[10px] text-slate-500 uppercase">Secs</span><input type="number" min="0" max="59" value={timerSecondsInput} onChange={(e) => updateTimerValues(timerMinutes, e.target.value)} className={`w-14 text-center p-1 rounded-lg border text-base font-bold ${inputClass} ${timerRunning ? 'bg-emerald-950 text-emerald-400' : ''}`} /></div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setTimerRunning(!timerRunning)} className={`flex-1 py-2 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 transition ${timerRunning ? 'bg-amber-600 shadow-[0_0_15px_rgba(245,158,11,0.4)]' : 'bg-emerald-600 shadow-md'}`}>
              {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />} {timerRunning ? 'Pause' : 'Start'}
            </button>
            <button onClick={() => { setTimerRunning(false); updateTimerValues(25, 0); }} className="p-2 bg-slate-800 text-slate-300 rounded-xl"><RefreshCw className="w-4 h-4" /></button>
          </div>
        </div>
      )}

      {/* MOBILE BOTTOM SHEET FOR EVENT ADDING */}
      {isMobileAddMenuOpen && (
        <div className="fixed inset-0 z-[150] flex items-end justify-center bg-slate-950/80 backdrop-blur-sm md:hidden" onClick={() => setIsMobileAddMenuOpen(false)}>
          <div className={`w-full max-w-md rounded-t-3xl border ${cardClass} shadow-2xl flex flex-col p-5 space-y-4 relative`} onClick={e => e.stopPropagation()}>
             <div className="flex justify-between items-center border-b border-slate-800 pb-3">
               <h2 className="text-sm font-bold text-white flex items-center gap-2"><CalendarIcon className="w-4 h-4 text-blue-400"/> Quick Add Event</h2>
               <button onClick={() => setIsMobileAddMenuOpen(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5"/></button>
             </div>

             {/* Mini Calendar Select */}
             <div className="space-y-2">
               <p className="text-[10px] text-slate-400 font-bold uppercase">1. Select Date</p>
               <div className="flex justify-between items-center text-xs font-bold px-1 bg-slate-900 p-2 rounded-xl border border-slate-800">
                  <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))}><ChevronLeft className="w-4 h-4 text-white" /></button>
                  <span className="text-white">{monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}</span>
                  <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))}><ChevronRight className="w-4 h-4 text-white" /></button>
               </div>
               <div className="grid grid-cols-7 gap-1 text-[11px] text-center bg-slate-900 p-2 rounded-xl border border-slate-800">
                  {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => <span key={d} className="font-bold text-slate-500">{d}</span>)}
                  {Array.from({ length: firstDayIndex }).map((_, i) => <div key={`empty-${i}`} />)}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const dayNum = i + 1;
                    const formatted = formatSelectedDate(dayNum);
                    const isSelected = selectedDate === formatted;
                    return (
                      <button key={dayNum} onClick={() => { setSelectedDate(formatted); setIsMobileAddMenuOpen(false); setIsCreateOpen(true); }} className={`h-8 rounded-lg font-medium transition flex items-center justify-center ${isSelected ? 'bg-blue-600 text-white shadow' : 'hover:bg-slate-800 text-white'}`}>
                        {dayNum}
                      </button>
                    );
                  })}
               </div>
             </div>

             {/* AI Prompt Box */}
             <div className="space-y-2 pt-2 border-t border-slate-800">
               <p className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-purple-400"/> 2. Or Ask AI</p>
               <form onSubmit={(e) => { e.preventDefault(); handleAiPromptSubmission(emptyStatePrompt); setIsMobileAddMenuOpen(false); }} className={`p-2 rounded-2xl border ${inputClass} flex items-center gap-2 shadow-lg w-full`}>
                  <input type="text" value={emptyStatePrompt} onChange={(e) => setEmptyStatePrompt(e.target.value)} placeholder='e.g., "Dental appt tomorrow 2pm"' className="flex-1 bg-transparent text-xs focus:outline-none placeholder-slate-500 text-white" />
                  <button type="submit" disabled={loading || !emptyStatePrompt.trim()} className="bg-purple-600 text-white p-2 rounded-xl flex items-center justify-center">
                    {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  </button>
               </form>
             </div>
          </div>
        </div>
      )}

      {/* HIDDEN CANVAS FOR CAPTURING CAMERA FRAMES */}
      <canvas ref={canvasRef} className="hidden" />

      {/* CAMERA SCANNER MODAL */}
      {isLensOpen && (
        <div className="fixed inset-0 z-[200] bg-slate-950/95 backdrop-blur-md flex flex-col justify-between p-4">
          <div className="flex justify-between items-center text-white p-2">
            <span className="text-sm font-bold flex items-center gap-2">
              <Camera className="w-5 h-5 text-blue-400" /> llava-phi3 Schedule Scanner
            </span>
            <button onClick={closeLensModal} className="p-2 bg-slate-800 rounded-full text-slate-300 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 relative flex items-center justify-center overflow-hidden rounded-3xl border border-slate-800 bg-black my-4">
            {cameraError ? (
              <div className="p-6 text-center space-y-3">
                <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto animate-bounce" />
                <p className="text-xs text-slate-300">{cameraError}</p>
              </div>
            ) : (
              <>
                <video ref={videoRef} playsInline autoPlay className="w-full h-full object-cover" />
                <div className="absolute inset-8 border-2 border-dashed border-blue-500/60 rounded-2xl pointer-events-none flex items-center justify-center">
                  <span className="text-[10px] bg-slate-900/80 text-blue-300 px-3 py-1 rounded-full font-semibold">Position timetable or document inside frame</span>
                </div>
              </>
            )}

            {isScanning && (
              <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center space-y-3">
                <RefreshCw className="w-8 h-8 text-blue-400 animate-spin" />
                <p className="text-xs font-bold text-blue-300">llava-phi3 AI Analyzing Image...</p>
              </div>
            )}
          </div>

          {!showInspection && (
            <div className="relative flex items-center justify-center p-6 h-32 mb-4">
              {/* Google Lens Style Gallery Button (Left Side) */}
              <label className="absolute left-8 w-12 h-12 bg-slate-800/80 backdrop-blur-md hover:bg-slate-700 border-2 border-slate-600 rounded-full flex items-center justify-center cursor-pointer transition shadow-lg hover:scale-105 active:scale-95">
                <ImageIcon className="w-5 h-5 text-white" />
                <input type="file" accept="image/*" className="hidden" onChange={handleGalleryUpload} />
              </label>
              
              {/* Main Circular Shutter Button (Center) */}
              <button 
                onClick={handleSnapPicture} 
                disabled={isScanning || !!cameraError} 
                className="w-20 h-20 rounded-full bg-transparent border-[3px] border-white flex items-center justify-center shadow-[0_0_20px_rgba(0,0,0,0.5)] active:scale-95 transition disabled:opacity-50 disabled:border-slate-500"
              >
                <div className="w-[66px] h-[66px] rounded-full bg-white transition hover:bg-slate-200" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* INSPECTION MODAL (Shows Extracted Events from Qwen) */}
      {showInspection && (
        <div className="fixed inset-0 z-[210] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl max-w-md w-full space-y-4 shadow-2xl flex flex-col max-h-[85vh]">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-blue-400 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Scanned Events Detected ({parsedScheduleItems.length})
              </h3>
              <button onClick={closeLensModal}><X className="w-4 h-4 text-slate-400 hover:text-white" /></button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 p-1">
              {parsedScheduleItems.map((item, idx) => (
                <div key={idx} className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                  <p className="font-bold text-xs text-white">{item.title}</p>
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>📅 {item.date}</span>
                    <span>⏰ {item.time}</span>
                  </div>
                  {item.summary && <p className="text-[10px] text-slate-500">{item.summary}</p>}
                </div>
              ))}
            </div>

            <div className="flex gap-3 pt-2 border-t border-slate-800">
              <button onClick={() => { setShowInspection(false); if (videoRef.current) videoRef.current.play().catch(() => {}); }} className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition">
                Retake
              </button>
              <button onClick={handleConfirmKeepScanned} className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs transition shadow-lg">
                Import to Calendar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav className={`md:hidden fixed bottom-0 left-0 right-0 border-t p-3 z-[80] ${cardClass}`}>
        <div className="max-w-md mx-auto flex justify-around items-center">
          <button type="button" onClick={() => handleTabSwitch('booking')} className={`w-12 h-12 rounded-full flex items-center justify-center transition ${activeTab === 'booking' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : isDark ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}><Bookmark className="w-5 h-5" /></button>
          <button type="button" onClick={() => { if (activeTab !== 'calendar') handleTabSwitch('calendar'); else setIsMobileAddMenuOpen(true); }} className={`w-16 h-16 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xl shadow-blue-500/40 -translate-y-3 border-4 transition active:scale-90 ${isDark ? 'border-slate-950' : 'border-white'}`}>
            {activeTab === 'calendar' ? <Plus className="w-8 h-8" /> : <CalendarIcon className="w-6 h-6" />}
          </button>
          <button type="button" onClick={() => handleTabSwitch('notes')} className={`w-12 h-12 rounded-full flex items-center justify-center transition ${activeTab === 'notes' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : isDark ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}><FileText className="w-5 h-5" /></button>
        </div>
      </nav>

      {/* 5-SECOND DELETION UNDO TOAST NOTIFICATION */}
      {pendingDeletions.length > 0 && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[300] bg-slate-900 border border-slate-700 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-4 animate-bounce">
          <span className="text-xs font-semibold text-slate-200">
            Deleted "{pendingDeletions[pendingDeletions.length - 1].item.title}"
          </span>
          <button 
            onClick={() => handleRestoreUndo(pendingDeletions[pendingDeletions.length - 1].item.id)}
            className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-3 py-1.5 rounded-xl transition shadow"
          >
            Undo
          </button>
        </div>
      )}

      {/* MCQ QUIZ MODAL */}
      {isQuizModalOpen && currentQuiz.length > 0 && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
          <div className={`w-full max-w-md rounded-3xl border ${cardClass} shadow-2xl p-6 relative flex flex-col`}>
            
            <div className="flex justify-between items-center mb-4 border-b border-slate-800 pb-3">
              <span className="text-xs font-bold text-blue-400">
                Question {currentQIndex + 1} of {currentQuiz.length}
              </span>
              <button onClick={() => setIsQuizModalOpen(false)}><X className="w-5 h-5 text-slate-400 hover:text-white" /></button>
            </div>

            <h3 className="text-lg font-bold text-white mb-6">
              {currentQuiz[currentQIndex]?.question || "Loading..."}
            </h3>

            <div className="space-y-3 mb-6">
              {currentQuiz[currentQIndex]?.options?.map((opt, i) => {
                let btnClass = "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800"; // Default
                
                if (showAnswerReview) {
                  if (i === currentQuiz[currentQIndex].correctIndex) {
                    btnClass = "bg-emerald-600/20 border-emerald-500 text-emerald-400 ring-2 ring-emerald-500"; 
                  } else if (i === selectedOptionIndex) {
                    btnClass = "bg-red-600/20 border-red-500 text-red-400"; 
                  } else {
                    btnClass = "opacity-50 bg-slate-900 border-slate-800"; 
                  }
                } else if (selectedOptionIndex === i) {
                   btnClass = "bg-blue-600 border-blue-500 text-white"; 
                }

                return (
                  <button 
                    key={i}
                    disabled={showAnswerReview}
                    onClick={() => setSelectedOptionIndex(i)}
                    className={`w-full text-left p-4 rounded-xl border text-sm font-semibold transition-all ${btnClass}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {showAnswerReview && (
              <div className={`p-4 rounded-xl text-xs space-y-2 mb-6 ${selectedOptionIndex === currentQuiz[currentQIndex].correctIndex ? 'bg-emerald-950/50 border-emerald-800' : 'bg-red-950/50 border-red-800'}`}>
                <p className="font-bold text-white">
                  {selectedOptionIndex === currentQuiz[currentQIndex].correctIndex ? '✅ Correct!' : '❌ Incorrect'}
                </p>
                <p className="text-emerald-400"><strong>Why it's right:</strong> {currentQuiz[currentQIndex].explainRight}</p>
                <p className="text-red-400"><strong>Why the others are wrong:</strong> {currentQuiz[currentQIndex].explainWrong}</p>
              </div>
            )}

            {!showAnswerReview ? (
              <button 
                disabled={selectedOptionIndex === null}
                onClick={() => setShowAnswerReview(true)}
                className="w-full py-3 bg-blue-600 disabled:opacity-50 text-white font-bold rounded-xl transition"
              >
                Check Answer
              </button>
            ) : (
              <button 
                onClick={() => {
                  if (currentQIndex < currentQuiz.length - 1) {
                    setCurrentQIndex(currentQIndex + 1);
                    setSelectedOptionIndex(null);
                    setShowAnswerReview(false);
                  } else {
                    setIsQuizModalOpen(false);
                  }
                }}
                className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl transition shadow-lg shadow-purple-500/30"
              >
                {currentQIndex < currentQuiz.length - 1 ? 'Next Question' : 'Finish Quiz'}
              </button>
            )}

          </div>
        </div>
      )}

      {/* VERIFY EMAIL PROMPT MODAL */}
      {showVerifyPrompt && (
        <div 
          className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm" 
          onClick={() => {
            localStorage.setItem(`verify_prompt_${userSession.user?.id}`, 'true');
            setShowVerifyPrompt(false);
          }}
        >
          <div 
            className={`w-full max-w-sm rounded-3xl border ${cardClass} shadow-2xl p-6 relative`} 
            onClick={e => e.stopPropagation()}
          >
            <button 
              onClick={() => {
                localStorage.setItem(`verify_prompt_${userSession.user?.id}`, 'true');
                setShowVerifyPrompt(false);
              }} 
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-800 transition text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="text-center space-y-4 mt-2">
              <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto border border-blue-500/30 shadow-inner">
                <Mail className="w-8 h-8 text-blue-400" />
              </div>
              <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Verify Your Email</h2>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'} leading-relaxed px-2`}>
                We noticed your email address hasn't been verified yet. Check your inbox for the link, or request a new one below to fully secure your account!
              </p>
              
              <div className={`flex flex-col gap-3 pt-4 border-t ${isDark ? 'border-slate-800/50' : 'border-slate-200'}`}>
                <button 
                  onClick={() => {
                    handleRequestVerification();
                    localStorage.setItem(`verify_prompt_${userSession.user?.id}`, 'true');
                    setShowVerifyPrompt(false);
                  }} 
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl text-sm transition shadow-lg"
                >
                  Send Verification Email
                </button>
                <button 
                  onClick={() => {
                    localStorage.setItem(`verify_prompt_${userSession.user?.id}`, 'true');
                    setShowVerifyPrompt(false);
                    setIsProfileOpen(true);
                  }} 
                  className={`w-full py-3.5 rounded-xl font-bold text-sm transition border ${isDark ? 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800' : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'}`}
                >
                  Open Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}