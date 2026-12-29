import React, { useState, useEffect, useRef } from 'react';
import LandingPage from './LandingPage';
import AuthPage from './pages/auth/AuthPage';
import AdminDashboard from './admin/pages/AdminDashboard';
import AdminAssignments from './admin/pages/Assignments';
import AdminStudents from './admin/pages/Students';
import AdminExperts from './admin/pages/Experts';
import AdminMeetings from './admin/pages/Meetings';
import AdminMessages from './admin/pages/MessagesPage';
import AdminDatabase from './admin/database/DatabaseDashboard';
import AdminSettings from './admin/settings/SettingsPage';
import ExpertDashboard from './expert/pages/ExpertDashboard';
import ExpertAssignments from './expert/pages/ExpertAssignments';
import ExpertMeetings from './expert/pages/ExpertMeetings';
import ExpertMessages from './expert/pages/ExpertMessages';
import ExpertProfile from './expert/pages/ExpertProfile';
import ExpertAvailability from './expert/pages/ExpertAvailability';
import StudentDashboard from './student/pages/StudentDashboard';
import StudentAssignments from './student/pages/StudentAssignments';
import StudentNewAssignment from './student/pages/StudentNewAssignment';
import StudentMeetings from './student/pages/StudentMeetings';
import StudentMessages from './student/pages/StudentMessages';
import StudentProfile from './student/pages/StudentProfile';
import StudentSettings from './student/pages/StudentSettings';
import './styles/admin.css';

const API_BASE = import.meta.env.VITE_API_BASE ||
  (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:8080/api/v1'
    : '/api/v1');

const renderSidebarIcon = (id) => {
  const props = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', style: { flexShrink: 0 } };
  switch (id) {
    case 'dashboard':
      return <svg {...props}><rect x="3" y="3" width="7" height="9" /><rect x="14" y="3" width="7" height="5" /><rect x="14" y="12" width="7" height="9" /><rect x="3" y="16" width="7" height="5" /></svg>;
    case 'assignments':
      return <svg {...props}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>;
    case 'new_assignment':
      return <svg {...props}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>;
    case 'students':
      return <svg {...props}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
    case 'experts':
      return <svg {...props}><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>;
    case 'meetings':
      return <svg {...props}><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>;
    case 'payments':
      return <svg {...props}><rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>;
    case 'payouts':
      return <svg {...props}><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>;
    case 'messages':
      return <svg {...props}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>;
    case 'files':
      return <svg {...props}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>;
    case 'reports':
      return <svg {...props}><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>;
    case 'database':
      return <svg {...props}><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" /></svg>;
    case 'profile':
      return <svg {...props}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>;
    case 'availability':
    case 'settings':
      return <svg {...props}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>;
    case 'logout':
      return <svg {...props}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>;
    default:
      return null;
  }
};

// Dynamic Sidebar Menu Configurations by Role
const menusByRole = {
  STUDENT: [
    { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
    { id: 'assignments', label: 'My Assignments', icon: '📋' },
    { id: 'new_assignment', label: 'New Assignment', icon: '➕' },
    { id: 'meetings', label: 'Meetings', icon: '📅' },
    { id: 'messages', label: 'Messages', icon: '💬' },
    { id: 'payments', label: 'Payments', icon: '💳' },
    { id: 'profile', label: 'Profile', icon: '👤' },
    { id: 'settings', label: 'Settings', icon: '⚙️' }
  ],
  EXPERT: [
    { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
    { id: 'assignments', label: 'Assignments', icon: '📋' },
    { id: 'meetings', label: 'Meetings', icon: '📅' },
    { id: 'messages', label: 'Messages', icon: '💬' },
    { id: 'files', label: 'Files', icon: '📁' },
    { id: 'profile', label: 'Profile', icon: '👤' },
    { id: 'availability', label: 'Availability', icon: '⚙️' }
  ],
  ADMIN: [
    { id: 'dashboard', label: 'Dashboard', section: 'OVERVIEW' },
    { id: 'assignments', label: 'Assignments', section: 'ACADEMIC MANAGEMENT' },
    { id: 'students', label: 'Students', section: 'ACADEMIC MANAGEMENT' },
    { id: 'experts', label: 'Experts', section: 'ACADEMIC MANAGEMENT' },
    { id: 'meetings', label: 'Meetings', section: 'ACADEMIC MANAGEMENT' },
    { id: 'payments', label: 'Payments', section: 'FINANCIAL MANAGEMENT' },
    { id: 'payouts', label: 'Expert Payouts', section: 'FINANCIAL MANAGEMENT' },
    { id: 'messages', label: 'Messages', section: 'WORKSPACE & DATA' },
    { id: 'files', label: 'Files', section: 'WORKSPACE & DATA' },
    { id: 'reports', label: 'Reports', section: 'WORKSPACE & DATA' },
    { id: 'database', label: 'Database & Audit Logs', section: 'WORKSPACE & DATA' },
    { id: 'settings', label: 'Settings', section: 'ACCOUNT' }
  ]
};

export default function App() {
  // Auth state
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(sessionStorage.getItem('token') || '');
  const initialPath = typeof window !== 'undefined' ? window.location.pathname.toLowerCase() : '/';
  const [isRegistering, setIsRegistering] = useState(initialPath === '/register');
  const [showAuthModal, setShowAuthModal] = useState(initialPath === '/login' || initialPath === '/register');

  // Login/Reg form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [regRole, setRegRole] = useState('STUDENT');
  const [errorMsg, setErrorMsg] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // UI View States
  const getInitialViewFromPath = () => {
    if (typeof window === 'undefined') return 'dashboard';
    const parts = window.location.pathname.toLowerCase().split('/').filter(Boolean);
    if (parts.length >= 2 && ['student', 'expert', 'admin'].includes(parts[0])) {
      const view = parts[1].replace(/-/g, '_');
      return view === 'project_details' ? 'assignments' : view;
    }
    return 'dashboard';
  };
  const [currentView, setCurrentView] = useState(getInitialViewFromPath);

  // Sync URL with auth & view state, and handle browser Back/Forward
  useEffect(() => {
    const targetPath = !token || !user
      ? (showAuthModal ? (isRegistering ? '/register' : '/login') : '/')
      : `/${user.role.toLowerCase()}/${currentView.replace(/_/g, '-')}`;

    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
  }, [token, user, showAuthModal, isRegistering, currentView]);

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.toLowerCase();
      if (path === '/login') {
        setShowAuthModal(true);
        setIsRegistering(false);
      } else if (path === '/register') {
        setShowAuthModal(true);
        setIsRegistering(true);
      } else if (path === '/') {
        setShowAuthModal(false);
        setActiveAssignment(null);
        setCurrentView('dashboard');
      } else {
        const parts = path.split('/').filter(Boolean);
        if (parts.length >= 2 && ['student', 'expert', 'admin'].includes(parts[0])) {
          const nextView = parts[1].replace(/-/g, '_');
          if (nextView !== 'project_details') {
            setActiveAssignment(null);
          }
          setCurrentView(nextView);
        } else {
          setActiveAssignment(null);
          setCurrentView('dashboard');
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Domain states
  const [assignments, setAssignments] = useState([]);
  const [activeAssignment, setActiveAssignment] = useState(null);

  useEffect(() => {
    setShowProfileMenu(false);
    setShowNotifications(false);
    if (currentView === 'project_details' && !activeAssignment) {
      setCurrentView('assignments');
    }
  }, [currentView, activeAssignment]);

  useEffect(() => {
    setShowProfileMenu(false);
    setShowNotifications(false);
    if (currentView === 'project_details' && !activeAssignment) {
      setCurrentView('assignments');
    }
  }, [currentView, activeAssignment]);
  const [chatMessages, setChatMessages] = useState([]);
  const [typedMessage, setTypedMessage] = useState('');
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [typingUser, setTypingUser] = useState('');
  const [chatAttachment, setChatAttachment] = useState(null);
  const wsRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (!activeAssignment || !user) return;
    fetch(`${API_BASE}/chat/assignment/${activeAssignment.id}/read`, { method: 'POST', headers: headers() }).catch(() => {});

    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsHost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' ? 'localhost:8080' : window.location.host;
    const ws = new WebSocket(`${wsProtocol}//${wsHost}/ws-chat?assignmentId=${activeAssignment.id}`);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'NEW_MESSAGE') {
          fetch(`${API_BASE}/chat/assignment/${activeAssignment.id}`, { headers: headers() })
            .then(r => (r.ok ? r.json() : null))
            .then(d => { if (d) setChatMessages(d); })
            .catch(() => {});
          fetch(`${API_BASE}/chat/assignment/${activeAssignment.id}/read`, { method: 'POST', headers: headers() }).catch(() => {});
        } else if (data.type === 'READ_RECEIPT') {
          fetch(`${API_BASE}/chat/assignment/${activeAssignment.id}`, { headers: headers() })
            .then(r => (r.ok ? r.json() : null))
            .then(d => { if (d) setChatMessages(d); })
            .catch(() => {});
        } else if (data.type === 'TYPING' && data.senderId !== user.id) {
          setTypingUser(data.isTyping ? (data.senderName || 'Collaborator') : '');
          if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
          if (data.isTyping) {
            typingTimeoutRef.current = setTimeout(() => setTypingUser(''), 2500);
          }
        }
      } catch (e) {}
    };

    const pollTimer = setInterval(() => {
      fetch(`${API_BASE}/chat/assignment/${activeAssignment.id}`, { headers: headers() })
        .then(r => (r.ok ? r.json() : null))
        .then(d => { if (d) setChatMessages(d); })
        .catch(() => {});
      fetch(`${API_BASE}/chat/assignment/${activeAssignment.id}/read`, { method: 'POST', headers: headers() }).catch(() => {});
    }, 3000);

    return () => {
      clearInterval(pollTimer);
      ws.close();
      wsRef.current = null;
    };
  }, [activeAssignment?.id, user?.id]);
  const [meetings, setMeetings] = useState([]);
  const [availabilities, setAvailabilities] = useState([]);
  const [auditTrail, setAuditTrail] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [expertsList, setExpertsList] = useState([]);
  const [showCreateExpertModal, setShowCreateExpertModal] = useState(false);
  const [newExpertForm, setNewExpertForm] = useState({ name: '', email: '', password: '' });
  const [createExpertError, setCreateExpertError] = useState('');
  const [creatingExpert, setCreatingExpert] = useState(false);
  const [studentsList, setStudentsList] = useState([]);
  const [editingStudent, setEditingStudent] = useState(null);
  const [confirmStudentAction, setConfirmStudentAction] = useState(null);
  const [studentSearchQuery, setStudentSearchQuery] = useState('');
  const [paymentsList, setPaymentsList] = useState([]);
  const [payoutsList, setPayoutsList] = useState([]);
  const [revenueReport, setRevenueReport] = useState(null);
  const [paymentSearchQuery, setPaymentSearchQuery] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('ALL');
  const [paymentDateFilter, setPaymentDateFilter] = useState('ALL');
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [payoutSearchQuery, setPayoutSearchQuery] = useState('');
  const [payoutStatusFilter, setPayoutStatusFilter] = useState('ALL');
  const [selectedPayout, setSelectedPayout] = useState(null);

  // Meetings management states
  const [meetingsList, setMeetingsList] = useState([]);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [meetingSearchQuery, setMeetingSearchQuery] = useState('');
  const [meetingTypeFilter, setMeetingTypeFilter] = useState('ALL');
  const [meetingStatusFilter, setMeetingStatusFilter] = useState('ALL');
  const [meetingTimeframe, setMeetingTimeframe] = useState('ALL');
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [meetingNotesForm, setMeetingNotesForm] = useState({
    discussionSummary: '',
    studentRequirements: '',
    recommendations: '',
    followUpActions: '',
    nextMeetingDate: '',
    status: '',
    expertNotes: ''
  });
  const [newMeetingForm, setNewMeetingForm] = useState({
    title: '',
    studentId: '',
    expertId: '',
    assignmentId: '',
    type: 'REQUIREMENT_DISCUSSION',
    scheduledAt: '',
    durationMinutes: 45,
    platform: 'Zoom',
    purpose: ''
  });

  // Custom slots variables
  const [selectedExpertId, setSelectedExpertId] = useState('');
  const [selectedMeetingTime, setSelectedMeetingTime] = useState('');
  const [expertNotes, setExpertNotes] = useState('');

  // Payment Success Popup states
  const [paymentSuccessModal, setPaymentSuccessModal] = useState(null);
  const [paymentToast, setPaymentToast] = useState(null);

  // Enterprise Header & Omnibar states
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [notifFilter, setNotifFilter] = useState('ALL');

  // New assignment Form states
  const [newTitle, setNewTitle] = useState('');
  const [newUniversityName, setNewUniversityName] = useState('');
  const [newSubject, setNewSubject] = useState('Computer Science');
  const [newDesc, setNewDesc] = useState('');
  const [newInst, setNewInst] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [newWordCount, setNewWordCount] = useState(1500);

  // S3 upload variables
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [uploadFileType, setUploadFileType] = useState('ORIGINAL_ASSIGNMENT');

  // Database Management states
  const [dbOverview, setDbOverview] = useState(null);
  const [selectedDbTable, setSelectedDbTable] = useState('USERS');
  const [dbTableData, setDbTableData] = useState(null);
  const [dbTableSearch, setDbTableSearch] = useState('');
  const [customSqlQuery, setCustomSqlQuery] = useState('SELECT * FROM USERS');
  const [isQueryLoading, setIsQueryLoading] = useState(false);
  const [dbError, setDbError] = useState('');

  const chatEndRef = useRef(null);
  const prevMessagesLength = useRef(0);

  // Decode JWT on start
  useEffect(() => {
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser({
          id: payload.userId,
          email: payload.sub,
          role: payload.role,
          name: payload.name || payload.sub?.split('@')[0] || (payload.role === 'STUDENT' ? 'Student' : payload.role === 'EXPERT' ? 'Expert' : 'Admin')
        });
      } catch (e) {
        logout();
      }
    }
  }, [token]);

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Fetch initial datasets
  useEffect(() => {
    if (user) {
      fetchAssignments();
      fetchNotifications();
      fetchPayments();
      fetchMeetingsList();
      if (user.role === 'ADMIN') {
        fetchExperts();
        fetchStudents();
        fetchPayouts();
        fetchRevenueReport();
      } else if (user.role === 'EXPERT') {
        fetchExperts();
        fetchStudents();
        fetchPayouts();
      } else if (user.role === 'STUDENT') {
        fetchExperts();
      }
    } else {
      setAssignments([]);
      setActiveAssignment(null);
      setNotifications([]);
      setStudentsList([]);
      setExpertsList([]);
      setPaymentsList([]);
      setPayoutsList([]);
      setMeetingsList([]);
      setSelectedMeeting(null);
      setRevenueReport(null);
    }
  }, [user]);

  // Fetch assignment-specific context
  useEffect(() => {
    if (activeAssignment) {
      fetchChatHistory();
      fetchAssignmentFiles();
      fetchAuditTrail();
      fetchMeetings();
      if (activeAssignment.expertId) {
        fetchExpertAvailability(activeAssignment.expertId);
      }
    }
  }, [activeAssignment]);

  // Auto-scroll chat length check
  useEffect(() => {
    if (chatMessages.length > prevMessagesLength.current) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
    prevMessagesLength.current = chatMessages.length;
  }, [chatMessages]);

  // Auto-poll
  useEffect(() => {
    const timer = setInterval(() => {
      if (activeAssignment) {
        fetchChatHistory();
        fetchAuditTrail();
        fetchMeetings();
      }
      if (user) {
        fetchNotifications();
        fetchAssignments();
        fetchPayments();
        fetchMeetingsList();
        if (user.role === 'ADMIN') {
          fetchStudents();
          fetchExperts();
          fetchPayouts();
          fetchRevenueReport();
        } else if (user.role === 'EXPERT') {
          fetchPayouts();
        }
      }
    }, 4000);
    return () => clearInterval(timer);
  }, [activeAssignment, user]);

  const headers = () => {
    const activeToken = token || sessionStorage.getItem('token') || '';
    return {
      'Content-Type': 'application/json',
      ...(activeToken ? { 'Authorization': `Bearer ${activeToken}` } : {})
    };
  };

  const logout = () => {
    setUser(null);
    setToken('');
    sessionStorage.removeItem('token');
    setActiveAssignment(null);
    setCurrentView('dashboard');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setAuthLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        const data = await res.json();
        setToken(data.token);
        sessionStorage.setItem('token', data.token);
        setUser({
          id: data.id,
          email: data.email,
          role: data.role,
          name: data.name
        });
      } else {
        const text = await res.text();
        setErrorMsg(text || 'Authentication Failed');
      }
    } catch (err) {
      setErrorMsg('Cannot connect to Spring Boot backend. Verify it is running.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setAuthLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role: regRole })
      });
      if (res.ok) {
        setIsRegistering(false);
        setErrorMsg('Registration successful! Please sign in with your email and password.');
      } else {
        const text = await res.text();
        setErrorMsg(text || 'Registration Failed');
      }
    } catch (err) {
      setErrorMsg('Failed to register.');
    } finally {
      setAuthLoading(false);
    }
  };

  const fetchAssignments = async () => {
    try {
      const res = await fetch(`${API_BASE}/assignments`, { headers: headers() });
      if (res.ok) {
        const data = await res.json();
        setAssignments(data);
        if (activeAssignment) {
          const updated = data.find(a => a.id === activeAssignment.id);
          if (updated) setActiveAssignment(updated);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchExperts = async () => {
    try {
      const res = await fetch(`${API_BASE}/users/experts`, { headers: headers() });
      if (res.ok) {
        setExpertsList(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await fetch(`${API_BASE}/users/students`, { headers: headers() });
      if (res.ok) {
        setStudentsList(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchPayments = async () => {
    try {
      const res = await fetch(`${API_BASE}/payments`, { headers: headers() });
      if (res.ok) {
        setPaymentsList(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchPayouts = async () => {
    try {
      const res = await fetch(`${API_BASE}/payouts`, { headers: headers() });
      if (res.ok) {
        setPayoutsList(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchMeetingsList = async () => {
    try {
      const res = await fetch(`${API_BASE}/meetings`, { headers: headers() });
      if (res.ok) {
        setMeetingsList(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenMeetingDetails = (meeting) => {
    setSelectedMeeting(meeting);
    setMeetingNotesForm({
      discussionSummary: meeting.discussionSummary || '',
      studentRequirements: meeting.studentRequirements || '',
      recommendations: meeting.recommendations || '',
      followUpActions: meeting.followUpActions || '',
      nextMeetingDate: meeting.nextMeetingDate || '',
      status: meeting.status || 'UPCOMING',
      expertNotes: meeting.expertNotes || ''
    });
  };

  const handleUpdateMeetingNotes = async (meetingId) => {
    if (!meetingId) return;
    try {
      const res = await fetch(`${API_BASE}/meetings/${meetingId}/notes`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify(meetingNotesForm)
      });
      if (res.ok) {
        const updated = await res.json();
        setSelectedMeeting(updated);
        fetchMeetingsList();
        alert('Meeting notes & recommendations saved successfully!');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateMeetingStatus = async (meetingId, status) => {
    if (!meetingId) return;
    try {
      const res = await fetch(`${API_BASE}/meetings/${meetingId}/status`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        const updated = await res.json();
        setSelectedMeeting(updated);
        fetchMeetingsList();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleScheduleNewMeeting = async (e) => {
    if (e) e.preventDefault();
    if (!newMeetingForm.title || !newMeetingForm.studentId || !newMeetingForm.scheduledAt) {
      alert('Please provide meeting title, select student, and pick a scheduled date & time.');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/meetings/schedule`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify(newMeetingForm)
      });
      if (res.ok) {
        setShowScheduleModal(false);
        setNewMeetingForm({
          title: '',
          studentId: '',
          expertId: '',
          assignmentId: '',
          type: 'REQUIREMENT_DISCUSSION',
          scheduledAt: '',
          durationMinutes: 45,
          platform: 'Zoom',
          purpose: ''
        });
        fetchMeetingsList();
        alert('Mentorship session scheduled successfully!');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchRevenueReport = async () => {
    try {
      const res = await fetch(`${API_BASE}/reports/revenue`, { headers: headers() });
      if (res.ok) {
        setRevenueReport(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchDbOverview = async () => {
    try {
      const res = await fetch(`${API_BASE}/database/overview`, { headers: headers() });
      if (res.ok) {
        const data = await res.json();
        setDbOverview(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchDbTable = async (tableName) => {
    try {
      setSelectedDbTable(tableName);
      setDbTableData(null);
      setDbError('');
      const res = await fetch(`${API_BASE}/database/tables/${tableName}`, { headers: headers() });
      if (res.ok) {
        const data = await res.json();
        setDbTableData(data);
      } else {
        const err = await res.json();
        setDbError(err.error || 'Failed to fetch table data');
      }
    } catch (e) {
      setDbError(e.message);
    }
  };

  const handleExecuteCustomQuery = async (queryToRun) => {
    const q = queryToRun || customSqlQuery;
    if (!q) return;
    setIsQueryLoading(true);
    setDbError('');
    try {
      const res = await fetch(`${API_BASE}/database/query`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ query: q })
      });
      if (res.ok) {
        const data = await res.json();
        setDbTableData(data);
        setSelectedDbTable('CUSTOM_QUERY');
      } else {
        const err = await res.json();
        setDbError(err.error || 'Query execution failed');
      }
    } catch (e) {
      setDbError(e.message);
    } finally {
      setIsQueryLoading(false);
    }
  };

  const fetchChatHistory = async () => {
    if (!activeAssignment) return;
    try {
      const res = await fetch(`${API_BASE}/chat/assignment/${activeAssignment.id}`, { headers: headers() });
      if (res.ok) {
        setChatMessages(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAssignmentFiles = async () => {
    if (!activeAssignment) return;
    try {
      const res = await fetch(`${API_BASE}/assignments/${activeAssignment.id}/files`, { headers: headers() });
      if (res.ok) {
        setUploadedFiles(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAuditTrail = async () => {
    if (!activeAssignment) return;
    try {
      const res = await fetch(`${API_BASE}/assignments/${activeAssignment.id}/audit`, { headers: headers() });
      if (res.ok) {
        setAuditTrail(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchMeetings = async () => {
    if (!activeAssignment) return;
    try {
      const res = await fetch(`${API_BASE}/meetings/assignment/${activeAssignment.id}`, { headers: headers() });
      if (res.ok) {
        setMeetings(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchExpertAvailability = async (expertId) => {
    try {
      const res = await fetch(`${API_BASE}/meetings/expert/${expertId}/availability`, { headers: headers() });
      if (res.ok) {
        setAvailabilities(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchNotifications = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/notifications`, { headers: headers() });
      if (res.ok) {
        const data = await res.json();
        setNotifications(prev => {
          const prevIds = new Set(prev.map(n => n.id));
          const newestUnread = data.find(n => !n.read && !prevIds.has(n.id));
          if (prev.length > 0 && newestUnread) {
            setPaymentToast({
              title: newestUnread.title || 'New Notification',
              message: newestUnread.message || ''
            });
            setTimeout(() => setPaymentToast(null), 5000);
          }
          return data;
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const markNotificationRead = async (id) => {
    try {
      await fetch(`${API_BASE}/notifications/${id}/read`, { method: 'POST', headers: headers() });
      fetchNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    if (!newTitle || !newDeadline) return;

    try {
      const res = await fetch(`${API_BASE}/assignments`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({
          title: newTitle,
          universityName: newUniversityName,
          subject: newSubject,
          description: newDesc,
          instructions: newInst,
          deadline: new Date(newDeadline).toISOString(),
          wordCount: parseInt(newWordCount)
        })
      });
      if (res.ok) {
        setNewTitle('');
        setNewUniversityName('');
        setNewDesc('');
        setNewInst('');
        setNewDeadline('');
        fetchAssignments();
        setCurrentView('assignments');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handlePayAssignment = async (assignmentId, amount) => {
    try {
      const orderRes = await fetch(`${API_BASE}/payments/create-order`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ assignmentId, amount })
      });

      if (!orderRes.ok) {
        const errMsg = await orderRes.text();
        alert("Failed to initiate Razorpay order: " + errMsg);
        return;
      }

      const orderData = await orderRes.json();

      const processPaymentVerification = async (payId, orderId, signature) => {
        try {
          const verifyRes = await fetch(`${API_BASE}/payments/verify`, {
            method: 'POST',
            headers: headers(),
            body: JSON.stringify({
              assignmentId: orderData.assignmentId,
              razorpayPaymentId: payId,
              razorpayOrderId: orderId,
              razorpaySignature: signature
            })
          });

          if (verifyRes.ok) {
            // Refresh platform state
            fetchAssignments();
            fetchNotifications();

            // Trigger Pop-up Modal saying "Payment Successful"
            setPaymentSuccessModal({
              amount: amount || 150.00,
              currency: 'USD',
              assignmentTitle: activeAssignment?.title || 'Academic Tutoring Project',
              txnId: payId
            });

            setPaymentToast({
              title: 'Payment Successful',
              message: 'Your payment was processed successfully. An expert tutor is being assigned.'
            });

            setTimeout(() => {
              setPaymentToast(null);
            }, 5000);
          } else {
            const text = await verifyRes.text();
            alert("Payment verification failed: " + text);
          }
        } catch (err) {
          console.error(err);
          alert("Verification connection error.");
        }
      };

      if (window.Razorpay) {
        const options = {
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency,
          name: "AV Overseas",
          description: "Academic Tutoring Deposit Fee",
          order_id: orderData.orderId,
          handler: function (response) {
            processPaymentVerification(
              response.razorpay_payment_id,
              response.razorpay_order_id,
              response.razorpay_signature
            );
          },
          prefill: {
            name: user.name,
            email: user.email
          },
          theme: {
            color: "#4f46e5"
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (response) {
          alert("Payment failed: " + (response.error?.description || 'Checkout canceled'));
        });
        rzp.open();
      } else {
        // Simulated Direct Checkout Fallback
        const mockPayId = "pay_sim_" + Date.now().toString().slice(-8);
        const mockSig = "sig_sim_" + Date.now();
        await processPaymentVerification(mockPayId, orderData.orderId, mockSig);
      }

    } catch (e) {
      console.error(e);
      alert("Error initiating Razorpay checkout.");
    }
  };

  const handleAssignExpert = async () => {
    if (!selectedExpertId) return;
    try {
      const res = await fetch(`${API_BASE}/assignments/${activeAssignment.id}/assign`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ expertId: selectedExpertId })
      });
      if (res.ok) {
        fetchAssignments();
        setSelectedExpertId('');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleBookMeeting = async (type) => {
    if (!selectedMeetingTime) return;
    try {
      const res = await fetch(`${API_BASE}/meetings/book`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({
          assignmentId: activeAssignment.id,
          type,
          scheduledAt: new Date(selectedMeetingTime).toISOString()
        })
      });
      if (res.ok) {
        setSelectedMeetingTime('');
        fetchAssignments();
        fetchMeetings();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveNotes = async (meetingId) => {
    if (!expertNotes) return;
    try {
      const res = await fetch(`${API_BASE}/meetings/${meetingId}/notes`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ notes: expertNotes })
      });
      if (res.ok) {
        setExpertNotes('');
        fetchAssignments();
        fetchMeetings();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleConfirmNotes = async (meetingId) => {
    try {
      const res = await fetch(`${API_BASE}/meetings/${meetingId}/confirm`, {
        method: 'POST',
        headers: headers()
      });
      if (res.ok) {
        fetchAssignments();
        fetchMeetings();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUploadFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileType', uploadFileType);

    try {
      const res = await fetch(`${API_BASE}/assignments/${activeAssignment.id}/files`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      if (res.ok) {
        fetchAssignmentFiles();
        fetchAuditTrail();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateStatus = async (status, desc) => {
    try {
      const res = await fetch(`${API_BASE}/assignments/${activeAssignment.id}/status`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ status, description: desc })
      });
      if (res.ok) {
        fetchAssignments();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleApprovePayout = async (assignId) => {
    const targetId = assignId || activeAssignment?.id;
    if (!targetId) return;
    try {
      const res = await fetch(`${API_BASE}/payouts/approve?assignmentId=${targetId}`, {
        method: 'POST',
        headers: headers()
      });
      if (res.ok) {
        fetchPayments();
        fetchRevenueReport();
        fetchAssignments();
        if (activeAssignment) fetchAuditTrail();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleReleasePayout = async (assignId) => {
    const targetId = assignId || activeAssignment?.id;
    if (!targetId) return;
    try {
      const res = await fetch(`${API_BASE}/payouts/release?assignmentId=${targetId}`, {
        method: 'POST',
        headers: headers()
      });
      if (res.ok) {
        fetchPayments();
        fetchRevenueReport();
        fetchAssignments();
        if (activeAssignment) fetchAuditTrail();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!typedMessage.trim()) return;

    try {
      const res = await fetch(`${API_BASE}/chat/message`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({
          assignmentId: activeAssignment.id,
          text: typedMessage
        })
      });
      if (res.ok) {
        setTypedMessage('');
        fetchChatHistory();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const getStatusLabel = (status) => {
    if (status === 'PENDING_PAYMENT') return 'PENDING';
    return status?.replace(/_/g, ' ');
  };

  const localizeTime = (utcString) => {
    if (!utcString) return '';
    const date = new Date(utcString);
    return date.toLocaleString();
  };

  const handleMenuItemClick = (menuId) => {
    setCurrentView(menuId);
    setActiveAssignment(null);
    setMobileMenuOpen(false);
    if (menuId === 'database') {
      fetchDbOverview();
      fetchDbTable(selectedDbTable || 'USERS');
    }
  };

  const handleOpenWorkspace = (assignment) => {
    setActiveAssignment(assignment);
    setCurrentView('project_details');
  };

  if (!token || !user) {
    if (!showAuthModal) {
      return (
        <LandingPage
          onOpenAuth={(mode, role) => {
            setIsRegistering(mode === 'register');
            if (role) setRegRole(role);
            setErrorMsg('');
            setShowAuthModal(true);
          }}
        />
      );
    }

    return (
      <AuthPage
        apiBase={API_BASE}
        isRegistering={isRegistering}
        setIsRegistering={setIsRegistering}
        name={name}
        setName={setName}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        errorMsg={errorMsg}
        setErrorMsg={setErrorMsg}
        authLoading={authLoading}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />
    );
  }

  // Dashboard Metrics Calculation
  const getMetrics = () => {
    if (user.role === 'STUDENT') {
      const total = assignments.length;
      const inProgress = assignments.filter(a => ['IN_PROGRESS', 'REQUIREMENT_MEETING', 'REQUIREMENT_CONFIRMED', 'ASSIGNED'].includes(a.status)).length;
      const completed = assignments.filter(a => ['COMPLETED', 'EXPLANATION_MEETING', 'DELIVERED', 'CLOSED'].includes(a.status)).length;
      return { total, inProgress, completed, nextMeeting: 'Tomorrow 6:30 PM' };
    } else if (user.role === 'EXPERT') {
      const active = assignments.filter(a => !['CLOSED', 'COMPLETED'].includes(a.status)).length;
      const reqMtgs = assignments.filter(a => a.status === 'REQUIREMENT_MEETING').length;
      const pendingReview = assignments.filter(a => a.status === 'ADMIN_REVIEW').length;
      const completed = assignments.filter(a => ['CLOSED', 'COMPLETED'].includes(a.status)).length;
      return { active, reqMtgs, pendingReview, completed };
    } else {
      // Admin Metrics
      const total = assignments.length;
      const newRequests = assignments.filter(a => a.status === 'PENDING_PAYMENT').length;
      const unassigned = assignments.filter(a => a.status === 'PAID').length;
      const underReview = assignments.filter(a => a.status === 'ADMIN_REVIEW').length;
      const totalStudents = studentsList.length;
      return { total, newRequests, unassigned, underReview, totalStudents };
    }
  };

  const localizeDate = (isoStr) => {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return isoStr;
    }
  };

  const localizeTimeOnly = (isoStr) => {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: true });
    } catch {
      return '';
    }
  };

  const generateMeetingLink = (platform = 'GOOGLE_MEET') => {
    if (platform === 'ZOOM') {
      const zoomMeetingId = Math.floor(1000000000 + Math.random() * 9000000000);
      const pwd = Math.random().toString(36).substring(2, 8);
      return `https://zoom.us/j/${zoomMeetingId}?pwd=${pwd}`;
    }
    const chars = 'abcdefghijklmnopqrstuvwxyz';
    const randStr = (len) => Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    return `https://meet.google.com/${randStr(3)}-${randStr(4)}-${randStr(3)}`;
  };

  const getMeetingPlatformInfo = (link = '') => {
    if (!link) return { name: 'Google Meet', icon: '🎥', color: '#1a73e8', isZoom: false };
    if (link.toLowerCase().includes('zoom.us')) {
      return { name: 'Zoom Meeting', icon: '💻', color: '#2d8cff', isZoom: true };
    }
    return { name: 'Google Meet', icon: '🎥', color: '#1a73e8', isZoom: false };
  };

  const getGoogleCalendarUrl = (m) => {
    if (!m) return '';
    const platform = getMeetingPlatformInfo(m.meetingLink);
    const title = encodeURIComponent(m.title || 'AV Overseas Mentorship Session');
    const details = encodeURIComponent(
      `AV Overseas Mentoring Session (${platform.name})\n\nStudent: ${m.studentName || 'Student'}\nExpert Mentor: ${m.expertName || 'Expert Mentor'}\nSession Type: ${m.typeLabel || m.type || 'Academic Call'}\n\nJoin Link (${platform.name}): ${m.meetingLink || 'https://meet.google.com'}\n\nDiscussion Agenda: ${m.purpose || 'Academic guidance & requirement review'}`
    );
    const location = encodeURIComponent(m.meetingLink || platform.name);
    let dateStr = '';
    if (m.scheduledAt) {
      try {
        const start = new Date(m.scheduledAt);
        const end = new Date(start.getTime() + (Number(m.durationMinutes) || 45) * 60000);
        const formatCal = (d) => d.toISOString().replace(/-|:|\.\d\d\d/g, '');
        dateStr = `&dates=${formatCal(start)}/${formatCal(end)}`;
      } catch (e) {
        // ignore date error
      }
    }
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}${dateStr}`;
  };

  const getMeetingStatusBadge = (status) => {
    switch (status) {
      case 'LIVE':
        return <span className="badge" style={{ background: '#ef4444', color: '#fff', fontWeight: '700', padding: '0.3rem 0.65rem' }}>🟢 LIVE NOW</span>;
      case 'UPCOMING':
      case 'SCHEDULED':
        return <span className="badge badge-pending">⏳ UPCOMING</span>;
      case 'COMPLETED':
        return <span className="badge badge-success">✓ COMPLETED</span>;
      case 'CANCELLED':
        return <span className="badge badge-danger">✕ CANCELLED</span>;
      case 'NO_SHOW':
        return <span className="badge badge-danger" style={{ background: '#78716c', color: '#fff' }}>⚠️ NO SHOW</span>;
      default:
        return <span className="badge badge-info">{status}</span>;
    }
  };

  const getPlatformIcon = (platform) => {
    if (!platform) return '📹 Online Room';
    const p = platform.toLowerCase();
    if (p.includes('zoom')) return '🔵 Zoom';
    if (p.includes('google')) return '🔴 Google Meet';
    if (p.includes('jitsi')) return '🟣 Jitsi Meet';
    return '📹 ' + platform;
  };

  const metrics = getMetrics();
  const menuItems = menusByRole[user.role] || [];

  const isAdmin = user.role === 'ADMIN';
  const isPortalShell = isAdmin || user.role === 'EXPERT' || user.role === 'STUDENT';
  const pendingAssignmentBadge = assignments.filter(a => !a.expertId || ['PENDING_PAYMENT', 'PAID'].includes(a.status)).length;

  return (
    <div className={isPortalShell ? `admin-shell ${sidebarCollapsed ? 'collapsed' : ''}` : 'app-shell'}>
      <div className="ambient-glow-1"></div>
      <div className="ambient-glow-2"></div>

      {/* Enterprise Sidebar Navigation */}
      {mobileMenuOpen && isPortalShell && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(16, 27, 53, 0.45)', zIndex: 95 }}
        />
      )}
      <aside className={isPortalShell ? `admin-sidebar ${mobileMenuOpen ? 'open' : ''}` : `sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        {isPortalShell ? (
          <div className="admin-sidebar-top">
            <div className="admin-brand-text">
              <div style={{ fontWeight: 800, fontSize: '0.96rem', color: '#FFFFFF', letterSpacing: '-0.02em' }}>AV OVERSEAS</div>
              <div style={{ fontSize: '0.64rem', color: '#E8B75B', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {isAdmin ? 'Administration Portal' : user.role === 'EXPERT' ? 'Expert Panel' : 'Student Portal'}
              </div>
            </div>
            <button
              type="button"
              className="admin-collapse-btn"
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            >
              {sidebarCollapsed ? '»' : '«'}
            </button>
          </div>
        ) : (
          <>
            <div className="sidebar-logo">AV OVERSEAS</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', paddingLeft: '0.75rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {user.role} Panel
            </div>
            <div className="sidebar-divider"></div>
          </>
        )}
        <nav className="sidebar-menu">
          {menuItems.map((item, idx) => {
            const showSection = item.section && (idx === 0 || menuItems[idx - 1].section !== item.section);
            const isActive = currentView === item.id && !activeAssignment;
            return (
              <React.Fragment key={item.id}>
                {showSection && (
                  <div className={isPortalShell ? 'admin-section-label' : ''} style={!isPortalShell ? { fontSize: '0.62rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', padding: idx === 0 ? '0.15rem 0.75rem 0.1rem' : '0.5rem 0.75rem 0.1rem' } : {}}>
                    {item.section}
                  </div>
                )}
                <div
                  className={isPortalShell ? `admin-nav-item ${isActive ? 'active' : ''}` : `sidebar-item ${isActive ? 'active' : ''}`}
                  title={item.label}
                  onClick={() => handleMenuItemClick(item.id)}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}>
                    {renderSidebarIcon(item.id)}
                    <span className={isPortalShell ? 'admin-nav-label' : ''}>{item.label}</span>
                  </span>
                  {isAdmin && item.id === 'assignments' && pendingAssignmentBadge > 0 && (
                    <span className="admin-nav-badge">{pendingAssignmentBadge}</span>
                  )}
                </div>
              </React.Fragment>
            );
          })}
          <div
            className={isPortalShell ? 'admin-nav-item' : 'sidebar-item'}
            style={{ marginTop: 'auto' }}
            title="Logout"
            onClick={() => setShowLogoutConfirm(true)}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}>
              {renderSidebarIcon('logout')}
              <span className={isPortalShell ? 'admin-nav-label' : ''}>Logout</span>
            </span>
          </div>
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className={isPortalShell ? 'admin-main' : 'main-content'}>
        {/* Enterprise Top Navbar */}
        <header className="navbar">
          {/* Left: Mobile toggle + Admin inner page breadcrumbs */}
          <div className="header-left">
            <button
              type="button"
              className="btn btn-secondary mobile-menu-btn"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              ☰
            </button>
            {isAdmin && (currentView !== 'dashboard' || activeAssignment) && (
              <div className="header-breadcrumbs">
                <span className="breadcrumb-root" style={{ cursor: 'pointer', color: '#315EDE', fontWeight: 600 }} onClick={() => handleMenuItemClick('dashboard')}>
                  Dashboard
                </span>
                {currentView === 'settings' && !activeAssignment && (
                  <>
                    <span className="breadcrumb-separator">/</span>
                    <span style={{ color: '#64748B', fontWeight: 500 }}>Account</span>
                  </>
                )}
                {(currentView === 'messages' || currentView === 'database') && !activeAssignment && (
                  <>
                    <span className="breadcrumb-separator">/</span>
                    <span style={{ color: '#64748B', fontWeight: 500 }}>Workspace &amp; Data</span>
                  </>
                )}
                {(currentView === 'assignments' || currentView === 'students' || currentView === 'experts' || currentView === 'meetings') && !activeAssignment && (
                  <>
                    <span className="breadcrumb-separator">/</span>
                    <span style={{ color: '#64748B', fontWeight: 500 }}>Academic Management</span>
                  </>
                )}
                <span className="breadcrumb-separator">/</span>
                <span style={{ fontWeight: 600, color: '#101B35', textTransform: 'capitalize' }}>
                  {activeAssignment ? activeAssignment.title : currentView.replace(/_/g, ' ')}
                </span>
              </div>
            )}
          </div>

          {/* Center: Enterprise Omnibar Quick Search */}
          <div className="header-center">
            <div className="header-search-bar">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--text-muted)' }}>
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                type="text"
                className="header-search-input"
                placeholder="Search cases, files, topics..."
                value={headerSearch}
                onChange={e => {
                  setHeaderSearch(e.target.value);
                  setShowSearchDropdown(e.target.value.trim().length > 0);
                }}
                onFocus={() => {
                  if (headerSearch.trim().length > 0) setShowSearchDropdown(true);
                }}
              />

            </div>

            {/* Omnibar Search Results Dropdown */}
            {showSearchDropdown && headerSearch.trim().length > 0 && (
              <div className="search-results-dropdown">
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', padding: '0.25rem 0.5rem', fontWeight: '600', textTransform: 'uppercase' }}>
                  Matching Projects ({assignments.filter(a => a.title.toLowerCase().includes(headerSearch.toLowerCase()) || a.subject.toLowerCase().includes(headerSearch.toLowerCase()) || (a.universityName || '').toLowerCase().includes(headerSearch.toLowerCase())).length})
                </div>
                {assignments
                  .filter(a => a.title.toLowerCase().includes(headerSearch.toLowerCase()) || a.subject.toLowerCase().includes(headerSearch.toLowerCase()) || (a.universityName || '').toLowerCase().includes(headerSearch.toLowerCase()))
                  .slice(0, 5)
                  .map(a => (
                    <div
                      key={a.id}
                      className="search-result-item"
                      onClick={() => {
                        setActiveAssignment(a);
                        setShowSearchDropdown(false);
                        setHeaderSearch('');
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-primary)' }}>{a.title}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{a.subject}{a.universityName ? ` • ${a.universityName}` : ''} • {a.status}</div>
                      </div>
                      <span className="badge badge-info" style={{ fontSize: '0.65rem' }}>View</span>
                    </div>
                  ))}
                {assignments.filter(a => a.title.toLowerCase().includes(headerSearch.toLowerCase()) || a.subject.toLowerCase().includes(headerSearch.toLowerCase()) || (a.universityName || '').toLowerCase().includes(headerSearch.toLowerCase())).length === 0 && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', padding: '0.5rem', textAlign: 'center' }}>
                    No matching assignments found
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Environment Switcher, Notifications & Profile */}
          <div className="header-right">


            {/* Notification Center Trigger */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="enterprise-icon-btn"
                title="Platform Notifications"
                aria-label="Platform Notifications"
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowProfileMenu(false);
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                </svg>
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="notif-badge-dot">
                    {notifications.filter(n => !n.read).length}
                  </span>
                )}
              </button>

              {/* Enterprise Notification Center Dropdown */}
              {showNotifications && (
                <div className="notification-popover-card">
                  <div className="notif-header">
                    <div>
                      <div style={{ fontSize: '0.88rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                        Notification Center
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                        {notifications.filter(n => !n.read).length} unread updates
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ fontSize: '0.72rem', padding: '0.28rem 0.65rem', borderRadius: '8px' }}
                        onClick={() => {
                          notifications.filter(n => !n.read).forEach(n => markNotificationRead(n.id));
                        }}
                      >
                        Mark all read
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ fontSize: '0.74rem', padding: '0.28rem 0.55rem', borderRadius: '8px' }}
                        onClick={() => setShowNotifications(false)}
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {/* Filter Tabs */}
                  <div style={{ display: 'flex', borderBottom: '1px solid var(--border-glass)', background: '#ffffff', padding: '0 1rem' }}>
                    <button
                      style={{
                        border: 'none',
                        background: 'none',
                        padding: '0.5rem 0.75rem',
                        fontSize: '0.78rem',
                        fontWeight: notifFilter === 'ALL' ? '600' : '400',
                        color: notifFilter === 'ALL' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                        borderBottom: notifFilter === 'ALL' ? '2px solid var(--accent-primary)' : '2px solid transparent',
                        cursor: 'pointer'
                      }}
                      onClick={() => setNotifFilter('ALL')}
                    >
                      All ({notifications.length})
                    </button>
                    <button
                      style={{
                        border: 'none',
                        background: 'none',
                        padding: '0.5rem 0.75rem',
                        fontSize: '0.78rem',
                        fontWeight: notifFilter === 'UNREAD' ? '600' : '400',
                        color: notifFilter === 'UNREAD' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                        borderBottom: notifFilter === 'UNREAD' ? '2px solid var(--accent-primary)' : '2px solid transparent',
                        cursor: 'pointer'
                      }}
                      onClick={() => setNotifFilter('UNREAD')}
                    >
                      Unread ({notifications.filter(n => !n.read).length})
                    </button>
                    <button
                      style={{
                        border: 'none',
                        background: 'none',
                        padding: '0.5rem 0.75rem',
                        fontSize: '0.78rem',
                        fontWeight: notifFilter === 'READ' ? '600' : '400',
                        color: notifFilter === 'READ' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                        borderBottom: notifFilter === 'READ' ? '2px solid var(--accent-primary)' : '2px solid transparent',
                        cursor: 'pointer'
                      }}
                      onClick={() => setNotifFilter('READ')}
                    >
                      Read ({notifications.filter(n => n.read).length})
                    </button>
                  </div>

                  {/* Notification Items List */}
                  <div style={{ maxHeight: '360px', overflowY: 'auto' }}>
                    {notifications
                      .filter(n => notifFilter === 'ALL' ? true : notifFilter === 'UNREAD' ? !n.read : n.read)
                      .length === 0 ? (
                      <div style={{ padding: '2rem 1.25rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                        <div style={{ fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.3rem' }}>You&apos;re all caught up!</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.45, marginBottom: '0.85rem' }}>
                          There are no notifications right now. We&apos;ll let you know when something important happens in your AV Overseas workspace.
                        </div>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ fontSize: '0.76rem', padding: '0.38rem 0.85rem', borderRadius: '8px' }}
                          onClick={() => {
                            setShowNotifications(false);
                            handleMenuItemClick('settings');
                          }}
                        >
                          Manage in Settings
                        </button>
                      </div>
                    ) : (
                      notifications
                        .filter(n => notifFilter === 'ALL' ? true : notifFilter === 'UNREAD' ? !n.read : n.read)
                        .map(n => (
                          <div
                            key={n.id}
                            className={`notif-item ${!n.read ? 'unread' : ''}`}
                            onClick={() => {
                              markNotificationRead(n.id);
                              if (n.assignmentId) {
                                const found = assignments.find(a => a.id === n.assignmentId);
                                if (found) {
                                  setShowNotifications(false);
                                  handleOpenWorkspace(found);
                                }
                              }
                            }}
                          >
                            <div style={{ fontSize: '1.2rem', marginTop: '0.1rem' }}>
                              {n.type?.includes('PAYMENT') || n.type?.includes('OTP') ? '💳' : n.type?.includes('MEETING') ? '📅' : n.type?.includes('ASSIGN') ? '📋' : '🔔'}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                                <span style={{ fontSize: '0.8rem', fontWeight: n.read ? '500' : '700', color: 'var(--text-primary)' }}>
                                  {n.title}
                                </span>
                                {!n.read && (
                                  <span className="badge badge-info" style={{ fontSize: '0.62rem', padding: '0.1rem 0.35rem' }}>New</span>
                                )}
                              </div>
                              <p style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '0.2rem', lineHeight: '1.35' }}>
                                {n.message}
                              </p>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem' }}>
                                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                                  {localizeTime(n.createdAt)}
                                </span>
                                {n.assignmentId && (
                                  <span style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--accent-primary)' }}>
                                    View Assignment →
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Enterprise User Profile Pill Trigger */}
            <div style={{ position: 'relative' }}>
              <div
                className="profile-pill-btn"
                onClick={() => {
                  setShowProfileMenu(!showProfileMenu);
                  setShowNotifications(false);
                }}
              >
                <div className="user-avatar-circle">
                  {user?.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'AV'}
                </div>
                <div className="user-profile-summary">
                  <span className="user-profile-name">{user?.name || 'User'}</span>
                  <span className={`user-profile-role-tag role-tag-${(user?.role || 'admin').toLowerCase()}`}>
                    {user?.role || 'ADMIN'}
                  </span>
                </div>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--text-muted)' }}>
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </div>

              {/* Enterprise User Profile Dropdown */}
              {showProfileMenu && (
                <div className="profile-dropdown-card">
                  <div className="profile-card-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="user-avatar-circle" style={{ width: '38px', height: '38px', fontSize: '0.9rem' }}>
                        {user?.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'AV'}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '0.86rem', fontWeight: '700', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {user?.name || 'User'}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {user?.email || ''}
                        </div>
                      </div>
                    </div>
                    <div style={{ marginTop: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(0,0,0,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Organization</span>
                      <span className="badge badge-info" style={{ fontSize: '0.65rem' }}>AV-GLOBAL-US</span>
                    </div>
                  </div>

                  <div className="profile-card-body">
                    <div className="profile-menu-item" onClick={() => { setActiveAssignment(null); setCurrentView('dashboard'); setShowProfileMenu(false); }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="7" height="9" />
                        <rect x="14" y="3" width="7" height="5" />
                        <rect x="14" y="12" width="7" height="9" />
                        <rect x="3" y="16" width="7" height="5" />
                      </svg>
                      <span>Dashboard Overview</span>
                    </div>
                    <div className="profile-menu-item" onClick={() => { setActiveAssignment(null); setCurrentView('meetings'); setShowProfileMenu(false); }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                      <span>Schedule & Sessions</span>
                    </div>
                    <div className="profile-menu-item" onClick={() => { setActiveAssignment(null); setCurrentView('messages'); setShowProfileMenu(false); }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                      </svg>
                      <span>Direct Workspace Messages</span>
                    </div>
                    <div style={{ height: '1px', background: 'var(--border-glass)', margin: '0.3rem 0' }}></div>
                    <div className="profile-menu-item danger" onClick={() => { setShowProfileMenu(false); setShowLogoutConfirm(true); }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                      </svg>
                      <span>Sign Out</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Sub-view Content Pane */}
        <div className="content-pane">

          {/* VIEW: ROLE SPECIFIC DASHBOARDS */}
          {currentView === 'dashboard' && !activeAssignment && (
            <div>
              {/* STUDENT DASHBOARD */}
              {user.role === 'STUDENT' && (
                <StudentDashboard
                  user={user}
                  apiBase={API_BASE}
                  headers={headers}
                  getStatusLabel={getStatusLabel}
                  onOpenWorkspace={handleOpenWorkspace}
                  onNavigate={(view) => handleMenuItemClick(view)}
                />
              )}

              {/* STUDENT DASHBOARD METRICS (LEGACY) */}
              {false && user.role === 'STUDENT' && (
                <div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.5rem' }}>Student Dashboard</h2>
                  <div className="metrics-grid">
                    <div className="metric-card">
                      <span className="metric-label">Total Assignments</span>
                      <span className="metric-value">{metrics.total}</span>
                      <span className="metric-desc">Submitted tutoring cases</span>
                    </div>
                    <div className="metric-card">
                      <span className="metric-label">In Progress</span>
                      <span className="metric-value">{metrics.inProgress}</span>
                      <span className="metric-desc">Tutors reviewing instructions</span>
                    </div>
                    <div className="metric-card">
                      <span className="metric-label">Completed</span>
                      <span className="metric-value">{metrics.completed}</span>
                      <span className="metric-desc">Archived solved tutoring cases</span>
                    </div>
                    <div className="metric-card">
                      <span className="metric-label">Upcoming Meeting</span>
                      <span className="metric-value" style={{ fontSize: '1.1rem', marginTop: '0.5rem' }}>{metrics.nextMeeting}</span>
                      <span className="metric-desc">Requirement walkthrough</span>
                    </div>
                  </div>
                </div>
              )}

              {/* EXPERT DASHBOARD METRICS (LEGACY - REPLACED BY ExpertDashboard) */}
              {false && user.role === 'EXPERT' && (
                <div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.5rem' }}>Expert Dashboard</h2>
                  <div className="metrics-grid">
                    <div className="metric-card">
                      <span className="metric-label">Active Tasks</span>
                      <span className="metric-value">{metrics.active}</span>
                      <span className="metric-desc">Mentoring and support jobs</span>
                    </div>
                    <div className="metric-card">
                      <span className="metric-label">Requirement Meetings</span>
                      <span className="metric-value">{metrics.reqMtgs}</span>
                      <span className="metric-desc">Meetings scheduled this week</span>
                    </div>
                    <div className="metric-card">
                      <span className="metric-label">Pending Review</span>
                      <span className="metric-value">{metrics.pendingReview}</span>
                      <span className="metric-desc">Drafts uploaded for admin quality checks</span>
                    </div>
                    <div className="metric-card">
                      <span className="metric-label">Completed Tasks</span>
                      <span className="metric-value">{metrics.completed}</span>
                      <span className="metric-desc">Successfully concluded tutoring cases</span>
                    </div>
                  </div>
                </div>
              )}

              {/* EXPERT DASHBOARD */}
              {user.role === 'EXPERT' && (
                <ExpertDashboard
                  user={user}
                  apiBase={API_BASE}
                  headers={headers}
                  getStatusLabel={getStatusLabel}
                  onOpenWorkspace={handleOpenWorkspace}
                />
              )}

              {/* ADMIN DASHBOARD (ENTERPRISE SAAS) */}
              {user.role === 'ADMIN' ? (
                <AdminDashboard
                  apiBase={API_BASE}
                  headers={headers}
                  assignments={assignments}
                  studentsList={studentsList}
                  expertsList={expertsList}
                  getStatusLabel={getStatusLabel}
                  localizeTime={localizeTime}
                  onOpenWorkspace={handleOpenWorkspace}
                  onRefreshAll={async () => {
                    await fetchAssignments();
                    await fetchStudents();
                    await fetchExperts();
                  }}
                  onNavigate={(view) => handleMenuItemClick(view)}
                />
              ) : false && user.role === 'STUDENT' ? (
                /* RECENT ASSIGNMENTS SECTION (STUDENT ONLY) */
                <div className="glass-panel" style={{ padding: '2rem' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem' }}>
                    {user.role === 'STUDENT' ? 'Recent Assignments' : 'My Assigned Tutoring Cases'}
                  </h3>
                  {assignments.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)', padding: '2rem 0', textAlign: 'center' }}>No assignments listed yet.</p>
                  ) : (
                    <div className="table-container">
                      <table className="premium-table">
                        <thead>
                          <tr>
                            {user?.role === 'EXPERT' && <th>Student</th>}
                            <th>Subject</th>
                            <th>Topic</th>
                            {user?.role === 'STUDENT' && <th>Expert</th>}
                            <th>University</th>
                            <th>Status</th>
                            <th>Deadline (Local)</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {assignments.slice(0, 5).map(a => (
                            <tr key={a.id}>
                              {user?.role === 'EXPERT' && (
                                <td style={{ fontSize: '0.85rem', fontWeight: '600' }}>
                                  {studentsList.find(s => s.id === a.studentId)?.name || '—'}
                                </td>
                              )}
                              <td><span className="badge badge-info">{a.subject}</span></td>
                              <td style={{ fontWeight: '500' }}>{a.title}</td>
                              {user?.role === 'STUDENT' && (
                                <td style={{ fontSize: '0.85rem', color: a.expertId ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                                  {a.expertId ? (expertsList.find(e => e.id === a.expertId)?.name || 'Assigned') : 'Not yet assigned'}
                                </td>
                              )}
                              <td>
                                <span style={{ fontSize: '0.85rem', color: a.universityName ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                                  {a.universityName || '—'}
                                </span>
                              </td>
                              <td>
                                <span className={`badge ${a.status === 'PENDING_PAYMENT' ? 'badge-danger' :
                                  a.status === 'CLOSED' ? 'badge-success' : 'badge-pending'
                                  }`}>
                                  {getStatusLabel(a.status)}
                                </span>
                              </td>
                              <td>{localizeTime(a.deadline)}</td>
                              <td>
                                <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleOpenWorkspace(a)}>
                                  Open Workspace
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          )}

          {/* VIEW: ALL ASSIGNMENTS LIST */}
          {currentView === 'assignments' && !activeAssignment && (
            user?.role === 'ADMIN' ? (
              <AdminAssignments
                apiBase={API_BASE}
                headers={headers}
                expertsList={expertsList}
                getStatusLabel={getStatusLabel}
                onOpenFullWorkspace={handleOpenWorkspace}
                onRefreshGlobal={async () => {
                  await fetchAssignments();
                }}
                showToast={(message, type = 'success') => {
                  setPaymentToast({
                    title: type === 'error' ? 'Action Failed' : 'Success',
                    message
                  });
                  setTimeout(() => setPaymentToast(null), 4000);
                }}
              />
            ) : user?.role === 'EXPERT' ? (
              <ExpertAssignments
                apiBase={API_BASE}
                headers={headers}
                getStatusLabel={getStatusLabel}
                onOpenWorkspace={handleOpenWorkspace}
                showToast={(message, type = 'success') => {
                  setPaymentToast({
                    title: type === 'error' ? 'Action Failed' : 'Success',
                    message
                  });
                  setTimeout(() => setPaymentToast(null), 4000);
                }}
              />
            ) : user?.role === 'STUDENT' ? (
              <StudentAssignments
                apiBase={API_BASE}
                headers={headers}
                onOpenWorkspace={handleOpenWorkspace}
                onNewAssignment={() => handleMenuItemClick('new_assignment')}
              />
            ) : (
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem' }}>Tutoring Projects Workspace</h3>
              {assignments.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', padding: '2rem 0', textAlign: 'center' }}>No assignments found.</p>
              ) : (
                <div className="table-container">
                  <table className="premium-table">
                    <thead>
                      <tr>
                        {['ADMIN', 'EXPERT'].includes(user?.role) && <th>Student</th>}
                        <th>Subject</th>
                        <th>Topic</th>
                        {['ADMIN', 'STUDENT'].includes(user?.role) && <th>Expert</th>}
                        <th>University</th>
                        <th>Status</th>
                        <th>Deadline</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {assignments.map(a => (
                        <tr key={a.id}>
                          {['ADMIN', 'EXPERT'].includes(user?.role) && (
                            <td style={{ fontSize: '0.85rem', fontWeight: '600' }}>
                              {studentsList.find(s => s.id === a.studentId)?.name || '—'}
                            </td>
                          )}
                          <td><span className="badge badge-info">{a.subject}</span></td>
                          <td style={{ fontWeight: '500' }}>{a.title}</td>
                          {['ADMIN', 'STUDENT'].includes(user?.role) && (
                            <td style={{ fontSize: '0.85rem', color: a.expertId ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                              {a.expertId ? (expertsList.find(e => e.id === a.expertId)?.name || 'Assigned') : 'Not yet assigned'}
                            </td>
                          )}
                          <td>
                            <span style={{ fontSize: '0.85rem', color: a.universityName ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                              {a.universityName || '—'}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${a.status === 'PENDING_PAYMENT' ? 'badge-danger' :
                              a.status === 'CLOSED' ? 'badge-success' : 'badge-pending'
                              }`}>
                              {getStatusLabel(a.status)}
                            </span>
                          </td>
                          <td>{localizeTime(a.deadline)}</td>
                          <td>
                            <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleOpenWorkspace(a)}>
                              Open Workspace
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            )
          )}

              {/* VIEW: NEW ASSIGNMENT (STUDENTS ONLY) */}
              {currentView === 'new_assignment' && !activeAssignment && user.role === 'STUDENT' && (
                <StudentNewAssignment
                  apiBase={API_BASE}
                  headers={headers}
                  onCreated={async () => {
                    await fetchAssignments();
                  }}
                  onViewAssignments={() => handleMenuItemClick('assignments')}
                  showToast={(message, type = 'success') => {
                    setPaymentToast({
                      title: type === 'error' ? 'Action Failed' : 'Success',
                      message
                    });
                    setTimeout(() => setPaymentToast(null), 4000);
                  }}
                />
              )}
              {false && currentView === 'new_assignment' && !activeAssignment && user.role === 'STUDENT' && (
                <div className="glass-panel" style={{ padding: '2rem' }}>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1.5rem', color: 'var(--accent-primary)' }}>
                    Submit New Academic Support Case
                  </h2>
                  <form onSubmit={handleCreateAssignment}>
                    <div className="form-group">
                      <label className="form-label">Support Topic / Title</label>
                      <input
                        type="text"
                        className="form-input"
                        required
                        placeholder="e.g. Spring Boot REST Integration Review"
                        value={newTitle}
                        onChange={e => setNewTitle(e.target.value)}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">University Name</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. Harvard University, Stanford, ASU"
                          value={newUniversityName}
                          onChange={e => setNewUniversityName(e.target.value)}
                          list="university-suggestions"
                        />
                        <datalist id="university-suggestions">
                          <option value="Harvard University" />
                          <option value="Stanford University" />
                          <option value="Columbia University" />
                          <option value="Carnegie Mellon University" />
                          <option value="University of Washington" />
                          <option value="Arizona State University" />
                          <option value="University of Oxford" />
                          <option value="University of Cambridge" />
                          <option value="University of Toronto" />
                        </datalist>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Subject Domain</label>
                        <select className="form-select" value={newSubject} onChange={e => setNewSubject(e.target.value)}>
                          <option value="Computer Science">Computer Science</option>
                          <option value="Software Engineering">Software Engineering</option>
                          <option value="Mathematics">Mathematics</option>
                          <option value="Academic Writing">Academic Writing</option>
                        </select>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Word Count Target</label>
                        <input
                          type="number"
                          className="form-input"
                          value={newWordCount}
                          onChange={e => setNewWordCount(e.target.value)}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Requested Deadline (Your Local Timezone)</label>
                        <input
                          type="datetime-local"
                          className="form-input"
                          required
                          value={newDeadline}
                          onChange={e => setNewDeadline(e.target.value)}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Instructions / Tutoring Details</label>
                        <textarea
                          className="form-textarea"
                          placeholder="Detail the exact concepts or instructions you need help with..."
                          value={newInst}
                          onChange={e => setNewInst(e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">General Description</label>
                        <textarea
                          className="form-textarea"
                          placeholder="Brief overview..."
                          value={newDesc}
                          onChange={e => setNewDesc(e.target.value)}
                        />
                      </div>
                    </div>

                    <button type="submit" className="btn btn-primary">
                      Submit Request Details
                    </button>
                  </form>
                </div>
              )}

          {/* VIEW: EXPERTS LIST (ADMIN ONLY) */}
          {currentView === 'experts' && !activeAssignment && user?.role === 'ADMIN' && (
            <AdminExperts
              apiBase={API_BASE}
              headers={headers}
              getStatusLabel={getStatusLabel}
              onOpenAssignmentWorkspace={handleOpenWorkspace}
              onRefreshGlobal={async () => {
                await fetchExperts();
                await fetchAssignments();
              }}
              showToast={(message, type = 'success') => {
                setPaymentToast({
                  title: type === 'error' ? 'Action Failed' : 'Success',
                  message
                });
                setTimeout(() => setPaymentToast(null), 4000);
              }}
            />
          )}
          {false && currentView === 'experts' && !activeAssignment && user.role === 'ADMIN' && (
            <div className="glass-panel" style={{ padding: '1.5rem 1.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '1rem', flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '600', margin: 0 }}>Academic Experts Registry</h3>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setNewExpertForm({ name: '', email: '', password: '' });
                    setCreateExpertError('');
                    setShowCreateExpertModal(true);
                  }}
                >
                  + Create Expert
                </button>
              </div>
              <div className="table-container">
                <table className="premium-table">
                  <thead>
                    <tr>
                      <th>Expert Name</th>
                      <th>Email</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expertsList.map(exp => (
                      <tr key={exp.id}>
                        <td style={{ fontWeight: '600' }}>{exp.name}</td>
                        <td>{exp.email}</td>
                        <td>
                          <span className={`badge ${exp.active === false ? 'badge-danger' : 'badge-success'}`} style={{ fontWeight: '600', fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}>
                            {exp.active === false ? 'INACTIVE' : 'ACTIVE'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '0.4rem', alignItems: 'center' }}>
                            <button
                              type="button"
                              className="btn btn-secondary"
                              style={{ padding: '0.28rem 0.6rem', fontSize: '0.74rem' }}
                              onClick={() => setConfirmStudentAction({ type: 'toggle', student: exp })}
                            >
                              {exp.active === false ? 'Activate' : 'Deactivate'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary"
                              style={{ padding: '0.28rem 0.6rem', fontSize: '0.74rem' }}
                              onClick={() => setEditingStudent({ id: exp.id, name: exp.name || '', email: exp.email || '' })}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary"
                              style={{ padding: '0.28rem 0.6rem', fontSize: '0.74rem', color: 'var(--accent-danger)' }}
                              onClick={() => setConfirmStudentAction({ type: 'delete', student: exp })}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {showCreateExpertModal && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.5)',
                backdropFilter: 'blur(4px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1rem',
                zIndex: 1000
              }}
            >
              <div className="glass-panel" style={{ width: '100%', maxWidth: '420px', padding: '1.75rem', background: '#fff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '700', margin: 0 }}>Create Expert Account</h3>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '0.25rem 0.6rem', fontSize: '0.8rem' }}
                    disabled={creatingExpert}
                    onClick={() => setShowCreateExpertModal(false)}
                  >
                    ✕
                  </button>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const trimmedName = newExpertForm.name.trim();
                    const trimmedEmail = newExpertForm.email.trim();
                    const pwd = newExpertForm.password;

                    if (trimmedName.length < 2) {
                      setCreateExpertError('Expert name must be at least 2 characters.');
                      return;
                    }
                    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
                      setCreateExpertError('Please enter a valid email address.');
                      return;
                    }
                    if (pwd.length < 6) {
                      setCreateExpertError('Password must be at least 6 characters.');
                      return;
                    }

                    setCreateExpertError('');
                    setCreatingExpert(true);
                    try {
                      const res = await fetch(`${API_BASE}/auth/register`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          name: trimmedName,
                          email: trimmedEmail,
                          password: pwd,
                          role: 'EXPERT'
                        })
                      });
                      const data = await res.json().catch(() => ({}));
                      if (!res.ok) {
                        setCreateExpertError(data.message || data.error || 'Failed to create expert.');
                        return;
                      }
                      const expRes = await fetch(`${API_BASE}/users/experts`, {
                        headers: { Authorization: `Bearer ${token}` }
                      });
                      if (expRes.ok) {
                        const expData = await expRes.json();
                        setExpertsList(expData);
                      }
                      setShowCreateExpertModal(false);
                    } catch (err) {
                      setCreateExpertError('Network error while creating expert.');
                    } finally {
                      setCreatingExpert(false);
                    }
                  }}
                >
                  <div className="form-group">
                    <label className="form-label">Expert Name</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Dr. Neha Kapoor"
                      value={newExpertForm.name}
                      disabled={creatingExpert}
                      onChange={e => setNewExpertForm({ ...newExpertForm, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input
                      type="email"
                      className="form-input"
                      placeholder="expert@avoverseas.com"
                      value={newExpertForm.email}
                      disabled={creatingExpert}
                      onChange={e => setNewExpertForm({ ...newExpertForm, email: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Password</label>
                    <input
                      type="password"
                      className="form-input"
                      placeholder="Minimum 6 characters"
                      value={newExpertForm.password}
                      disabled={creatingExpert}
                      onChange={e => setNewExpertForm({ ...newExpertForm, password: e.target.value })}
                      required
                    />
                  </div>

                  {createExpertError && (
                    <div style={{ color: 'var(--accent-danger)', fontSize: '0.84rem', marginBottom: '0.85rem' }}>
                      {createExpertError}
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '1rem' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={creatingExpert}
                      onClick={() => setShowCreateExpertModal(false)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={creatingExpert}>
                      {creatingExpert ? 'Creating...' : 'Create Expert'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* VIEW: STUDENT DIRECTORY (ADMIN ONLY) */}
          {currentView === 'students' && !activeAssignment && user?.role === 'ADMIN' && (
            <AdminStudents
              apiBase={API_BASE}
              headers={headers}
              getStatusLabel={getStatusLabel}
              onOpenAssignmentWorkspace={handleOpenWorkspace}
              onRefreshGlobal={async () => {
                await fetchStudents();
                await fetchAssignments();
              }}
              showToast={(message, type = 'success') => {
                setPaymentToast({
                  title: type === 'error' ? 'Action Failed' : 'Success',
                  message
                });
                setTimeout(() => setPaymentToast(null), 4000);
              }}
            />
          )}
          {false && currentView === 'students' && !activeAssignment && user?.role === 'ADMIN' && (
            <div className="glass-panel" style={{ padding: '1.75rem 2rem' }}>
              {/* Header & Clean Search Toolbar */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
                      Students Registry
                    </h3>
                    <span className="badge badge-success" style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem', fontWeight: '700' }}>
                      🎓 {Array.isArray(studentsList) ? studentsList.length : 0} Registered Till Date
                    </span>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem', margin: 0 }}>
                    Active directory of registered student profiles, enrollment timestamps, and tutoring order history.
                  </p>
                </div>

                {/* Compact Search Input */}
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="🔍 Search by name, email, or ID..."
                    value={studentSearchQuery}
                    onChange={e => setStudentSearchQuery(e.target.value)}
                    style={{ width: '280px', padding: '0.45rem 0.85rem', fontSize: '0.82rem', borderRadius: 'var(--radius-md)' }}
                  />
                  {studentSearchQuery && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ padding: '0.45rem 0.75rem', fontSize: '0.8rem' }}
                      onClick={() => setStudentSearchQuery('')}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Compact Stat Cards Row (Height & Size Reduced) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.65rem', marginBottom: '1rem' }}>
                <div className="metric-card" style={{ padding: '0.65rem 0.85rem', background: '#ffffff', borderLeft: '3px solid var(--accent-primary)', minHeight: 'auto' }}>
                  <span className="metric-label" style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Total Students</span>
                  <span className="metric-value" style={{ fontSize: '1.2rem', color: 'var(--accent-primary)', fontWeight: '800', marginTop: '0.15rem' }}>
                    {Array.isArray(studentsList) ? studentsList.length : 0}
                  </span>
                  <span className="metric-desc" style={{ fontSize: '0.66rem', marginTop: '0.1rem' }}>Registered accounts</span>
                </div>

                <div className="metric-card" style={{ padding: '0.65rem 0.85rem', background: '#ffffff', borderLeft: '3px solid #10b981', minHeight: 'auto' }}>
                  <span className="metric-label" style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Total Orders Placed</span>
                  <span className="metric-value" style={{ fontSize: '1.2rem', color: '#059669', fontWeight: '800', marginTop: '0.15rem' }}>
                    {Array.isArray(studentsList) ? studentsList.reduce((sum, s) => sum + (s.totalOrders || 0), 0) : 0}
                  </span>
                  <span className="metric-desc" style={{ fontSize: '0.66rem', marginTop: '0.1rem' }}>Across all student profiles</span>
                </div>

                <div className="metric-card" style={{ padding: '0.65rem 0.85rem', background: '#ffffff', borderLeft: '3px solid #f59e0b', minHeight: 'auto' }}>
                  <span className="metric-label" style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Active Workspaces</span>
                  <span className="metric-value" style={{ fontSize: '1.2rem', color: '#d97706', fontWeight: '800', marginTop: '0.15rem' }}>
                    {Array.isArray(studentsList) ? studentsList.reduce((sum, s) => sum + (s.activeOrders || 0), 0) : 0}
                  </span>
                  <span className="metric-desc" style={{ fontSize: '0.66rem', marginTop: '0.1rem' }}>In-progress tutoring orders</span>
                </div>
              </div>

              {/* Students Registry Table */}
              <div className="table-container" style={{ border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-md)', background: '#ffffff' }}>
                <table className="premium-table" style={{ margin: 0 }}>
                  <thead>
                    <tr>
                      <th style={{ padding: '0.65rem 1rem' }}>Student Profile</th>
                      <th style={{ padding: '0.65rem 1rem' }}>Email Address</th>
                      <th style={{ padding: '0.65rem 1rem' }}>Registered Till Date</th>
                      <th style={{ padding: '0.65rem 1rem', textAlign: 'center' }}>Total Orders</th>
                      <th style={{ padding: '0.65rem 1rem', textAlign: 'center' }}>Active Projects</th>
                      <th style={{ padding: '0.65rem 1rem', textAlign: 'center' }}>Account Status</th>
                      <th style={{ padding: '0.65rem 1rem', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(Array.isArray(studentsList) ? studentsList : [])
                      .filter(s =>
                        (s?.name || '').toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
                        (s?.email || '').toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
                        (s?.id || '').toLowerCase().includes(studentSearchQuery.toLowerCase())
                      )
                      .map(s => (
                        <tr key={s.id || s.email} style={{ transition: 'background 0.15s ease' }}>
                          <td style={{ padding: '0.65rem 1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                              <div className="user-avatar-circle" style={{ width: '30px', height: '30px', fontSize: '0.72rem', fontWeight: '700' }}>
                                {s?.name ? s.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'ST'}
                              </div>
                              <div>
                                <div style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '0.84rem' }}>
                                  {s?.name || 'Student'}
                                </div>
                                <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                                  ID: {s?.id ? (s.id.length > 8 ? s.id.slice(0, 8) + '...' : s.id) : 'ST-USER'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: '0.65rem 1rem', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                            {s?.email}
                          </td>
                          <td style={{ padding: '0.65rem 1rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            {localizeTime(s?.createdAt)}
                          </td>
                          <td style={{ padding: '0.65rem 1rem', textAlign: 'center' }}>
                            <span className="badge badge-info" style={{ fontWeight: '600', fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}>
                              {s?.totalOrders || 0} orders
                            </span>
                          </td>
                          <td style={{ padding: '0.65rem 1rem', textAlign: 'center' }}>
                            {(s?.activeOrders || 0) > 0 ? (
                              <span className="badge badge-pending" style={{ fontWeight: '600', fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}>
                                {s.activeOrders} active
                              </span>
                            ) : (
                              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>None</span>
                            )}
                          </td>
                          <td style={{ padding: '0.65rem 1rem', textAlign: 'center' }}>
                            <span className={`badge ${s.active === false ? 'badge-danger' : 'badge-success'}`} style={{ fontWeight: '600', fontSize: '0.7rem', padding: '0.15rem 0.45rem' }}>
                              {s.active === false ? 'INACTIVE' : 'ACTIVE'}
                            </span>
                          </td>
                          <td style={{ padding: '0.65rem 1rem', textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '0.4rem', alignItems: 'center' }}>
                              <button
                                type="button"
                                className="btn btn-secondary"
                                style={{ padding: '0.28rem 0.6rem', fontSize: '0.74rem' }}
                                onClick={() => setConfirmStudentAction({ type: 'toggle', student: s })}
                              >
                                {s.active === false ? 'Activate' : 'Deactivate'}
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary"
                                style={{ padding: '0.28rem 0.6rem', fontSize: '0.74rem' }}
                                onClick={() => setEditingStudent({ id: s.id, name: s.name || '', email: s.email || '' })}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary"
                                style={{ padding: '0.28rem 0.6rem', fontSize: '0.74rem', color: 'var(--accent-danger)' }}
                                onClick={() => setConfirmStudentAction({ type: 'delete', student: s })}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    {(Array.isArray(studentsList) ? studentsList : []).filter(s =>
                      (s?.name || '').toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
                      (s?.email || '').toLowerCase().includes(studentSearchQuery.toLowerCase())
                    ).length === 0 && (
                        <tr>
                          <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                            No registered students found matching your search.
                          </td>
                        </tr>
                      )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {confirmStudentAction && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.5)',
                backdropFilter: 'blur(4px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1rem',
                zIndex: 1000
              }}
            >
              <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '1.75rem', background: '#fff' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '0.6rem' }}>
                  {confirmStudentAction.type === 'delete'
                    ? 'Delete Student Account'
                    : (confirmStudentAction.student.active === false ? 'Activate Student Account' : 'Deactivate Student Account')}
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                  {confirmStudentAction.type === 'delete'
                    ? `Are you sure you want to permanently delete ${confirmStudentAction.student.name}?`
                    : `Are you sure you want to ${confirmStudentAction.student.active === false ? 'activate' : 'deactivate'} ${confirmStudentAction.student.name}?`}
                </p>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setConfirmStudentAction(null)}>
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={confirmStudentAction.type === 'delete' ? { background: 'var(--accent-danger)', borderColor: 'var(--accent-danger)' } : {}}
                    onClick={async () => {
                      const s = confirmStudentAction.student;
                      if (confirmStudentAction.type === 'delete') {
                        const res = await fetch(`${API_BASE}/users/students/${s.id}`, {
                          method: 'DELETE',
                          headers: headers()
                        });
                        if (res.ok) {
                          setStudentsList(prev => prev.filter(st => st.id !== s.id));
                          setExpertsList(prev => prev.filter(ex => ex.id !== s.id));
                          fetchExperts();
                        }
                      } else {
                        const nextActive = s.active === false;
                        const res = await fetch(`${API_BASE}/users/students/${s.id}/status`, {
                          method: 'PUT',
                          headers: headers(),
                          body: JSON.stringify({ active: nextActive })
                        });
                        if (res.ok) {
                          setStudentsList(prev => prev.map(st => st.id === s.id ? { ...st, active: nextActive } : st));
                          setExpertsList(prev => prev.map(ex => ex.id === s.id ? { ...ex, active: nextActive } : ex));
                          fetchStudents();
                          fetchExperts();
                        } else {
                          alert(`Failed to update status (${res.status}). Make sure the backend is restarted.`);
                        }
                      }
                      setConfirmStudentAction(null);
                    }}
                  >
                    Confirm
                  </button>
                </div>
              </div>
            </div>
          )}

          {editingStudent && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.5)',
                backdropFilter: 'blur(4px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1rem',
                zIndex: 1000
              }}
            >
              <div className="glass-panel" style={{ width: '100%', maxWidth: '420px', padding: '1.75rem', background: '#fff' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1rem' }}>Edit Student</h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await fetch(`${API_BASE}/users/students/${editingStudent.id}`, {
                      method: 'PUT',
                      headers: headers(),
                      body: JSON.stringify({ name: editingStudent.name, email: editingStudent.email })
                    });
                    if (res.ok) {
                      setStudentsList(prev => prev.map(st => st.id === editingStudent.id ? { ...st, name: editingStudent.name, email: editingStudent.email } : st));
                      setExpertsList(prev => prev.map(ex => ex.id === editingStudent.id ? { ...ex, name: editingStudent.name, email: editingStudent.email } : ex));
                      setEditingStudent(null);
                    }
                  }}
                >
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      className="form-input"
                      required
                      value={editingStudent.name}
                      onChange={e => setEditingStudent({ ...editingStudent, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input
                      type="email"
                      className="form-input"
                      required
                      value={editingStudent.email}
                      onChange={e => setEditingStudent({ ...editingStudent, email: e.target.value })}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '1rem' }}>
                    <button type="button" className="btn btn-secondary" onClick={() => setEditingStudent(null)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary">
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
          {currentView === 'payments' && !activeAssignment && (
            <div className="glass-panel" style={{ padding: '1.75rem 2rem' }}>
              {user.role === 'STUDENT' ? (
                <div>
                  {/* Student Track Record Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <h3 style={{ fontSize: '1.3rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
                          My Course Payments & Financial Track Record
                        </h3>
                        <span className="badge badge-success" style={{ fontSize: '0.78rem', padding: '0.3rem 0.7rem', fontWeight: '700' }}>
                          🎓 Total Paid: ${(Array.isArray(paymentsList) ? paymentsList : []).reduce((sum, p) => sum + (Number(p.amount) || 0), 0).toFixed(2)} USD
                        </span>
                      </div>
                      <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.35rem', margin: 0 }}>
                        Track record of your academic tuition paid till course completion, upcoming milestones, and verified receipts.
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
                        onClick={() => { fetchPayments(); fetchAssignments(); }}
                      >
                        🔄 Refresh Ledger
                      </button>
                    </div>
                  </div>

                  {/* 4 Financial KPI Stat Cards for Student */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', marginBottom: '1.75rem' }}>
                    <div className="metric-card" style={{ padding: '0.85rem 1rem', background: '#ffffff', borderLeft: '3px solid #10b981', minHeight: 'auto' }}>
                      <span className="metric-label" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Total Tuition Paid</span>
                      <span className="metric-value" style={{ fontSize: '1.35rem', color: '#059669', fontWeight: '800', marginTop: '0.2rem' }}>
                        ${(Array.isArray(paymentsList) ? paymentsList : []).reduce((sum, p) => sum + (Number(p.amount) || 0), 0).toFixed(2)} USD
                      </span>
                      <span className="metric-desc" style={{ fontSize: '0.7rem', marginTop: '0.15rem' }}>Gross amount paid across courses</span>
                    </div>

                    <div className="metric-card" style={{ padding: '0.85rem 1rem', background: '#ffffff', borderLeft: '3px solid var(--accent-primary)', minHeight: 'auto' }}>
                      <span className="metric-label" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Enrolled Courses</span>
                      <span className="metric-value" style={{ fontSize: '1.35rem', color: 'var(--accent-primary)', fontWeight: '800', marginTop: '0.2rem' }}>
                        {assignments.length} Courses
                      </span>
                      <span className="metric-desc" style={{ fontSize: '0.7rem', marginTop: '0.15rem' }}>Active & past tutoring cases</span>
                    </div>

                    <div className="metric-card" style={{ padding: '0.85rem 1rem', background: '#ffffff', borderLeft: '3px solid #6366f1', minHeight: 'auto' }}>
                      <span className="metric-label" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Fully Paid Courses</span>
                      <span className="metric-value" style={{ fontSize: '1.35rem', color: '#4f46e5', fontWeight: '800', marginTop: '0.2rem' }}>
                        {assignments.filter(a => a.paymentPercentage >= 100 || Number(a.paidAmount) >= 300 || ['COMPLETED', 'CLOSED'].includes(a.status)).length} Courses
                      </span>
                      <span className="metric-desc" style={{ fontSize: '0.7rem', marginTop: '0.15rem' }}>Paid 100% till course completion</span>
                    </div>

                    <div className="metric-card" style={{ padding: '0.85rem 1rem', background: '#ffffff', borderLeft: '3px solid #f59e0b', minHeight: 'auto' }}>
                      <span className="metric-label" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Pending Balance Orders</span>
                      <span className="metric-value" style={{ fontSize: '1.35rem', color: '#d97706', fontWeight: '800', marginTop: '0.2rem' }}>
                        {assignments.filter(a => a.status === 'PENDING_PAYMENT').length} Courses
                      </span>
                      <span className="metric-desc" style={{ fontSize: '0.7rem', marginTop: '0.15rem' }}>Awaiting initial deposit or balance</span>
                    </div>
                  </div>

                  {/* COURSE-BY-COURSE PAYMENT TRACK RECORD TABLE */}
                  <div style={{ marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                      <div>
                        <h4 style={{ fontSize: '1.05rem', fontWeight: '700', margin: 0, color: 'var(--text-primary)' }}>
                          📊 Course-by-Course Payment Track Record
                        </h4>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '0.2rem 0 0 0' }}>
                          How much you have paid till the end of each course, remaining balance, and completion milestone.
                        </p>
                      </div>
                      <span className="badge badge-info" style={{ fontSize: '0.75rem', fontWeight: '600' }}>
                        {assignments.length} Courses Listed
                      </span>
                    </div>

                    <div className="table-container" style={{ border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-md)', background: '#ffffff', overflow: 'hidden' }}>
                      <table className="premium-table" style={{ margin: 0, width: '100%' }}>
                        <thead>
                          <tr>
                            <th style={{ padding: '0.85rem 1.25rem' }}>Course / Topic</th>
                            <th style={{ padding: '0.85rem 1.25rem' }}>University</th>
                            <th style={{ padding: '0.85rem 1.25rem', textAlign: 'right' }}>Course Estimate</th>
                            <th style={{ padding: '0.85rem 1.25rem', textAlign: 'right' }}>Paid Till Date</th>
                            <th style={{ padding: '0.85rem 1.25rem', width: '230px' }}>Payment Track & Progress</th>
                            <th style={{ padding: '0.85rem 1.25rem', textAlign: 'center', width: '130px' }}>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {assignments.map(a => {
                            const paid = Number(a.paidAmount || 0);
                            const estFee = a.paymentPercentage >= 100 || paid >= 300 ? (paid > 0 ? paid : 300) : (paid > 0 ? paid * 2 : 300);
                            const pct = a.paymentPercentage || (paid >= estFee && estFee > 0 ? 100 : (paid > 0 ? 50 : 0));
                            const isFullyPaid = pct >= 100 || a.status === 'COMPLETED' || a.status === 'CLOSED';
                            const remaining = Math.max(0, estFee - paid);

                            return (
                              <tr key={a.id}>
                                <td style={{ padding: '0.85rem 1.25rem' }}>
                                  <div style={{ fontWeight: '700', fontSize: '0.88rem', color: 'var(--text-primary)' }}>{a.title}</div>
                                  <span className="badge badge-info" style={{ fontSize: '0.68rem', marginTop: '0.2rem' }}>{a.subject}</span>
                                </td>
                                <td style={{ padding: '0.85rem 1.25rem' }}>
                                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                                    🏛️ {a.universityName || 'Not Specified'}
                                  </span>
                                </td>
                                <td style={{ padding: '0.85rem 1.25rem', textAlign: 'right' }}>
                                  <span style={{ fontWeight: '600', fontSize: '0.88rem' }}>${estFee.toFixed(2)} USD</span>
                                </td>
                                <td style={{ padding: '0.85rem 1.25rem', textAlign: 'right' }}>
                                  <span style={{ fontWeight: '800', color: '#059669', fontSize: '0.95rem' }}>
                                    ${paid.toFixed(2)} USD
                                  </span>
                                </td>
                                <td style={{ padding: '0.85rem 1.25rem' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                                    <span style={{ fontSize: '0.72rem', fontWeight: '700', color: isFullyPaid ? '#059669' : pct > 0 ? '#4f46e5' : '#d97706' }}>
                                      {isFullyPaid ? '✓ 100% Paid (Course End)' : pct > 0 ? `⏳ ${pct}% Paid (Milestone)` : '⚠️ 0% Paid (Due)'}
                                    </span>
                                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                      {isFullyPaid ? 'Cleared' : `$${remaining.toFixed(2)} due`}
                                    </span>
                                  </div>
                                  <div style={{ width: '100%', height: '7px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                                    <div style={{ width: `${Math.min(pct, 100)}%`, height: '100%', background: isFullyPaid ? '#10b981' : pct > 0 ? 'var(--accent-primary)' : '#f59e0b', borderRadius: '4px', transition: 'width 0.4s ease' }} />
                                  </div>
                                </td>
                                <td style={{ padding: '0.85rem 1.25rem', textAlign: 'center' }}>
                                  {!isFullyPaid && a.status === 'PENDING_PAYMENT' ? (
                                    <button
                                      type="button"
                                      className="btn btn-primary"
                                      style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem', fontWeight: '600' }}
                                      onClick={() => handlePayAssignment(a.id, 150.00)}
                                    >
                                      Pay $150
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      className="btn btn-secondary"
                                      style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
                                      onClick={() => handleOpenWorkspace(a)}
                                    >
                                      Workspace
                                    </button>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                          {assignments.length === 0 && (
                            <tr>
                              <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                                No courses registered yet. Submit a new assignment to get started!
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* VERIFIED PAYMENT RECEIPTS LEDGER FOR STUDENT */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.85rem' }}>
                      <div>
                        <h4 style={{ fontSize: '1.05rem', fontWeight: '700', margin: 0, color: 'var(--text-primary)' }}>
                          🧾 Verified Razorpay Payment Receipts & History
                        </h4>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '0.2rem 0 0 0' }}>
                          Official transaction receipts with verified signature and payment IDs.
                        </p>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="🔍 Search receipt, course, Txn..."
                          value={paymentSearchQuery}
                          onChange={e => setPaymentSearchQuery(e.target.value)}
                          style={{ width: '210px', padding: '0.4rem 0.7rem', fontSize: '0.8rem', borderRadius: 'var(--radius-md)' }}
                        />
                        <select
                          className="form-input"
                          value={paymentStatusFilter}
                          onChange={e => setPaymentStatusFilter(e.target.value)}
                          style={{ width: '120px', padding: '0.4rem 0.6rem', fontSize: '0.8rem', borderRadius: 'var(--radius-md)' }}
                        >
                          <option value="ALL">All Statuses</option>
                          <option value="PAID">✓ Paid</option>
                          <option value="PENDING">⏳ Pending</option>
                        </select>
                      </div>
                    </div>

                    <div className="table-container" style={{ border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-md)', background: '#ffffff', overflow: 'hidden' }}>
                      <table className="premium-table" style={{ margin: 0, width: '100%' }}>
                        <thead>
                          <tr>
                            <th style={{ padding: '0.8rem 1.25rem' }}>Date & Time</th>
                            <th style={{ padding: '0.8rem 1.25rem' }}>Course / Assignment</th>
                            <th style={{ padding: '0.8rem 1.25rem' }}>Transaction ID</th>
                            <th style={{ padding: '0.8rem 1.25rem', textAlign: 'right' }}>Amount Paid</th>
                            <th style={{ padding: '0.8rem 1.25rem', textAlign: 'center' }}>Milestone / Status</th>
                            <th style={{ padding: '0.8rem 1.25rem', textAlign: 'center', width: '120px' }}>Receipt</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(Array.isArray(paymentsList) ? paymentsList : [])
                            .filter(p => {
                              const q = paymentSearchQuery.toLowerCase();
                              const matchQuery = !q ||
                                (p?.assignmentTitle || '').toLowerCase().includes(q) ||
                                (p?.subject || '').toLowerCase().includes(q) ||
                                (p?.providerPaymentId || '').toLowerCase().includes(q);
                              const matchStatus = paymentStatusFilter === 'ALL' || (p?.status || 'PAID') === paymentStatusFilter;
                              return matchQuery && matchStatus;
                            })
                            .map(p => (
                              <tr key={p.id || p.providerPaymentId}>
                                <td style={{ padding: '0.8rem 1.25rem', fontSize: '0.84rem' }}>
                                  📅 {localizeTime(p.createdAt)}
                                </td>
                                <td style={{ padding: '0.8rem 1.25rem', maxWidth: '300px' }}>
                                  <div style={{ fontWeight: '700', fontSize: '0.86rem', color: 'var(--text-primary)' }}>
                                    {p?.assignmentTitle || p?.subject || 'Mentorship Order'}
                                  </div>
                                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                    🏛️ {p?.universityName || 'Not Specified'} • {p?.subject || 'Academic'}
                                  </div>
                                </td>
                                <td style={{ padding: '0.8rem 1.25rem' }}>
                                  <code style={{ fontSize: '0.76rem', background: '#f1f5f9', padding: '0.2rem 0.4rem', borderRadius: '4px' }}>
                                    {p?.providerPaymentId || p?.orderId || 'TXN_LOCAL'}
                                  </code>
                                </td>
                                <td style={{ padding: '0.8rem 1.25rem', textAlign: 'right' }}>
                                  <span style={{ fontWeight: '800', color: '#059669', fontSize: '0.95rem' }}>
                                    ${Number(p?.amount || 0).toFixed(2)} {p?.currency || 'USD'}
                                  </span>
                                </td>
                                <td style={{ padding: '0.8rem 1.25rem', textAlign: 'center' }}>
                                  <span className="badge badge-success" style={{ fontSize: '0.75rem' }}>
                                    ✓ {p?.status || 'PAID'} ({p?.milestone || `${p?.paymentPercentage || 100}% Paid`})
                                  </span>
                                </td>
                                <td style={{ padding: '0.8rem 1.25rem', textAlign: 'center' }}>
                                  <button
                                    type="button"
                                    className="btn btn-secondary"
                                    style={{ fontSize: '0.76rem', padding: '0.3rem 0.65rem', fontWeight: '600' }}
                                    onClick={() => setSelectedPayment(p)}
                                  >
                                    View Receipt
                                  </button>
                                </td>
                              </tr>
                            ))}
                          {(Array.isArray(paymentsList) ? paymentsList : []).length === 0 && (
                            <tr>
                              <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                                No verified payments recorded yet.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  {/* Compact Header & Filter Toolbar Aligned */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
                          Student Payments Directory
                        </h3>
                        <span className="badge badge-success" style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem', fontWeight: '700' }}>
                          💳 {new Set((Array.isArray(paymentsList) ? paymentsList : []).map(p => p.studentId || p.studentEmail)).size} Students Paid Till Date
                        </span>
                      </div>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem', margin: 0 }}>
                        Verified student deposits, transaction ledger, and payment receipts received via Razorpay.
                      </p>
                    </div>

                    {/* Compact Toolbar with Search, Status & Date Filters */}
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="🔍 Search student, course, Txn ID..."
                        value={paymentSearchQuery}
                        onChange={e => setPaymentSearchQuery(e.target.value)}
                        style={{ width: '220px', padding: '0.45rem 0.75rem', fontSize: '0.82rem', borderRadius: 'var(--radius-md)' }}
                      />

                      <select
                        className="form-input"
                        value={paymentStatusFilter}
                        onChange={e => setPaymentStatusFilter(e.target.value)}
                        style={{ width: '130px', padding: '0.45rem 0.6rem', fontSize: '0.82rem', borderRadius: 'var(--radius-md)' }}
                      >
                        <option value="ALL">All Statuses</option>
                        <option value="PAID">✓ Paid</option>
                        <option value="PENDING">⏳ Pending</option>
                      </select>

                      <select
                        className="form-input"
                        value={paymentDateFilter}
                        onChange={e => setPaymentDateFilter(e.target.value)}
                        style={{ width: '120px', padding: '0.45rem 0.6rem', fontSize: '0.82rem', borderRadius: 'var(--radius-md)' }}
                      >
                        <option value="ALL">All Time</option>
                        <option value="TODAY">Today</option>
                        <option value="WEEK">Last 7 Days</option>
                        <option value="MONTH">Last 30 Days</option>
                      </select>

                      {(paymentSearchQuery || paymentStatusFilter !== 'ALL' || paymentDateFilter !== 'ALL') && (
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '0.45rem 0.75rem', fontSize: '0.8rem' }}
                          onClick={() => {
                            setPaymentSearchQuery('');
                            setPaymentStatusFilter('ALL');
                            setPaymentDateFilter('ALL');
                          }}
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 4 Compact Stat Cards (Height & Size Reduced, Zero Redundancy) */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.65rem', marginBottom: '1rem' }}>
                    <div className="metric-card" style={{ padding: '0.65rem 0.85rem', background: '#ffffff', borderLeft: '3px solid #10b981', minHeight: 'auto' }}>
                      <span className="metric-label" style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Students Paid</span>
                      <span className="metric-value" style={{ fontSize: '1.2rem', color: '#059669', fontWeight: '800', marginTop: '0.15rem' }}>
                        {new Set((Array.isArray(paymentsList) ? paymentsList : []).map(p => p.studentId || p.studentEmail)).size} Students
                      </span>
                      <span className="metric-desc" style={{ fontSize: '0.66rem', marginTop: '0.1rem' }}>Distinct paying accounts</span>
                    </div>

                    <div className="metric-card" style={{ padding: '0.65rem 0.85rem', background: '#ffffff', borderLeft: '3px solid var(--accent-primary)', minHeight: 'auto' }}>
                      <span className="metric-label" style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Total Revenue</span>
                      <span className="metric-value" style={{ fontSize: '1.2rem', color: 'var(--accent-primary)', fontWeight: '800', marginTop: '0.15rem' }}>
                        ${(Array.isArray(paymentsList) ? paymentsList : []).reduce((sum, p) => sum + (Number(p.amount) || 0), 0).toFixed(2)} USD
                      </span>
                      <span className="metric-desc" style={{ fontSize: '0.66rem', marginTop: '0.1rem' }}>Gross tutoring deposits</span>
                    </div>

                    <div className="metric-card" style={{ padding: '0.65rem 0.85rem', background: '#ffffff', borderLeft: '3px solid #6366f1', minHeight: 'auto' }}>
                      <span className="metric-label" style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Average Order Value</span>
                      <span className="metric-value" style={{ fontSize: '1.2rem', color: '#4f46e5', fontWeight: '800', marginTop: '0.15rem' }}>
                        ${(Array.isArray(paymentsList) ? paymentsList : []).length > 0
                          ? ((Array.isArray(paymentsList) ? paymentsList : []).reduce((sum, p) => sum + (Number(p.amount) || 0), 0) / paymentsList.length).toFixed(2)
                          : '0.00'} USD
                      </span>
                      <span className="metric-desc" style={{ fontSize: '0.66rem', marginTop: '0.1rem' }}>Average per booking</span>
                    </div>

                    <div className="metric-card" style={{ padding: '0.65rem 0.85rem', background: '#ffffff', borderLeft: '3px solid #f59e0b', minHeight: 'auto' }}>
                      <span className="metric-label" style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Pending Payments</span>
                      <span className="metric-value" style={{ fontSize: '1.2rem', color: '#d97706', fontWeight: '800', marginTop: '0.15rem' }}>
                        {(Array.isArray(assignments) ? assignments : []).filter(a => a.status === 'PENDING_PAYMENT').length} Orders
                      </span>
                      <span className="metric-desc" style={{ fontSize: '0.66rem', marginTop: '0.1rem' }}>Awaiting checkout</span>
                    </div>
                  </div>

                  {/* Minimal & Professional Payment Transactions Table (4 Columns Only) */}
                  <div className="table-container" style={{ border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-md)', background: '#ffffff' }}>
                    <table className="premium-table" style={{ margin: 0, width: '100%' }}>
                      <thead>
                        <tr>
                          <th style={{ padding: '0.8rem 1.25rem' }}>Student</th>
                          <th style={{ padding: '0.8rem 1.25rem' }}>Course / Assignment</th>
                          <th style={{ padding: '0.8rem 1.25rem', textAlign: 'right' }}>Amount Paid</th>
                          <th style={{ padding: '0.8rem 1.25rem', textAlign: 'center', width: '140px' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(Array.isArray(paymentsList) ? paymentsList : [])
                          .filter(p => {
                            const q = paymentSearchQuery.toLowerCase();
                            const matchQuery = !q ||
                              (p?.studentName || '').toLowerCase().includes(q) ||
                              (p?.studentEmail || '').toLowerCase().includes(q) ||
                              (p?.assignmentTitle || '').toLowerCase().includes(q) ||
                              (p?.subject || '').toLowerCase().includes(q) ||
                              (p?.providerPaymentId || '').toLowerCase().includes(q);

                            const matchStatus = paymentStatusFilter === 'ALL' || (p?.status || 'PAID') === paymentStatusFilter;

                            let matchDate = true;
                            if (paymentDateFilter !== 'ALL' && p?.createdAt) {
                              const d = new Date(p.createdAt);
                              const now = new Date();
                              if (paymentDateFilter === 'TODAY') {
                                matchDate = d.toDateString() === now.toDateString();
                              } else if (paymentDateFilter === 'WEEK') {
                                matchDate = d >= new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                              } else if (paymentDateFilter === 'MONTH') {
                                matchDate = d >= new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                              }
                            }

                            return matchQuery && matchStatus && matchDate;
                          })
                          .map(p => (
                            <tr key={p.id || p.providerPaymentId} style={{ transition: 'background 0.15s ease' }}>
                              {/* 1. Student (Avatar + Name only) */}
                              <td style={{ padding: '0.8rem 1.25rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                                  <div className="user-avatar-circle" style={{ width: '30px', height: '30px', fontSize: '0.72rem', fontWeight: '700' }}>
                                    {p?.studentName ? p.studentName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'ST'}
                                  </div>
                                  <span style={{ fontWeight: '700', fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                                    {p?.studentName || 'Student'}
                                  </span>
                                </div>
                              </td>

                              {/* 2. Course / Assignment (Neatly truncated) */}
                              <td style={{ padding: '0.8rem 1.25rem', maxWidth: '340px' }}>
                                <div
                                  style={{
                                    fontWeight: '600',
                                    fontSize: '0.85rem',
                                    color: 'var(--text-primary)',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                  }}
                                  title={p?.assignmentTitle || p?.subject || 'Mentorship Order'}
                                >
                                  {p?.assignmentTitle || p?.subject || 'Mentorship Order'}
                                </div>
                              </td>

                              {/* 3. Amount Paid (Visually Prominent) */}
                              <td style={{ padding: '0.8rem 1.25rem', textAlign: 'right' }}>
                                <span style={{ fontWeight: '800', color: '#059669', fontSize: '0.92rem' }}>
                                  ${Number(p?.amount || 0).toFixed(0)} {p?.currency || 'USD'}
                                </span>
                              </td>

                              {/* 4. Action */}
                              <td style={{ padding: '0.8rem 1.25rem', textAlign: 'center' }}>
                                <button
                                  type="button"
                                  className="btn btn-secondary"
                                  style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem', fontWeight: '600' }}
                                  onClick={() => setSelectedPayment(p)}
                                >
                                  View Details
                                </button>
                              </td>
                            </tr>
                          ))}
                        {(Array.isArray(paymentsList) ? paymentsList : []).length === 0 && (
                          <tr>
                            <td colSpan="4" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                              No verified student payments recorded yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW: EXPERT PAYOUTS & COMPENSATION LEDGER (ADMIN ONLY) */}
          {currentView === 'payouts' && !activeAssignment && user?.role === 'ADMIN' && (
            <div className="glass-panel" style={{ padding: '1.75rem 2rem' }}>
              {/* Compact Header & Filter Toolbar Aligned */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
                      Expert Payouts & Compensation Ledger
                    </h3>
                    <span className="badge badge-info" style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem', fontWeight: '700' }}>
                      💰 Tutor Share Allocation
                    </span>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem', margin: 0 }}>
                    {user?.role === 'ADMIN'
                      ? 'Review expert tutor milestone deliverables, approve remuneration, and disburse final payouts.'
                      : 'Detailed ledger of your approved and released compensation for completed student mentoring assignments.'}
                  </p>
                </div>

                {/* Compact Toolbar with Search & Status Filter */}
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="🔍 Search payouts by expert, course, ID..."
                    value={payoutSearchQuery}
                    onChange={e => setPayoutSearchQuery(e.target.value)}
                    style={{ width: '240px', padding: '0.45rem 0.75rem', fontSize: '0.82rem', borderRadius: 'var(--radius-md)' }}
                  />

                  <select
                    className="form-input"
                    value={payoutStatusFilter}
                    onChange={e => setPayoutStatusFilter(e.target.value)}
                    style={{ width: '130px', padding: '0.45rem 0.6rem', fontSize: '0.82rem', borderRadius: 'var(--radius-md)' }}
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="RELEASED">✓ Released</option>
                    <option value="APPROVED">⏳ Approved</option>
                    <option value="PENDING">Pending</option>
                  </select>

                  {(payoutSearchQuery || payoutStatusFilter !== 'ALL') && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ padding: '0.45rem 0.75rem', fontSize: '0.8rem' }}
                      onClick={() => {
                        setPayoutSearchQuery('');
                        setPayoutStatusFilter('ALL');
                      }}
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>

              {/* 4 Compact Stat Cards (Height & Size Reduced) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.65rem', marginBottom: '1rem' }}>
                <div className="metric-card" style={{ padding: '0.65rem 0.85rem', background: '#ffffff', borderLeft: '3px solid #6366f1', minHeight: 'auto' }}>
                  <span className="metric-label" style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Expert Share Pool</span>
                  <span className="metric-value" style={{ fontSize: '1.2rem', color: '#4f46e5', fontWeight: '800', marginTop: '0.15rem' }}>
                    ${((Array.isArray(paymentsList) ? paymentsList : []).reduce((sum, p) => sum + (Number(p.amount) || 0), 0) * 0.70).toFixed(2)} USD
                  </span>
                  <span className="metric-desc" style={{ fontSize: '0.66rem', marginTop: '0.1rem' }}>Eligible mentor compensation</span>
                </div>

                <div className="metric-card" style={{ padding: '0.65rem 0.85rem', background: '#ffffff', borderLeft: '3px solid #10b981', minHeight: 'auto' }}>
                  <span className="metric-label" style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Disbursed / Released</span>
                  <span className="metric-value" style={{ fontSize: '1.2rem', color: '#059669', fontWeight: '800', marginTop: '0.15rem' }}>
                    ${(Array.isArray(payoutsList) ? payoutsList : []).filter(p => p.status === 'RELEASED').reduce((sum, p) => sum + (Number(p.amount) || 0), 0).toFixed(2)} USD
                  </span>
                  <span className="metric-desc" style={{ fontSize: '0.66rem', marginTop: '0.1rem' }}>Transferred to mentors</span>
                </div>

                <div className="metric-card" style={{ padding: '0.65rem 0.85rem', background: '#ffffff', borderLeft: '3px solid #f59e0b', minHeight: 'auto' }}>
                  <span className="metric-label" style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Approved in Escrow</span>
                  <span className="metric-value" style={{ fontSize: '1.2rem', color: '#d97706', fontWeight: '800', marginTop: '0.15rem' }}>
                    ${(Array.isArray(payoutsList) ? payoutsList : []).filter(p => p.status === 'APPROVED').reduce((sum, p) => sum + (Number(p.amount) || 0), 0).toFixed(2)} USD
                  </span>
                  <span className="metric-desc" style={{ fontSize: '0.66rem', marginTop: '0.1rem' }}>Awaiting release</span>
                </div>

                <div className="metric-card" style={{ padding: '0.65rem 0.85rem', background: '#ffffff', borderLeft: '3px solid var(--accent-primary)', minHeight: 'auto' }}>
                  <span className="metric-label" style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Total Payout Records</span>
                  <span className="metric-value" style={{ fontSize: '1.2rem', color: 'var(--accent-primary)', fontWeight: '800', marginTop: '0.15rem' }}>
                    {(Array.isArray(payoutsList) ? payoutsList : []).length} Records
                  </span>
                  <span className="metric-desc" style={{ fontSize: '0.66rem', marginTop: '0.1rem' }}>In compensation ledger</span>
                </div>
              </div>

              {/* Minimal & Professional Expert Payouts Table (Clean 5-Column Layout) */}
              <div className="table-container" style={{ border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-md)', background: '#ffffff' }}>
                <table className="premium-table" style={{ margin: 0, width: '100%' }}>
                  <thead>
                    <tr>
                      <th style={{ padding: '0.8rem 1.25rem' }}>Expert</th>
                      <th style={{ padding: '0.8rem 1.25rem' }}>Course / Assignment</th>
                      <th style={{ padding: '0.8rem 1.25rem', textAlign: 'right' }}>Payout Amount</th>
                      <th style={{ padding: '0.8rem 1.25rem', textAlign: 'center', width: '170px' }}>Payment Status</th>
                      <th style={{ padding: '0.8rem 1.25rem', textAlign: 'center', width: '130px' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(Array.isArray(payoutsList) ? payoutsList : [])
                      .filter(p => {
                        const q = payoutSearchQuery.toLowerCase();
                        const matchQuery = !q ||
                          (p?.expertName || '').toLowerCase().includes(q) ||
                          (p?.expertEmail || '').toLowerCase().includes(q) ||
                          (p?.assignmentTitle || '').toLowerCase().includes(q) ||
                          (p?.studentName || '').toLowerCase().includes(q) ||
                          (p?.id || '').toLowerCase().includes(q);

                        const matchStatus = payoutStatusFilter === 'ALL' || (p?.status || 'PENDING') === payoutStatusFilter;

                        return matchQuery && matchStatus;
                      })
                      .map(p => (
                        <tr key={p.id} style={{ transition: 'background 0.15s ease' }}>
                          {/* 1. Expert (clean without braces) */}
                          <td style={{ padding: '0.8rem 1.25rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                              <div className="user-avatar-circle" style={{ width: '30px', height: '30px', fontSize: '0.72rem', fontWeight: '700', background: '#6366f1' }}>
                                {p?.expertName ? p.expertName.replace(/\s*\([^)]*\)/g, '').trim().split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'EX'}
                              </div>
                              <span style={{ fontWeight: '700', fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                                {p?.expertName ? p.expertName.replace(/\s*\([^)]*\)/g, '').trim() : 'Expert Mentor'}
                              </span>
                            </div>
                          </td>

                          {/* 2. Course / Assignment (Neatly truncated) */}
                          <td style={{ padding: '0.8rem 1.25rem', maxWidth: '320px' }}>
                            <div
                              style={{
                                fontWeight: '600',
                                fontSize: '0.85rem',
                                color: 'var(--text-primary)',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}
                              title={p?.assignmentTitle || 'Mentoring Case'}
                            >
                              {p?.assignmentTitle || 'Mentoring Case'}
                            </div>
                          </td>

                          {/* 3. Payout Amount (70%) */}
                          <td style={{ padding: '0.8rem 1.25rem', textAlign: 'right' }}>
                            <span style={{ fontWeight: '800', color: '#4f46e5', fontSize: '0.92rem' }}>
                              ${Number(p?.amount || 0).toFixed(0)} USD
                            </span>
                          </td>

                          {/* 4. Release (Payment) Column */}
                          <td style={{ padding: '0.8rem 1.25rem', textAlign: 'center' }}>
                            {p?.status === 'RELEASED' ? (
                              <span className="badge badge-success" style={{ fontSize: '0.72rem', padding: '0.2rem 0.55rem', fontWeight: '700' }}>
                                ✓ Disbursed
                              </span>
                            ) : user?.role === 'ADMIN' && p?.status === 'APPROVED' && p?.assignmentId ? (
                              <button
                                type="button"
                                className="btn btn-primary"
                                style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem', fontWeight: '700', whiteSpace: 'nowrap' }}
                                onClick={() => handleReleasePayout(p.assignmentId)}
                                title="Release compensation funds to mentor"
                              >
                                💸 Release Funds
                              </button>
                            ) : p?.status === 'APPROVED' ? (
                              <span className="badge badge-info" style={{ fontSize: '0.72rem', padding: '0.2rem 0.55rem', fontWeight: '700' }}>
                                ⏳ In Escrow
                              </span>
                            ) : (
                              <span className="badge badge-pending" style={{ fontSize: '0.72rem', padding: '0.2rem 0.55rem', fontWeight: '700' }}>
                                ⏳ Pending
                              </span>
                            )}
                          </td>

                          {/* 5. Action (View Details) */}
                          <td style={{ padding: '0.8rem 1.25rem', textAlign: 'center' }}>
                            <button
                              type="button"
                              className="btn btn-secondary"
                              style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem', fontWeight: '600', whiteSpace: 'nowrap' }}
                              onClick={() => setSelectedPayout(p)}
                            >
                              View Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    {(Array.isArray(payoutsList) ? payoutsList : []).length === 0 && (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                          No expert payout records created yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: COMPREHENSIVE MEETINGS MANAGEMENT MODULE */}
          {currentView === 'meetings' && !activeAssignment && user?.role === 'ADMIN' && (
            <AdminMeetings
              apiBase={API_BASE}
              headers={headers}
              studentsList={studentsList}
              expertsList={expertsList}
              showToast={(message, type = 'success') => {
                setPaymentToast({
                  title: type === 'error' ? 'Action Failed' : 'Success',
                  message
                });
                setTimeout(() => setPaymentToast(null), 4000);
              }}
            />
          )}
          {currentView === 'meetings' && !activeAssignment && user?.role === 'EXPERT' && (
            <ExpertMeetings
              apiBase={API_BASE}
              headers={headers}
              showToast={(message, type = 'success') => {
                setPaymentToast({
                  title: type === 'error' ? 'Action Failed' : 'Success',
                  message
                });
                setTimeout(() => setPaymentToast(null), 4000);
              }}
            />
          )}
          {currentView === 'meetings' && !activeAssignment && user?.role === 'STUDENT' && (
            <StudentMeetings
              apiBase={API_BASE}
              headers={headers}
              showToast={(message, type = 'success') => {
                setPaymentToast({
                  title: type === 'error' ? 'Action Failed' : 'Success',
                  message
                });
                setTimeout(() => setPaymentToast(null), 4000);
              }}
            />
          )}
          {currentView === 'meetings' && !activeAssignment && user?.role !== 'ADMIN' && user?.role !== 'EXPERT' && user?.role !== 'STUDENT' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              {/* SECTION 1: HERO CARD - NEXT SCHEDULED / LIVE MEETING */}
              {(() => {
                const liveMeeting = meetingsList.find(m => m.status === 'LIVE');
                const upcomingMeeting = meetingsList.find(m => m.status === 'UPCOMING' || m.status === 'SCHEDULED');
                const heroMeeting = liveMeeting || upcomingMeeting || meetingsList[0];

                if (!heroMeeting) return null;

                const isLive = heroMeeting.status === 'LIVE';

                return (
                  <div className="glass-panel" style={{
                    padding: '2rem',
                    background: isLive
                      ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.04) 0%, rgba(255, 255, 255, 0.98) 100%)'
                      : 'linear-gradient(135deg, rgba(99, 102, 241, 0.04) 0%, rgba(255, 255, 255, 0.98) 100%)',
                    border: isLive ? '1.5px solid rgba(239, 68, 68, 0.35)' : '1.5px solid rgba(99, 102, 241, 0.25)',
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.25rem', marginBottom: '1.25rem' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem' }}>
                          <span style={{ fontSize: '0.76rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', color: isLive ? '#ef4444' : 'var(--accent-primary)' }}>
                            {isLive ? '🔴 Active Mentoring Session' : '📅 Next Scheduled Session'}
                          </span>
                          <span className="badge badge-info" style={{ fontSize: '0.72rem' }}>
                            {heroMeeting.typeLabel || heroMeeting.type}
                          </span>
                          {getMeetingStatusBadge(heroMeeting.status)}
                        </div>
                        <h2 style={{ fontSize: '1.4rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
                          {heroMeeting.title}
                        </h2>
                        {heroMeeting.purpose && (
                          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.4rem', maxWidth: '750px', lineHeight: '1.5' }}>
                            {heroMeeting.purpose}
                          </p>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div style={{ display: 'flex', gap: '0.55rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        {heroMeeting.meetingLink && (() => {
                          const platform = getMeetingPlatformInfo(heroMeeting.meetingLink);
                          return (
                            <a
                              href={heroMeeting.meetingLink.startsWith('http') ? heroMeeting.meetingLink : `https://${heroMeeting.meetingLink}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-primary"
                              style={{
                                background: isLive ? '#ef4444' : platform.color,
                                borderColor: isLive ? '#dc2626' : platform.color,
                                fontSize: '0.86rem',
                                padding: '0.55rem 1.15rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.45rem',
                                fontWeight: '700',
                                boxShadow: isLive ? '0 4px 14px rgba(239, 68, 68, 0.35)' : `0 4px 12px ${platform.color}40`
                              }}
                            >
                              <span>{platform.icon}</span> Join {platform.name}
                            </a>
                          );
                        })()}

                        <a
                          href={getGoogleCalendarUrl(heroMeeting)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary"
                          style={{ fontSize: '0.8rem', padding: '0.55rem 0.85rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                          title="Add session with meeting link to your Google Calendar"
                        >
                          <span>📅</span> Add to Calendar
                        </a>

                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ fontSize: '0.8rem', padding: '0.55rem 0.85rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                          onClick={() => {
                            navigator.clipboard.writeText(heroMeeting.meetingLink || 'https://meet.google.com');
                            alert('Meeting link copied to clipboard!');
                          }}
                        >
                          <span>📋</span> Copy Link
                        </button>

                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ fontSize: '0.8rem', padding: '0.55rem 0.85rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                          onClick={() => handleOpenMeetingDetails(heroMeeting)}
                        >
                          <span>📝</span> Notes & Details
                        </button>
                      </div>
                    </div>

                    {/* Metadata Grid */}
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                      gap: '1rem',
                      paddingTop: '1.25rem',
                      borderTop: '1px solid var(--border-glass)',
                      background: 'rgba(255, 255, 255, 0.6)',
                      padding: '1rem',
                      borderRadius: 'var(--radius-sm)'
                    }}>
                      <div>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Student Attendee</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginTop: '0.25rem' }}>
                          <div className="user-avatar-circle" style={{ width: '24px', height: '24px', fontSize: '0.65rem' }}>
                            {heroMeeting.studentName?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'ST'}
                          </div>
                          <span style={{ fontWeight: '600', fontSize: '0.85rem' }}>{heroMeeting.studentName}</span>
                        </div>
                      </div>

                      <div>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Expert Mentor</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginTop: '0.25rem' }}>
                          <div className="user-avatar-circle" style={{ width: '24px', height: '24px', fontSize: '0.65rem', background: '#6366f1' }}>
                            {heroMeeting.expertName?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'EX'}
                          </div>
                          <span style={{ fontWeight: '600', fontSize: '0.85rem' }}>{heroMeeting.expertName}</span>
                        </div>
                      </div>

                      <div>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Scheduled Time</span>
                        <div style={{ fontWeight: '600', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                          📅 {localizeDate(heroMeeting.scheduledAt)} • {localizeTimeOnly(heroMeeting.scheduledAt)}
                        </div>
                      </div>

                      <div>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Duration & Platform</span>
                        <div style={{ fontWeight: '600', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                          ⏱️ {heroMeeting.durationMinutes || 45} mins • {getPlatformIcon(heroMeeting.platform)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* SECTION 2: SEARCH, FILTERS & OMNIBAR */}
              <div className="glass-panel" style={{ padding: '1.25rem 1.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                  {/* Left Filters */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="🔍 Search student, expert, purpose..."
                      value={meetingSearchQuery}
                      onChange={e => setMeetingSearchQuery(e.target.value)}
                      style={{ width: '260px', padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
                    />

                    {/* Meeting Type Filter */}
                    <select
                      className="form-input"
                      value={meetingTypeFilter}
                      onChange={e => setMeetingTypeFilter(e.target.value)}
                      style={{ width: '190px', padding: '0.45rem 0.75rem', fontSize: '0.82rem' }}
                    >
                      <option value="ALL">All Meeting Types</option>
                      <option value="REQUIREMENT_DISCUSSION">Requirement Discussion</option>
                      <option value="ACADEMIC_COUNSELING">Academic Counseling</option>
                      <option value="TUTORING_SESSION">Tutoring Session</option>
                      <option value="MOCK_INTERVIEW">Mock Interview</option>
                      <option value="UNIVERSITY_SELECTION">University Selection</option>
                      <option value="APPLICATION_GUIDANCE">Application Guidance</option>
                      <option value="EXPLANATION">Solution Walkthrough</option>
                      <option value="FOLLOW_UP_MEETING">Follow-up Meeting</option>
                    </select>

                    {/* Meeting Status Filter */}
                    <select
                      className="form-input"
                      value={meetingStatusFilter}
                      onChange={e => setMeetingStatusFilter(e.target.value)}
                      style={{ width: '150px', padding: '0.45rem 0.75rem', fontSize: '0.82rem' }}
                    >
                      <option value="ALL">All Statuses</option>
                      <option value="LIVE">Live Now</option>
                      <option value="UPCOMING">Upcoming</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELLED">Cancelled</option>
                      <option value="NO_SHOW">No Show</option>
                    </select>

                    {/* Timeframe Tabs */}
                    <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: 'var(--radius-sm)', padding: '0.2rem' }}>
                      {['ALL', 'UPCOMING', 'HISTORY'].map(tab => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setMeetingTimeframe(tab)}
                          style={{
                            border: 'none',
                            background: meetingTimeframe === tab ? '#ffffff' : 'transparent',
                            color: meetingTimeframe === tab ? 'var(--text-primary)' : 'var(--text-muted)',
                            fontWeight: meetingTimeframe === tab ? '700' : '500',
                            fontSize: '0.75rem',
                            padding: '0.35rem 0.75rem',
                            borderRadius: 'var(--radius-sm)',
                            cursor: 'pointer',
                            boxShadow: meetingTimeframe === tab ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          {tab === 'ALL' ? 'All Sessions' : tab === 'UPCOMING' ? 'Upcoming & Live' : 'Meeting History'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Right Actions */}
                  {(user.role === 'ADMIN' || user.role === 'EXPERT') && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ fontSize: '0.82rem', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                      onClick={() => setShowScheduleModal(true)}
                    >
                      <span>➕</span> Schedule Meeting
                    </button>
                  )}
                </div>
              </div>

              {/* SECTION 3: UPCOMING & LIVE SESSIONS CARDS */}
              {meetingTimeframe !== 'HISTORY' && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '700', margin: 0 }}>
                      Upcoming & Live Mentorship Sessions
                    </h3>
                    <span className="badge badge-info" style={{ fontSize: '0.75rem' }}>
                      {meetingsList.filter(m => ['LIVE', 'UPCOMING', 'SCHEDULED'].includes(m.status)).length} Scheduled
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
                    {meetingsList
                      .filter(m => ['LIVE', 'UPCOMING', 'SCHEDULED'].includes(m.status))
                      .filter(m => meetingStatusFilter === 'ALL' || m.status === meetingStatusFilter)
                      .filter(m => meetingTypeFilter === 'ALL' || m.type === meetingTypeFilter)
                      .filter(m =>
                        m.title?.toLowerCase().includes(meetingSearchQuery.toLowerCase()) ||
                        m.studentName?.toLowerCase().includes(meetingSearchQuery.toLowerCase()) ||
                        m.expertName?.toLowerCase().includes(meetingSearchQuery.toLowerCase()) ||
                        m.purpose?.toLowerCase().includes(meetingSearchQuery.toLowerCase())
                      )
                      .map(m => (
                        <div key={m.id} className="assignment-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.6rem' }}>
                              <span className="badge badge-info" style={{ fontSize: '0.68rem' }}>
                                {m.typeLabel || m.type}
                              </span>
                              {getMeetingStatusBadge(m.status)}
                            </div>

                            <h4 style={{ fontSize: '0.98rem', fontWeight: '700', marginBottom: '0.4rem', color: 'var(--text-primary)' }}>
                              {m.title}
                            </h4>

                            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.85rem', lineHeight: '1.4' }}>
                              {m.purpose ? (m.purpose.length > 100 ? m.purpose.slice(0, 100) + '...' : m.purpose) : '1-on-1 mentorship session.'}
                            </p>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '1rem', background: '#f8fafc', padding: '0.65rem', borderRadius: 'var(--radius-sm)' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>🎓 Student:</span>
                                <strong style={{ color: 'var(--text-primary)' }}>{m.studentName}</strong>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>🔬 Expert:</span>
                                <strong style={{ color: 'var(--text-primary)' }}>{m.expertName}</strong>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>📅 Date & Time:</span>
                                <span>{localizeDate(m.scheduledAt)} • {localizeTimeOnly(m.scheduledAt)}</span>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>⏱️ Duration:</span>
                                <span>{m.durationMinutes || 45} mins ({getPlatformIcon(m.platform)})</span>
                              </div>
                            </div>
                          </div>

                          <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                            {m.meetingLink && (
                              <a
                                href={m.meetingLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-primary"
                                style={{ flex: 1, textAlign: 'center', fontSize: '0.78rem', padding: '0.45rem 0.65rem' }}
                              >
                                Join Meeting
                              </a>
                            )}
                            <button
                              type="button"
                              className="btn btn-secondary"
                              style={{ flex: 1, fontSize: '0.78rem', padding: '0.45rem 0.65rem' }}
                              onClick={() => handleOpenMeetingDetails(m)}
                            >
                              View Details
                            </button>
                          </div>
                        </div>
                      ))}
                    {meetingsList.filter(m => ['LIVE', 'UPCOMING', 'SCHEDULED'].includes(m.status)).length === 0 && (
                      <div style={{ gridColumn: '1 / -1', padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)', background: '#ffffff', borderRadius: 'var(--radius-md)' }}>
                        No upcoming meetings found matching your filter criteria.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SECTION 4: MEETING HISTORY TABLE */}
              {meetingTimeframe !== 'UPCOMING' && (
                <div className="glass-panel" style={{ padding: '2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: '700', margin: 0 }}>
                        Mentorship Meeting History
                      </h3>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Archive of completed, cancelled, and concluded mentoring sessions with notes and action plans.
                      </p>
                    </div>
                    <span className="badge badge-pending" style={{ fontSize: '0.75rem' }}>
                      {meetingsList.filter(m => ['COMPLETED', 'CANCELLED', 'NO_SHOW'].includes(m.status)).length} Archived
                    </span>
                  </div>

                  <div className="table-container">
                    <table className="premium-table">
                      <thead>
                        <tr>
                          <th>Scheduled Date</th>
                          <th>Session Title</th>
                          <th>Meeting Type</th>
                          <th>Student</th>
                          <th>Expert Tutor</th>
                          <th>Duration</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {meetingsList
                          .filter(m => meetingTimeframe === 'ALL' ? true : ['COMPLETED', 'CANCELLED', 'NO_SHOW'].includes(m.status))
                          .filter(m => meetingStatusFilter === 'ALL' || m.status === meetingStatusFilter)
                          .filter(m => meetingTypeFilter === 'ALL' || m.type === meetingTypeFilter)
                          .filter(m =>
                            m.title?.toLowerCase().includes(meetingSearchQuery.toLowerCase()) ||
                            m.studentName?.toLowerCase().includes(meetingSearchQuery.toLowerCase()) ||
                            m.expertName?.toLowerCase().includes(meetingSearchQuery.toLowerCase())
                          )
                          .map(m => (
                            <tr key={m.id}>
                              <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                                <strong>{localizeDate(m.scheduledAt)}</strong><br />
                                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{localizeTimeOnly(m.scheduledAt)}</span>
                              </td>
                              <td>
                                <div style={{ fontWeight: '600', fontSize: '0.84rem' }}>{m.title}</div>
                                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{getPlatformIcon(m.platform)}</span>
                              </td>
                              <td>
                                <span className="badge badge-info" style={{ fontSize: '0.68rem' }}>
                                  {m.typeLabel || m.type}
                                </span>
                              </td>
                              <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                  <div className="user-avatar-circle" style={{ width: '24px', height: '24px', fontSize: '0.65rem' }}>
                                    {m.studentName?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'ST'}
                                  </div>
                                  <span style={{ fontSize: '0.82rem', fontWeight: '500' }}>{m.studentName}</span>
                                </div>
                              </td>
                              <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                  <div className="user-avatar-circle" style={{ width: '24px', height: '24px', fontSize: '0.65rem', background: '#6366f1' }}>
                                    {m.expertName?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'EX'}
                                  </div>
                                  <span style={{ fontSize: '0.82rem', fontWeight: '500' }}>{m.expertName}</span>
                                </div>
                              </td>
                              <td style={{ fontSize: '0.82rem' }}>
                                {m.durationMinutes || 45} mins
                              </td>
                              <td>
                                {getMeetingStatusBadge(m.status)}
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className="btn btn-secondary"
                                  style={{ fontSize: '0.72rem', padding: '0.3rem 0.65rem' }}
                                  onClick={() => handleOpenMeetingDetails(m)}
                                >
                                  View Details & Notes
                                </button>
                              </td>
                            </tr>
                          ))}
                        {meetingsList.length === 0 && (
                          <tr>
                            <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                              No meeting history records found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* VIEW: PROFILE PANEL */}
              {currentView === 'profile' && !activeAssignment && user?.role === 'EXPERT' && (
            <ExpertProfile
              apiBase={API_BASE}
              headers={headers}
              showToast={(message, type = 'success') => {
                setPaymentToast({
                  title: type === 'error' ? 'Action Failed' : 'Success',
                  message
                });
                setTimeout(() => setPaymentToast(null), 4000);
              }}
            />
          )}
          {currentView === 'profile' && !activeAssignment && user?.role === 'STUDENT' && (
            <StudentProfile
              apiBase={API_BASE}
              headers={headers}
              showToast={(message, type = 'success') => {
                setPaymentToast({
                  title: type === 'error' ? 'Action Failed' : 'Success',
                  message
                });
                setTimeout(() => setPaymentToast(null), 4000);
              }}
            />
          )}
          {currentView === 'profile' && !activeAssignment && user?.role !== 'EXPERT' && user?.role !== 'STUDENT' && (
                <div className="glass-panel" style={{ padding: '2rem', maxWidth: '600px' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1.5rem' }}>User Profile Details</h3>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input type="text" className="form-input" disabled value={user.name} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input type="text" className="form-input" disabled value={user.email} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Platform Role</label>
                    <span className="badge badge-info">{user.role}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW: PROFILE */}
          {currentView === 'profile' && !activeAssignment && user?.role === 'EXPERT' && (
            <ExpertProfile
              apiBase={API_BASE}
              headers={headers}
              showToast={(message, type = 'success') => {
                setPaymentToast({
                  title: type === 'error' ? 'Action Failed' : 'Success',
                  message
                });
                setTimeout(() => setPaymentToast(null), 4000);
              }}
            />
          )}
          {currentView === 'profile' && !activeAssignment && user?.role === 'STUDENT' && (
            <StudentProfile
              apiBase={API_BASE}
              headers={headers}
              showToast={(message, type = 'success') => {
                setPaymentToast({
                  title: type === 'error' ? 'Action Failed' : 'Success',
                  message
                });
                setTimeout(() => setPaymentToast(null), 4000);
              }}
            />
          )}
          {currentView === 'profile' && !activeAssignment && user?.role !== 'EXPERT' && user?.role !== 'STUDENT' && (
            <div className="glass-panel" style={{ padding: '1.75rem 2rem', maxWidth: '620px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.5rem' }}>
                <div className="user-avatar-circle" style={{ width: '56px', height: '56px', fontSize: '1.25rem' }}>
                  {user?.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'AV'}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: '700', margin: 0 }}>{user?.name || 'User'}</h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{user?.email}</div>
                  <span className="badge badge-info" style={{ marginTop: '0.35rem', display: 'inline-block' }}>{user?.role}</span>
                </div>
              </div>
              <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1rem', display: 'grid', gap: '0.75rem', fontSize: '0.88rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Full Name</span>
                  <span style={{ fontWeight: '600' }}>{user?.name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Email Address</span>
                  <span style={{ fontWeight: '600' }}>{user?.email}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Account Role</span>
                  <span style={{ fontWeight: '600' }}>{user?.role}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>System ID</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user?.id}</span>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: SETTINGS & AVAILABILITY */}
          {currentView === 'settings' && !activeAssignment && user?.role === 'ADMIN' && (
            <AdminSettings
              apiBase={API_BASE}
              headers={headers}
              showToast={(message, type = 'success') => {
                setPaymentToast({
                  title: type === 'error' ? 'Action Failed' : 'Success',
                  message
                });
                setTimeout(() => setPaymentToast(null), 4000);
              }}
            />
          )}
          {currentView === 'availability' && !activeAssignment && user?.role === 'EXPERT' && (
            <ExpertAvailability
              apiBase={API_BASE}
              headers={headers}
              showToast={(message, type = 'success') => {
                setPaymentToast({
                  title: type === 'error' ? 'Action Failed' : 'Success',
                  message
                });
                setTimeout(() => setPaymentToast(null), 4000);
              }}
            />
          )}
          {currentView === 'settings' && !activeAssignment && user?.role === 'STUDENT' && (
            <StudentSettings
              apiBase={API_BASE}
              headers={headers}
              onNavigateProfile={() => handleMenuItemClick('profile')}
              showToast={(message, type = 'success') => {
                setPaymentToast({
                  title: type === 'error' ? 'Action Failed' : 'Success',
                  message
                });
                setTimeout(() => setPaymentToast(null), 4000);
              }}
            />
          )}
          {(currentView === 'settings' || currentView === 'availability') && !activeAssignment && !(currentView === 'settings' && (user?.role === 'ADMIN' || user?.role === 'STUDENT')) && !(currentView === 'availability' && user?.role === 'EXPERT') && (
            <div className="glass-panel" style={{ padding: '2rem', maxWidth: '600px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1.5rem' }}>
                {user.role === 'EXPERT' ? 'Configure Availability Calendar' : 'Platform Preferences'}
              </h3>
              {user.role === 'EXPERT' ? (
                <div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                    Configure days and times you are available for student clarification calls.
                  </p>
                  <div className="form-group">
                    <label className="form-label">Timezone</label>
                    <select className="form-select">
                      <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                      <option value="UTC">UTC</option>
                      <option value="Australia/Sydney">Australia/Sydney (AEDT)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Weekly Hours</label>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span className="badge badge-pending">Mon, Tue, Wed</span>
                      <span>10:00 AM to 4:00 PM</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="form-group">
                    <label className="form-label">Timezone Display</label>
                    <select className="form-select">
                      <option>Detect Automatically (UTC+5:30)</option>
                      <option>GMT / UTC</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Alerts</label>
                    <input type="checkbox" defaultChecked /> Enable instant status transition email alerts.
                  </div>
                </div>
              )}
            </div>
          )}

              {/* VIEW: ADMIN REPORTS - PLATFORM REVENUE & ACTIVITY */}
              {currentView === 'reports' && !activeAssignment && user.role === 'ADMIN' && (
                <div className="glass-panel" style={{ padding: '1.75rem 2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>Platform Revenue & Activity Reports</h3>
                        <span className="badge badge-success" style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem', fontWeight: '700' }}>
                          📊 Financial Summary
                        </span>
                      </div>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem', margin: 0 }}>
                        Real-time consolidated revenue generation, paid student count, expert payout allocations, and domain performance.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem' }}
                      onClick={() => { fetchRevenueReport(); fetchPayments(); }}
                    >
                      🔄 Refresh Data
                    </button>
                  </div>

                  {/* 4 Primary Financial KPI Cards (Height & Size Reduced) */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.65rem', marginBottom: '1rem' }}>
                    <div className="metric-card" style={{ padding: '0.65rem 0.85rem', background: '#ffffff', borderLeft: '3px solid #10b981', minHeight: 'auto' }}>
                      <span className="metric-label" style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Total Revenue Generated</span>
                      <span className="metric-value" style={{ fontSize: '1.2rem', color: '#059669', fontWeight: '800', marginTop: '0.15rem' }}>
                        ${Number(revenueReport?.totalRevenueUSD || paymentsList.reduce((sum, p) => sum + (Number(p.amount) || 0), 0)).toFixed(2)} USD
                      </span>
                      <span className="metric-desc" style={{ fontSize: '0.66rem', marginTop: '0.1rem' }}>Gross student collections</span>
                    </div>

                    <div className="metric-card" style={{ padding: '0.65rem 0.85rem', background: '#ffffff', borderLeft: '3px solid var(--accent-primary)', minHeight: 'auto' }}>
                      <span className="metric-label" style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Students Paid Till Date</span>
                      <span className="metric-value" style={{ fontSize: '1.2rem', color: 'var(--accent-primary)', fontWeight: '800', marginTop: '0.15rem' }}>
                        {revenueReport?.totalPaidStudentsCount || new Set(paymentsList.map(p => p.studentId || p.studentEmail)).size} Students
                      </span>
                      <span className="metric-desc" style={{ fontSize: '0.66rem', marginTop: '0.1rem' }}>Across {paymentsList.length} transactions</span>
                    </div>

                    <div className="metric-card" style={{ padding: '0.65rem 0.85rem', background: '#ffffff', borderLeft: '3px solid #6366f1', minHeight: 'auto' }}>
                      <span className="metric-label" style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Expert Payouts Share</span>
                      <span className="metric-value" style={{ fontSize: '1.2rem', color: '#4f46e5', fontWeight: '800', marginTop: '0.15rem' }}>
                        ${((Number(revenueReport?.totalRevenueUSD || paymentsList.reduce((sum, p) => sum + (Number(p.amount) || 0), 0))) * 0.70).toFixed(2)} USD
                      </span>
                      <span className="metric-desc" style={{ fontSize: '0.66rem', marginTop: '0.1rem' }}>Tutor compensation pool</span>
                    </div>

                    <div className="metric-card" style={{ padding: '0.65rem 0.85rem', background: '#ffffff', borderLeft: '3px solid #f59e0b', minHeight: 'auto' }}>
                      <span className="metric-label" style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Platform Retained Margin</span>
                      <span className="metric-value" style={{ fontSize: '1.2rem', color: '#d97706', fontWeight: '800', marginTop: '0.15rem' }}>
                        ${((Number(revenueReport?.totalRevenueUSD || paymentsList.reduce((sum, p) => sum + (Number(p.amount) || 0), 0))) * 0.30).toFixed(2)} USD
                      </span>
                      <span className="metric-desc" style={{ fontSize: '0.66rem', marginTop: '0.1rem' }}>Net operating margin</span>
                    </div>
                  </div>

                  {/* Breakdown by Academic Subject */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                    <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-glass)' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                        📚 Revenue by Academic Domain / Subject
                      </h4>
                      {revenueReport?.revenueBySubject?.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                          {revenueReport.revenueBySubject.map((item, idx) => {
                            const totalRev = Number(revenueReport.totalRevenueUSD) || 1;
                            const pct = Math.min(100, Math.round((Number(item.revenueUSD) / totalRev) * 100));
                            return (
                              <div key={idx}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '0.3rem' }}>
                                  <span style={{ fontWeight: '600' }}>{item.subject}</span>
                                  <span style={{ color: 'var(--accent-success)', fontWeight: '700' }}>
                                    ${Number(item.revenueUSD).toFixed(2)} USD ({item.orderCount} orders)
                                  </span>
                                </div>
                                <div style={{ width: '100%', height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                                  <div style={{ width: `${pct}%`, height: '100%', background: idx % 2 === 0 ? 'var(--accent-primary)' : '#10b981', borderRadius: '4px' }}></div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                          No subject-specific transaction data available yet.
                        </div>
                      )}
                    </div>

                    {/* Platform Activity Overview */}
                    <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-glass)' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                        ⚡ Platform Academic Operations & Health
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.8rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)' }}>
                          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Total Assignments Created:</span>
                          <strong style={{ fontSize: '0.9rem' }}>{assignments.length} Cases</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.8rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)' }}>
                          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Completed & Delivered Cases:</span>
                          <strong style={{ fontSize: '0.9rem', color: '#059669' }}>
                            {assignments.filter(a => ['COMPLETED', 'EXPLANATION_MEETING', 'DELIVERED', 'CLOSED'].includes(a.status)).length} Cases
                          </strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.8rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)' }}>
                          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Active Workspaces in Progress:</span>
                          <strong style={{ fontSize: '0.9rem', color: '#d97706' }}>
                            {assignments.filter(a => ['IN_PROGRESS', 'REQUIREMENT_MEETING', 'REQUIREMENT_CONFIRMED', 'ASSIGNED', 'ADMIN_REVIEW'].includes(a.status)).length} Cases
                          </strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.8rem', background: '#f8fafc', borderRadius: 'var(--radius-sm)' }}>
                          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Average Price per Order:</span>
                          <strong style={{ fontSize: '0.9rem', color: 'var(--accent-primary)' }}>$150.00 USD</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* VIEW: DATABASE MANAGEMENT & EXPLORER (ADMIN ONLY) */}
              {currentView === 'database' && !activeAssignment && user?.role === 'ADMIN' && (
                <AdminDatabase
                  apiBase={API_BASE}
                  headers={headers}
                  showToast={(message, type = 'success') => {
                    setPaymentToast({
                      title: type === 'error' ? 'Action Failed' : 'Success',
                      message
                    });
                    setTimeout(() => setPaymentToast(null), 4000);
                  }}
                />
              )}
              {false && currentView === 'database' && !activeAssignment && user?.role === 'ADMIN' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {/* Database Overview Banner */}
                  <div className="glass-panel" style={{ padding: '1.75rem 2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <h3 style={{ fontSize: '1.3rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
                            🗄️ Database Management & Schema Explorer
                          </h3>
                          <span className="badge badge-success" style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem', fontWeight: '700' }}>
                            ✓ {dbOverview?.status || 'CONNECTED & HEALTHY'}
                          </span>
                        </div>
                        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.35rem', margin: 0 }}>
                          Inspect tables, live records, query database entities, and access the built-in web console.
                        </p>
                      </div>

                      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <a
                          href="http://localhost:8080/h2-console"
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-primary"
                          style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                        >
                          🚀 Open H2 Web Console
                        </a>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
                          onClick={() => { fetchDbOverview(); fetchDbTable(selectedDbTable || 'USERS'); }}
                        >
                          🔄 Refresh Database
                        </button>
                      </div>
                    </div>

                    {/* H2 Console Login Instructions Banner */}
                    <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 'var(--radius-sm)', padding: '0.85rem 1.1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <span style={{ fontSize: '1.2rem' }}>💡</span>
                        <div>
                          <strong style={{ fontSize: '0.84rem', color: '#166534', display: 'block' }}>H2 Console Login Credentials:</strong>
                          <span style={{ fontSize: '0.78rem', color: '#15803d' }}>
                            In the H2 login form, change the JDBC URL to <strong><code>jdbc:h2:file:./data/av_overseas_db</code></strong> • <strong>User:</strong> <code>sa</code> • <strong>Password:</strong> <code>password</code>
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ fontSize: '0.74rem', padding: '0.3rem 0.65rem' }}
                        onClick={() => navigator.clipboard.writeText('jdbc:h2:file:./data/av_overseas_db')}
                      >
                        📋 Copy JDBC URL
                      </button>
                    </div>

                    {/* 4 Database Info Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
                      <div className="metric-card" style={{ padding: '0.85rem 1rem', background: '#ffffff', borderLeft: '3px solid #10b981', minHeight: 'auto' }}>
                        <span className="metric-label" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Database Engine</span>
                        <span className="metric-value" style={{ fontSize: '1.2rem', color: '#059669', fontWeight: '800', marginTop: '0.2rem' }}>
                          {dbOverview?.databaseProductName || 'H2 Database'} {dbOverview?.databaseProductVersion ? `v${dbOverview.databaseProductVersion.split(' ')[0]}` : ''}
                        </span>
                        <span className="metric-desc" style={{ fontSize: '0.7rem', marginTop: '0.15rem' }}>PostgreSQL Compatibility Mode</span>
                      </div>

                      <div className="metric-card" style={{ padding: '0.85rem 1rem', background: '#ffffff', borderLeft: '3px solid var(--accent-primary)', minHeight: 'auto' }}>
                        <span className="metric-label" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Managed Tables</span>
                        <span className="metric-value" style={{ fontSize: '1.2rem', color: 'var(--accent-primary)', fontWeight: '800', marginTop: '0.2rem' }}>
                          {dbOverview?.tableCount || (dbOverview?.tables || []).length || 9} Core Tables
                        </span>
                        <span className="metric-desc" style={{ fontSize: '0.7rem', marginTop: '0.15rem' }}>Active JPA Entities & Schemas</span>
                      </div>

                      <div className="metric-card" style={{ padding: '0.85rem 1rem', background: '#ffffff', borderLeft: '3px solid #6366f1', minHeight: 'auto' }}>
                        <span className="metric-label" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Connection URL</span>
                        <span className="metric-value" style={{ fontSize: '0.85rem', color: '#4f46e5', fontWeight: '700', marginTop: '0.35rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={dbOverview?.url || 'jdbc:h2:file:./data/av_overseas_db'}>
                          {dbOverview?.url || 'jdbc:h2:file:./data/av_overseas_db'}
                        </span>
                        <span className="metric-desc" style={{ fontSize: '0.7rem', marginTop: '0.15rem' }}>User: sa • File persisted</span>
                      </div>

                      <div className="metric-card" style={{ padding: '0.85rem 1rem', background: '#ffffff', borderLeft: '3px solid #f59e0b', minHeight: 'auto' }}>
                        <span className="metric-label" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Database Size / Storage</span>
                        <span className="metric-value" style={{ fontSize: '1.2rem', color: '#d97706', fontWeight: '800', marginTop: '0.2rem' }}>
                          File: ./data
                        </span>
                        <span className="metric-desc" style={{ fontSize: '0.7rem', marginTop: '0.15rem' }}>Auto DDL Update Enabled</span>
                      </div>
                    </div>
                  </div>

                  {/* Table Browser & Live Data Explorer */}
                  <div className="glass-panel" style={{ padding: '1.75rem 2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                      <div>
                        <h4 style={{ fontSize: '1.05rem', fontWeight: '700', margin: 0, color: 'var(--text-primary)' }}>
                          📋 Database Tables Explorer
                        </h4>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '0.2rem 0 0 0' }}>
                          Select a table to inspect live records, schema columns, and current state.
                        </p>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="🔍 Search in current table..."
                          value={dbTableSearch}
                          onChange={e => setDbTableSearch(e.target.value)}
                          style={{ width: '220px', padding: '0.4rem 0.75rem', fontSize: '0.82rem', borderRadius: 'var(--radius-md)' }}
                        />
                      </div>
                    </div>

                    {/* Table Navigator Tabs */}
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-glass)' }}>
                      {['USERS', 'ASSIGNMENTS', 'PAYMENTS', 'EXPERT_PAYOUTS', 'MEETINGS', 'EXPERT_AVAILABILITY', 'ASSIGNMENT_FILES', 'ASSIGNMENT_ACTIVITIES', 'NOTIFICATIONS'].map(tableName => {
                        const summary = (dbOverview?.tables || []).find(t => t.tableName?.toUpperCase() === tableName);
                        const isSelected = selectedDbTable === tableName;

                        return (
                          <button
                            key={tableName}
                            type="button"
                            onClick={() => fetchDbTable(tableName)}
                            style={{
                              padding: '0.45rem 0.85rem',
                              borderRadius: 'var(--radius-sm)',
                              fontSize: '0.8rem',
                              fontWeight: '700',
                              border: isSelected ? '1px solid var(--accent-primary)' : '1px solid var(--border-glass)',
                              background: isSelected ? 'var(--accent-primary)' : '#ffffff',
                              color: isSelected ? '#ffffff' : 'var(--text-primary)',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.4rem',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            <span>{tableName}</span>
                            <span
                              style={{
                                fontSize: '0.7rem',
                                background: isSelected ? 'rgba(255,255,255,0.25)' : '#f1f5f9',
                                color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                                padding: '0.1rem 0.4rem',
                                borderRadius: '10px'
                              }}
                            >
                              {summary?.rowCount ?? 0}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Table Data View */}
                    {dbError && (
                      <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.84rem' }}>
                        ⚠️ {dbError}
                      </div>
                    )}

                    <div className="table-container" style={{ border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-md)', background: '#ffffff', overflowX: 'auto', maxHeight: '450px' }}>
                      <table className="premium-table" style={{ margin: 0, width: '100%', fontSize: '0.8rem' }}>
                        <thead style={{ position: 'sticky', top: 0, zIndex: 1, background: '#f8fafc' }}>
                          <tr>
                            {(dbTableData?.columns || []).map(col => (
                              <th key={col} style={{ padding: '0.75rem 1rem', textTransform: 'uppercase', letterSpacing: '0.03em', fontSize: '0.72rem', whiteSpace: 'nowrap' }}>
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {(dbTableData?.rows || [])
                            .filter(row => {
                              if (!dbTableSearch.trim()) return true;
                              const s = dbTableSearch.toLowerCase();
                              return Object.values(row).some(v => String(v || '').toLowerCase().includes(s));
                            })
                            .map((row, rIdx) => (
                              <tr key={rIdx}>
                                {(dbTableData?.columns || []).map(col => {
                                  const val = row[col];
                                  const strVal = val !== null && val !== undefined ? String(val) : '—';
                                  const isUuid = typeof strVal === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}/i.test(strVal);
                                  const isRole = col.toLowerCase() === 'role';
                                  const isStatus = col.toLowerCase() === 'status';

                                  return (
                                    <td key={col} style={{ padding: '0.65rem 1rem', whiteSpace: 'nowrap' }}>
                                      {isRole ? (
                                        <span className={`badge ${val === 'ADMIN' ? 'badge-danger' : val === 'EXPERT' ? 'badge-info' : 'badge-success'}`} style={{ fontSize: '0.7rem' }}>
                                          {val}
                                        </span>
                                      ) : isStatus ? (
                                        <span className={`badge ${val === 'PAID' || val === 'COMPLETED' ? 'badge-success' : val === 'PENDING_PAYMENT' ? 'badge-danger' : 'badge-pending'}`} style={{ fontSize: '0.7rem' }}>
                                          {val}
                                        </span>
                                      ) : isUuid ? (
                                        <code style={{ fontSize: '0.74rem', background: '#f1f5f9', padding: '0.15rem 0.35rem', borderRadius: '4px' }} title={strVal}>
                                          {strVal.slice(0, 8)}...
                                        </code>
                                      ) : (
                                        <span title={strVal} style={{ maxWidth: '280px', display: 'inline-block', overflow: 'hidden', textOverflow: 'ellipsis', verticalAlign: 'middle' }}>
                                          {strVal}
                                        </span>
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          {(!dbTableData || (dbTableData?.rows || []).length === 0) && (
                            <tr>
                              <td colSpan={(dbTableData?.columns || ['']).length} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                                No records found in table <strong>{selectedDbTable}</strong>.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Interactive SQL Query Runner */}
                  <div className="glass-panel" style={{ padding: '1.75rem 2rem' }}>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                      💻 Interactive SQL Query Console
                    </h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                      Execute read-only SQL queries to inspect schemas or test entity relationships.
                    </p>

                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ fontSize: '0.74rem', padding: '0.25rem 0.6rem' }}
                        onClick={() => { setCustomSqlQuery('SELECT * FROM USERS'); handleExecuteCustomQuery('SELECT * FROM USERS'); }}
                      >
                        Select Users
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ fontSize: '0.74rem', padding: '0.25rem 0.6rem' }}
                        onClick={() => { setCustomSqlQuery('SELECT * FROM ASSIGNMENTS'); handleExecuteCustomQuery('SELECT * FROM ASSIGNMENTS'); }}
                      >
                        Select Assignments
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ fontSize: '0.74rem', padding: '0.25rem 0.6rem' }}
                        onClick={() => { setCustomSqlQuery('SELECT * FROM PAYMENTS'); handleExecuteCustomQuery('SELECT * FROM PAYMENTS'); }}
                      >
                        Select Payments
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ fontSize: '0.74rem', padding: '0.25rem 0.6rem' }}
                        onClick={() => { setCustomSqlQuery('SELECT * FROM MEETINGS'); handleExecuteCustomQuery('SELECT * FROM MEETINGS'); }}
                      >
                        Select Meetings
                      </button>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input
                        type="text"
                        className="form-input"
                        value={customSqlQuery}
                        onChange={e => setCustomSqlQuery(e.target.value)}
                        placeholder="e.g. SELECT * FROM USERS WHERE role = 'STUDENT'"
                        style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}
                        onKeyDown={e => { if (e.key === 'Enter') handleExecuteCustomQuery(); }}
                      />
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => handleExecuteCustomQuery()}
                        disabled={isQueryLoading}
                        style={{ padding: '0.5rem 1.25rem', whiteSpace: 'nowrap' }}
                      >
                        {isQueryLoading ? 'Running...' : 'Run Query'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
          {/* VIEW: MESSAGES (CHAT ROUTER) */}
          {currentView === 'messages' && !activeAssignment && user?.role === 'ADMIN' && (
            <AdminMessages
              apiBase={API_BASE}
              headers={headers}
              studentsList={studentsList}
              expertsList={expertsList}
              getStatusLabel={getStatusLabel}
              onOpenAssignmentWorkspace={handleOpenWorkspace}
              showToast={(message, type = 'success') => {
                setPaymentToast({
                  title: type === 'error' ? 'Action Failed' : 'Success',
                  message
                });
                setTimeout(() => setPaymentToast(null), 4000);
              }}
            />
          )}
          {currentView === 'messages' && !activeAssignment && user?.role === 'EXPERT' && (
            <ExpertMessages
              apiBase={API_BASE}
              headers={headers}
              getStatusLabel={getStatusLabel}
              onOpenChat={handleOpenWorkspace}
            />
          )}
          {currentView === 'messages' && !activeAssignment && user?.role === 'STUDENT' && (
            <StudentMessages
              apiBase={API_BASE}
              headers={headers}
              onOpenChat={handleOpenWorkspace}
            />
          )}
          {currentView === 'messages' && !activeAssignment && user?.role !== 'ADMIN' && user?.role !== 'EXPERT' && user?.role !== 'STUDENT' && (
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1.5rem' }}>Your Conversations</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                Select a project below to enter its workspace and chat with your collaborator.
              </p>
              {assignments.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', padding: '2rem 0', textAlign: 'center' }}>No active conversations found.</p>
              ) : (
                <div className="table-container">
                  <table className="premium-table">
                    <thead>
                      <tr>
                        <th>Subject</th>
                        <th>Project Topic</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {assignments.map(a => (
                        <tr key={a.id}>
                          {['ADMIN', 'EXPERT'].includes(user?.role) && (
                            <td style={{ fontSize: '0.85rem', fontWeight: '600' }}>
                              {studentsList.find(s => s.id === a.studentId)?.name || '—'}
                            </td>
                          )}
                          <td><span className="badge badge-info">{a.subject}</span></td>
                          <td style={{ fontWeight: '500' }}>{a.title}</td>
                          {['ADMIN', 'STUDENT'].includes(user?.role) && (
                            <td style={{ fontSize: '0.85rem', color: a.expertId ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                              {a.expertId ? (expertsList.find(e => e.id === a.expertId)?.name || 'Assigned') : 'Not yet assigned'}
                            </td>
                          )}
                          <td><span className="badge badge-pending">{getStatusLabel(a.status)}</span></td>
                          <td>
                            <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleOpenWorkspace(a)}>
                              💬 Open Chat
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* VIEW: FILES DIRECTORY */}
          {currentView === 'files' && !activeAssignment && (
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1.5rem' }}>Global Document Directory</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                Access and download all documents uploaded across your academic tutoring assignments.
              </p>
              {assignments.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', padding: '2rem 0', textAlign: 'center' }}>No files found.</p>
              ) : (
                <div className="table-container">
                  <table className="premium-table">
                    <thead>
                      <tr>
                        <th>Subject</th>
                        <th>Project Title</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {assignments.map(a => (
                        <tr key={a.id}>
                          {['ADMIN', 'EXPERT'].includes(user?.role) && (
                            <td style={{ fontSize: '0.85rem', fontWeight: '600' }}>
                              {studentsList.find(s => s.id === a.studentId)?.name || '—'}
                            </td>
                          )}
                          <td><span className="badge badge-info">{a.subject}</span></td>
                          <td style={{ fontWeight: '500' }}>{a.title}</td>
                          {['ADMIN', 'STUDENT'].includes(user?.role) && (
                            <td style={{ fontSize: '0.85rem', color: a.expertId ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                              {a.expertId ? (expertsList.find(e => e.id === a.expertId)?.name || 'Assigned') : 'Not yet assigned'}
                            </td>
                          )}
                          <td><span className="badge badge-pending">{getStatusLabel(a.status)}</span></td>
                          <td>
                            <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleOpenWorkspace(a)}>
                              📁 View S3 Files
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

              {/* DETAILED WORKSPACE FOR SINGLE ACTIVE PROJECT (Assignment details page as a central hub) */}
              {currentView === 'project_details' && activeAssignment && (
                <div>
                  {/* Header Details */}

                  <div className="glass-panel" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                      <div>
                        <span className="badge badge-info" style={{ marginBottom: '0.5rem' }}>{activeAssignment.subject}</span>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>{activeAssignment.title}</h2>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                          {activeAssignment.description}
                        </p>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Status:</span>
                        <span className="badge badge-pending" style={{ fontSize: '0.9rem', padding: '0.4rem 1rem' }}>
                          {getStatusLabel(activeAssignment.status)}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-glass)' }}>
                      <div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>University:</span>
                        <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>🏛️ {activeAssignment.universityName || 'Not Specified'}</span>
                      </div>
                      <div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Requested Deadline:</span>
                        <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{localizeTime(activeAssignment.deadline)}</span>
                      </div>
                      <div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Word Count:</span>
                        <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{activeAssignment.wordCount} words</span>
                      </div>
                      <div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Student:</span>
                        <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>
                          {activeAssignment.studentName || (user?.role === 'STUDENT' ? user.name : studentsList.find(s => s.id === activeAssignment.studentId)?.name) || '—'}
                        </span>
                      </div>
                      <div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Assigned Mentoring Expert:</span>
                        <span style={{ fontSize: '0.9rem', fontWeight: '500', color: activeAssignment.expertId ? 'var(--text-primary)' : 'var(--accent-danger)' }}>
                          {activeAssignment.expertId ? (expertsList.find(e => e.id === activeAssignment.expertId)?.name || 'Assigned') : 'Awaiting Assignment'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid-workspace">
                    {/* Main area of project: Files, status transitions, call tools, chat */}
                    <div>

                      {/* WORKFLOW CONTROLLERS */}
                      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '1.5rem', borderLeft: '4px solid var(--accent-primary)' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem' }}>
                          Project Workspace Actions ({user.role} View)
                        </h3>

                        {/* AWAITING EXPERT ASSIGNMENT */}
                        {['PENDING_PAYMENT', 'PAID'].includes(activeAssignment.status) && user.role === 'STUDENT' && (
                          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
                            Your tutoring request has been submitted and is awaiting expert assignment.
                          </p>
                        )}

                        {/* ADMIN ASSIGNING EXPERT */}
                        {user.role === 'ADMIN' && !activeAssignment.expertId && (
                          <div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                              Select an Academic Expert to schedule the Requirement meeting.
                            </p>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                              <select
                                className="form-select"
                                style={{ maxWidth: '300px' }}
                                value={selectedExpertId}
                                onChange={e => setSelectedExpertId(e.target.value)}
                              >
                                <option value="">Select Expert...</option>
                                {expertsList.map(exp => (
                                  <option key={exp.id} value={exp.id}>{exp.name} ({exp.email})</option>
                                ))}
                              </select>
                              <button className="btn btn-primary" onClick={handleAssignExpert}>
                                Assign Selected Expert
                              </button>
                            </div>
                          </div>
                        )}

                        {/* REQUIREMENT MEETING SLOT BOOKING */}
                        {activeAssignment.status === 'ASSIGNED' && (
                          <div>
                            {user.role === 'STUDENT' ? (
                              <div>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                                  An expert has been assigned. Please book your 15-30 min Requirement Discussion meeting.
                                </p>
                                {availabilities.length > 0 && (
                                  <div style={{ marginBottom: '1rem', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)' }}>
                                    <span style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--accent-primary)', display: 'block', marginBottom: '0.25rem' }}>
                                      Tutor's Standard Weekly Availability:
                                    </span>
                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                      {availabilities.map((slot, idx) => (
                                        <span key={slot.id || idx} className="badge badge-info" style={{ fontSize: '0.75rem' }}>
                                          {slot.dayOfWeek === 1 ? 'Mon' : slot.dayOfWeek === 2 ? 'Tue' : slot.dayOfWeek === 3 ? 'Wed' : slot.dayOfWeek === 4 ? 'Thu' : slot.dayOfWeek === 5 ? 'Fri' : slot.dayOfWeek === 6 ? 'Sat' : 'Sun'}: {slot.startTime} - {slot.endTime} ({slot.timezone})
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
                                  <input
                                    type="datetime-local"
                                    className="form-input"
                                    style={{ maxWidth: '250px' }}
                                    value={selectedMeetingTime}
                                    onChange={e => setSelectedMeetingTime(e.target.value)}
                                  />
                                  <button className="btn btn-primary" onClick={() => handleBookMeeting('REQUIREMENT')}>
                                    Book Requirement Discussion
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                Awaiting student to schedule the Requirement meeting slots.
                              </p>
                            )}
                          </div>
                        )}

                        {/* DURING REQUIREMENT MEETING */}
                        {activeAssignment.status === 'REQUIREMENT_MEETING' && (
                          <div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                              Enter the platform classroom below to clarify instruction requirements.
                            </p>
                            {meetings.filter(m => m.type === 'REQUIREMENT').map(meet => (
                              <div key={meet.id} className="call-workspace">
                                <div className="video-feed">
                                  <div className="video-avatar">{user.role === 'STUDENT' ? 'ES' : 'ST'}</div>
                                  <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>
                                    {user.role === 'STUDENT' ? 'Assigned Expert Tutor' : user.name}
                                  </span>
                                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                    Link: <a href={meet.meetingLink} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-info)' }}>{meet.meetingLink}</a>
                                  </span>
                                  <div className="call-controls">
                                    <button className="btn-call-round">🎤</button>
                                    <button className="btn-call-round">📹</button>
                                    <button className="btn-call-round hangup">🛑</button>
                                  </div>
                                </div>
                                <div className="call-sidebar">
                                  <div className="call-sidebar-title">Meeting Workspace</div>
                                  <div className="call-sidebar-content">
                                    {user.role === 'EXPERT' ? (
                                      <div>
                                        <label className="form-label" style={{ fontSize: '0.8rem' }}>Clarification Notes</label>
                                        <textarea
                                          className="form-textarea"
                                          placeholder="Note APA guidelines, bibliography targets, deliverable formats..."
                                          value={expertNotes}
                                          onChange={e => setExpertNotes(e.target.value)}
                                        />
                                        <button className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem', fontSize: '0.8rem' }} onClick={() => handleSaveNotes(meet.id)}>
                                          Submit Requirements Notes
                                        </button>
                                      </div>
                                    ) : (
                                      <div>
                                        <h4 style={{ fontSize: '0.85rem', fontWeight: '600' }}>Confirmed Requirements Notes</h4>
                                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                                          {meet.expertNotes || 'Awaiting expert to draft meeting notes...'}
                                        </p>
                                        {meet.status === 'COMPLETED' && !meet.studentConfirmed && (
                                          <button className="btn btn-success" style={{ width: '100%', marginTop: '1rem', fontSize: '0.8rem' }} onClick={() => handleConfirmNotes(meet.id)}>
                                            Confirm Requirements (Start Work)
                                          </button>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* EXPERT WORK STAGE (IN PROGRESS) */}
                        {activeAssignment.status === 'IN_PROGRESS' && (
                          <div>
                            {user.role === 'EXPERT' ? (
                              <div>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                                  Requirements confirmed. Draft tutoring materials and upload draft files for Admin review.
                                </p>
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                  <select className="form-select" style={{ maxWidth: '200px' }} value={uploadFileType} onChange={e => setUploadFileType(e.target.value)}>
                                    <option value="EXPERT_DRAFT">EXPERT_DRAFT</option>
                                  </select>
                                  <input type="file" id="expert-draft-upload" style={{ display: 'none' }} onChange={handleUploadFile} />
                                  <label htmlFor="expert-draft-upload" className="btn btn-primary">
                                    Choose File & Upload
                                  </label>
                                  <button className="btn btn-secondary" onClick={() => handleUpdateStatus('ADMIN_REVIEW', 'Expert submitted draft for admin QA check.')}>
                                    Submit to Admin Review
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                Expert is actively preparing details and drafting documents.
                              </p>
                            )}
                          </div>
                        )}

                        {/* ADMIN REVIEW STAGE */}
                        {activeAssignment.status === 'ADMIN_REVIEW' && (
                          <div>
                            {user.role === 'ADMIN' ? (
                              <div>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                                  QA Check. Review expert draft files. Approve or return for revisions.
                                </p>
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                  <button className="btn btn-success" onClick={() => handleUpdateStatus('COMPLETED', 'Admin approved draft.')}>
                                    Approve & Complete
                                  </button>
                                  <button className="btn btn-danger" onClick={() => handleUpdateStatus('REVISION_REQUIRED', 'Admin requested revisions.')}>
                                    Return for Revision
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                Admin is reviewing the draft tutoring solution files.
                              </p>
                            )}
                          </div>
                        )}

                        {/* REVISION REQUIRED */}
                        {activeAssignment.status === 'REVISION_REQUIRED' && (
                          <div>
                            {user.role === 'EXPERT' ? (
                              <div>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                                  Admin requested revision changes. Upload updated draft solutions.
                                </p>
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                  <select className="form-select" style={{ maxWidth: '200px' }} value={uploadFileType} onChange={e => setUploadFileType(e.target.value)}>
                                    <option value="EXPERT_DRAFT">EXPERT_DRAFT</option>
                                  </select>
                                  <input type="file" id="revision-upload" style={{ display: 'none' }} onChange={handleUploadFile} />
                                  <label htmlFor="revision-upload" className="btn btn-primary">
                                    Upload Revised File
                                  </label>
                                  <button className="btn btn-secondary" onClick={() => handleUpdateStatus('ADMIN_REVIEW', 'Expert submitted revised draft.')}>
                                    Submit to Admin Review
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                Expert is updating solution files.
                              </p>
                            )}
                          </div>
                        )}

                        {/* COMPLETED STATUS - BOOK EXPLANATION Walkthrough */}
                        {activeAssignment.status === 'COMPLETED' && (
                          <div>
                            {user.role === 'STUDENT' ? (
                              <div>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                                  Draft tutoring materials approved! Book your explanation session.
                                </p>
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                  <input
                                    type="datetime-local"
                                    className="form-input"
                                    style={{ maxWidth: '250px' }}
                                    value={selectedMeetingTime}
                                    onChange={e => setSelectedMeetingTime(e.target.value)}
                                  />
                                  <button className="btn btn-primary" onClick={() => handleBookMeeting('EXPLANATION')}>
                                    Book Explanation Walkthrough
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                Waiting for student to schedule the solution walkthrough meeting.
                              </p>
                            )}
                          </div>
                        )}

                        {/* EXPLANATION MEETING */}
                        {activeAssignment.status === 'EXPLANATION_MEETING' && (
                          <div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                              Walkthrough explanation meeting in progress. Join room below.
                            </p>
                            {meetings.filter(m => m.type === 'EXPLANATION').map(meet => (
                              <div key={meet.id} className="call-workspace">
                                <div className="video-feed">
                                  <div className="video-avatar">{user.role === 'STUDENT' ? 'ES' : 'ST'}</div>
                                  <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>
                                    {user.role === 'STUDENT' ? 'Assigned Expert Tutor' : user.name}
                                  </span>
                                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    Link: <a href={meet.meetingLink} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-info)' }}>{meet.meetingLink}</a>
                                  </span>
                                  <div className="call-controls">
                                    <button className="btn-call-round">🎤</button>
                                    <button className="btn-call-round">📹</button>
                                    <button className="btn-call-round hangup">🛑</button>
                                  </div>
                                </div>
                                <div className="call-sidebar">
                                  <div className="call-sidebar-title">Walkthrough Details</div>
                                  <div className="call-sidebar-content">
                                    {user.role === 'STUDENT' ? (
                                      <div>
                                        <h4 style={{ fontSize: '0.85rem', fontWeight: '600' }}>Confirm Learning</h4>
                                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem', marginBottom: '1rem' }}>
                                          Confirm that the expert walked you through the concepts and code implementation.
                                        </p>
                                        <button className="btn btn-success" style={{ width: '100%', fontSize: '0.8rem' }} onClick={() => handleConfirmNotes(meet.id)}>
                                          Accept Tutoring Delivery
                                        </button>
                                      </div>
                                    ) : (
                                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                        Walk the student through the Spring Boot implementations and explain the concepts.
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* DELIVERED / CLOSE WORKFLOW */}
                        {activeAssignment.status === 'DELIVERED' && (
                          <div>
                            {user.role === 'ADMIN' ? (
                              <div>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                                  Delivery confirmed. Process payout calculation (70% share) and release it.
                                </p>
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                  <button className="btn btn-primary" onClick={handleApprovePayout}>
                                    1. Calculate & Approve Payout Share
                                  </button>
                                  <button className="btn btn-success" onClick={handleReleasePayout}>
                                    2. Release Payout & Close Task
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                Awaiting Admin confirmation and Expert payout release.
                              </p>
                            )}
                          </div>
                        )}

                        {/* CLOSED */}
                        {activeAssignment.status === 'CLOSED' && (
                          <p style={{ color: 'var(--accent-success)', fontWeight: '600', fontSize: '0.95rem' }}>
                            ✓ Case completed successfully. Expert paid out and order closed.
                          </p>
                        )}
                      </div>

                      {/* DOCUMENT MANAGER CARD */}
                      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem' }}>
                          Document Storage
                        </h3>
                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-glass)' }}>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <label className="form-label">Purpose</label>
                            <select className="form-select" style={{ width: '220px' }} value={uploadFileType} onChange={e => setUploadFileType(e.target.value)}>
                              <option value="ORIGINAL_ASSIGNMENT">ORIGINAL_ASSIGNMENT</option>
                              <option value="STUDENT_REFERENCE">STUDENT_REFERENCE</option>
                              {user.role === 'EXPERT' && <option value="EXPERT_DRAFT">EXPERT_DRAFT</option>}
                              {user.role === 'EXPERT' && <option value="EXPLANATION_DOCUMENT">EXPLANATION_DOCUMENT</option>}
                            </select>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                            <input type="file" id="general-file-upload" style={{ display: 'none' }} onChange={handleUploadFile} />
                            <label htmlFor="general-file-upload" className="btn btn-secondary">
                              Choose File & Upload
                            </label>
                          </div>
                        </div>

                        {uploadedFiles.length === 0 ? (
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>No documents uploaded.</p>
                        ) : (
                          <div className="files-grid">
                            {uploadedFiles.map(file => (
                              <div key={file.id} className="file-card">
                                <div className="file-icon">📄</div>
                                <div className="file-info">
                                  <div className="file-name" title={file.originalFileName}>{file.originalFileName}</div>
                                  <div className="file-meta">
                                    <span>Purpose: {file.fileType}</span><br />
                                    <span>Size: {(file.fileSize / 1024).toFixed(1)} KB</span>
                                  </div>
                                  <a
                                    href={`${API_BASE}/files/download?key=${file.storageKey}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn-secondary"
                                    style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', marginTop: '0.5rem', display: 'inline-block' }}
                                  >
                                    Download
                                  </a>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* SECURED CHAT INTERFACE WITH PRIVACY AUDIT */}
                      <div className="glass-panel" style={{ padding: '0', overflow: 'hidden' }}>
                        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-glass)', background: 'rgba(0,0,0,0.01)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                          <div>
                            <h3 style={{ fontSize: '1.05rem', fontWeight: '600', margin: 0 }}>Platform Chat Workspace</h3>
                            <p style={{ fontSize: '0.75rem', color: 'var(--accent-danger)', margin: '0.15rem 0 0' }}>
                              🔒 Privacy Guard Active. Direct contact details sharing is disabled.
                            </p>
                          </div>
                          <input
                            type="text"
                            className="form-input"
                            placeholder="Search messages..."
                            value={chatSearchQuery}
                            onChange={e => setChatSearchQuery(e.target.value)}
                            style={{ maxWidth: '210px', padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}
                          />
                        </div>

                        <div className="chat-container">
                          <div className="chat-messages">
                            {chatMessages.length === 0 ? (
                              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', margin: 'auto' }}>
                                Send a message to start collaborating!
                              </p>
                            ) : (
                              chatMessages
                                .filter(m => !chatSearchQuery.trim() || (m.messageText || '').toLowerCase().includes(chatSearchQuery.toLowerCase()) || (m.attachmentName || '').toLowerCase().includes(chatSearchQuery.toLowerCase()))
                                .map(msg => {
                                const isSentByMe = msg.senderId === user.id;
                                return (
                                  <div
                                    key={msg.id}
                                    className={`chat-bubble ${isSentByMe ? 'sent' : 'received'} ${msg.containsContactInfo ? 'redacted' : ''}`}
                                  >
                                    <span style={{ fontSize: '0.7rem', fontWeight: 'bold', display: 'block', color: 'rgba(255, 255, 255, 0.7)' }}>
                                      {isSentByMe ? 'You' : 'Collaborator'}
                                    </span>
                                    <div>{msg.messageText}</div>
                                    {msg.attachmentName && (
                                      <div style={{ marginTop: '0.35rem', fontSize: '0.78rem', padding: '0.25rem 0.5rem', borderRadius: '6px', background: 'rgba(255,255,255,0.15)' }}>
                                        📎 {msg.attachmentName}
                                      </div>
                                    )}
                                    {msg.containsContactInfo && (
                                      <div className="redacted-warning">
                                        ⚠️ Contact info redacted (Privacy Guard)
                                      </div>
                                    )}
                                    <div className="chat-time" style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                                      <span>{localizeTime(msg.createdAt)}</span>
                                      {isSentByMe && (
                                        <span style={{ fontWeight: 600, opacity: 0.9 }}>
                                          {msg.isRead ? '✓✓ Read' : '✓ Sent'}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })
                            )}
                            {typingUser && (
                              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontStyle: 'italic', padding: '0.25rem 0.5rem' }}>
                                {typingUser} is typing...
                              </div>
                            )}
                            <div ref={chatEndRef} />
                          </div>

                          {chatAttachment && (
                            <div style={{ padding: '0.35rem 1rem', fontSize: '0.78rem', background: 'rgba(79,70,229,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span>📎 Attached: <strong>{chatAttachment.name}</strong></span>
                              <button type="button" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent-danger)' }} onClick={() => setChatAttachment(null)}>✕</button>
                            </div>
                          )}

                          <div className="chat-input-bar">
                            <label className="btn btn-secondary" style={{ padding: '0.45rem 0.7rem', cursor: 'pointer', margin: 0 }} title="Attach file">
                              📎
                              <input
                                type="file"
                                style={{ display: 'none' }}
                                onChange={e => {
                                  const f = e.target.files?.[0];
                                  if (f) setChatAttachment({ name: f.name, url: `/uploads/${f.name}` });
                                }}
                              />
                            </label>
                            <input
                              type="text"
                              className="form-input"
                              placeholder="Type message... (e.g. email me at test@gmail.com)"
                              value={typedMessage}
                              onChange={e => {
                                setTypedMessage(e.target.value);
                                if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                                  wsRef.current.send(JSON.stringify({ type: 'TYPING', senderId: user.id, senderName: user.name, isTyping: e.target.value.length > 0 }));
                                }
                              }}
                              onKeyDown={e => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleSendMessage(null);
                                }
                              }}
                            />
                            <button type="button" className="btn btn-primary" onClick={() => handleSendMessage(null)}>
                              Send
                            </button>
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* Sidebar Timeline Trackers and Audit logs */}
                    <div>
                      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem' }}>
                          Lifecycle Tracker
                        </h3>
                        <div className="timeline-tracker">
                          <div className={`timeline-step ${['PENDING_PAYMENT', 'PAID'].includes(activeAssignment.status) ? 'active' : 'completed'
                            }`}>
                            <div className="timeline-marker">1</div>
                            <div className="timeline-content">
                              <div className="timeline-title">Submitted</div>
                              <div className="timeline-desc">Awaiting expert assign</div>
                            </div>
                          </div>

                          <div className={`timeline-step ${['ASSIGNED', 'REQUIREMENT_MEETING', 'REQUIREMENT_CONFIRMED'].includes(activeAssignment.status) ? 'active' :
                            ['PENDING_PAYMENT', 'PAID'].includes(activeAssignment.status) ? '' : 'completed'
                            }`}>
                            <div className="timeline-marker">2</div>
                            <div className="timeline-content">
                              <div className="timeline-title">Expert Assigned</div>
                              <div className="timeline-desc">Tutor allocated &amp; requirements aligned</div>
                            </div>
                          </div>

                          <div className={`timeline-step ${activeAssignment.status === 'IN_PROGRESS' ? 'active' :
                            ['PENDING_PAYMENT', 'PAID', 'ASSIGNED', 'REQUIREMENT_MEETING', 'REQUIREMENT_CONFIRMED'].includes(activeAssignment.status) ? '' : 'completed'
                            }`}>
                            <div className="timeline-marker">3</div>
                            <div className="timeline-content">
                              <div className="timeline-title">In Progress</div>
                              <div className="timeline-desc">Expert preparing materials</div>
                            </div>
                          </div>

                          <div className={`timeline-step ${['ADMIN_REVIEW', 'REVISION_REQUIRED'].includes(activeAssignment.status) ? 'active' :
                            ['PENDING_PAYMENT', 'PAID', 'ASSIGNED', 'REQUIREMENT_MEETING', 'REQUIREMENT_CONFIRMED', 'IN_PROGRESS'].includes(activeAssignment.status) ? '' : 'completed'
                            }`}>
                            <div className="timeline-marker">4</div>
                            <div className="timeline-content">
                              <div className="timeline-title">Admin Review</div>
                              <div className="timeline-desc">Quality check &amp; approval</div>
                            </div>
                          </div>

                          <div className={`timeline-step ${['COMPLETED', 'EXPLANATION_MEETING'].includes(activeAssignment.status) ? 'active' :
                            ['PENDING_PAYMENT', 'PAID', 'ASSIGNED', 'REQUIREMENT_MEETING', 'REQUIREMENT_CONFIRMED', 'IN_PROGRESS', 'ADMIN_REVIEW', 'REVISION_REQUIRED'].includes(activeAssignment.status) ? '' : 'completed'
                            }`}>
                            <div className="timeline-marker">5</div>
                            <div className="timeline-content">
                              <div className="timeline-title">Walkthrough</div>
                              <div className="timeline-desc">Explanation session &amp; materials</div>
                            </div>
                          </div>

                          <div className={`timeline-step ${['DELIVERED', 'CLOSED'].includes(activeAssignment.status) ? 'completed' : ''
                            }`}>
                            <div className="timeline-marker">6</div>
                            <div className="timeline-content">
                              <div className="timeline-title">Delivered</div>
                              <div className="timeline-desc">Final approved documents available</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Audit Logs */}
                      <div className="glass-panel" style={{ padding: '1.5rem' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem' }}>
                          Project History (Audit Trail)
                        </h3>
                        <div style={{ maxHeight: '350px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                          {auditTrail.length === 0 ? (
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>No history logged yet</p>
                          ) : (
                            auditTrail.map(log => (
                              <div key={log.id} style={{
                                padding: '0.75rem',
                                background: 'rgba(0,0,0,0.01)',
                                border: '1px solid var(--border-glass)',
                                borderRadius: 'var(--radius-sm)'
                              }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--accent-primary)' }}>{log.action}</span>
                                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{localizeTime(log.createdAt)}</span>
                                </div>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{log.description}</p>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

          {showLogoutConfirm && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 1100
          }}
        >
          <div className="glass-panel" style={{ width: '100%', maxWidth: '380px', padding: '1.75rem', background: '#fff' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '0.5rem' }}>Confirm Logout</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Are you sure you want to log out of your AV Overseas account?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setShowLogoutConfirm(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ background: 'var(--accent-danger)', borderColor: 'var(--accent-danger)' }}
                onClick={() => {
                  setShowLogoutConfirm(false);
                  logout();
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Instant Toast Notification */}
          {paymentToast && (
            <div className="toast-popup">
              <div style={{ fontSize: '1.5rem' }}>🎉</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '700', fontSize: '0.85rem', color: 'var(--accent-success)' }}>
                  {paymentToast.title}
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                  {paymentToast.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPaymentToast(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', color: 'var(--text-muted)' }}
              >
                ✕
              </button>
            </div>
          )}

          {/* Pop-up Notification Modal for Payment Successful */}
          {paymentSuccessModal && (
            <div className="modal-overlay" onClick={() => setPaymentSuccessModal(null)}>
              <div className="payment-popup-card" onClick={e => e.stopPropagation()}>
                <div className="payment-popup-header">
                  <div className="payment-success-icon">✓</div>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: '700' }}>Payment Successful</h2>
                  <p style={{ fontSize: '0.85rem', opacity: 0.95, marginTop: '0.25rem' }}>
                    Your tutoring deposit has been confirmed.
                  </p>
                </div>

                <div className="payment-popup-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-glass)', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Amount Paid:</span>
                    <strong style={{ color: 'var(--accent-success)', fontSize: '1.15rem' }}>${paymentSuccessModal.amount.toFixed(2)} USD</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    <span>Project Topic:</span>
                    <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{paymentSuccessModal.assignmentTitle}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span>Transaction Reference:</span>
                    <span style={{ fontFamily: 'monospace' }}>{paymentSuccessModal.txnId}</span>
                  </div>

                  {/* Clean Success Message Banner */}
                  <div style={{
                    background: 'rgba(16, 185, 129, 0.08)',
                    border: '1px solid rgba(16, 185, 129, 0.25)',
                    padding: '0.85rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    margin: '1.25rem 0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem'
                  }}>
                    <span style={{ fontSize: '1.4rem' }}>🎉</span>
                    <div style={{ fontSize: '0.82rem', color: '#065f46', lineHeight: '1.4' }}>
                      <strong>Payment Received!</strong> Your order has been placed. An expert tutor is being assigned to your project.
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.25rem' }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ width: '100%', fontSize: '0.9rem', padding: '0.65rem 1.25rem', fontWeight: '600' }}
                      onClick={() => setPaymentSuccessModal(null)}
                    >
                      Continue to Workspace
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Interactive Meeting Details & Notes Modal */}
          {selectedMeeting && (
            <div className="modal-overlay" onClick={() => setSelectedMeeting(null)}>
              <div className="modal-container" style={{ maxWidth: '780px', width: '92vw', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-glass)', paddingBottom: '1.25rem', marginBottom: '1.5rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem' }}>
                      <span className="badge badge-info">{selectedMeeting.typeLabel || selectedMeeting.type}</span>
                      {getMeetingStatusBadge(selectedMeeting.status)}
                    </div>
                    <h3 style={{ fontSize: '1.35rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
                      {selectedMeeting.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}
                    onClick={() => setSelectedMeeting(null)}
                  >
                    ✕ Close
                  </button>
                </div>

                {/* Session Info Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', background: '#f8fafc', padding: '1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', border: '1px solid var(--border-glass)' }}>
                  <div>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Student</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.3rem' }}>
                      <div className="user-avatar-circle" style={{ width: '28px', height: '28px', fontSize: '0.7rem' }}>
                        {selectedMeeting.studentName?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'ST'}
                      </div>
                      <div>
                        <div style={{ fontWeight: '600', fontSize: '0.85rem' }}>{selectedMeeting.studentName}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{selectedMeeting.studentEmail}</div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Expert Mentor</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.3rem' }}>
                      <div className="user-avatar-circle" style={{ width: '28px', height: '28px', fontSize: '0.7rem', background: '#6366f1' }}>
                        {selectedMeeting.expertName?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'EX'}
                      </div>
                      <div>
                        <div style={{ fontWeight: '600', fontSize: '0.85rem' }}>{selectedMeeting.expertName}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{selectedMeeting.expertEmail}</div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Date, Time & Duration</span>
                    <div style={{ fontWeight: '600', fontSize: '0.85rem', marginTop: '0.3rem' }}>
                      📅 {localizeDate(selectedMeeting.scheduledAt)} • {localizeTimeOnly(selectedMeeting.scheduledAt)}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      ⏱️ {selectedMeeting.durationMinutes || 45} minutes session
                    </div>
                  </div>

                  <div>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Video Platform & Link</span>
                    <div style={{ fontWeight: '700', fontSize: '0.86rem', marginTop: '0.25rem', color: getMeetingPlatformInfo(selectedMeeting.meetingLink || selectedMeeting.platform).color }}>
                      {getMeetingPlatformInfo(selectedMeeting.meetingLink || selectedMeeting.platform).icon} {getMeetingPlatformInfo(selectedMeeting.meetingLink || selectedMeeting.platform).name}
                    </div>
                    {selectedMeeting.meetingLink && (
                      <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.45rem', flexWrap: 'wrap' }}>
                        <a
                          href={selectedMeeting.meetingLink.startsWith('http') ? selectedMeeting.meetingLink : `https://${selectedMeeting.meetingLink}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary"
                          style={{ fontSize: '0.72rem', padding: '0.25rem 0.6rem', fontWeight: '700', background: getMeetingPlatformInfo(selectedMeeting.meetingLink).color, borderColor: getMeetingPlatformInfo(selectedMeeting.meetingLink).color }}
                        >
                          🚀 Join Call
                        </a>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ fontSize: '0.72rem', padding: '0.25rem 0.55rem' }}
                          onClick={() => {
                            navigator.clipboard.writeText(selectedMeeting.meetingLink);
                            alert('Meeting link copied to clipboard!');
                          }}
                        >
                          📋 Copy
                        </button>
                        <a
                          href={getGoogleCalendarUrl(selectedMeeting)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary"
                          style={{ fontSize: '0.72rem', padding: '0.25rem 0.55rem' }}
                          title="Sync session to Google Calendar"
                        >
                          📅 Calendar
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Purpose */}
                {selectedMeeting.purpose && (
                  <div style={{ marginBottom: '1.5rem', background: '#ffffff', padding: '1rem 1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Purpose & Objectives</span>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', marginTop: '0.35rem', lineHeight: '1.5' }}>
                      {selectedMeeting.purpose}
                    </p>
                  </div>
                )}

                {/* Interactive Notes Form */}
                <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-glass)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h4 style={{ fontSize: '1rem', fontWeight: '700', margin: 0 }}>
                      📝 Meeting Discussion Notes & Action Items
                    </h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Editable by Admin & Expert
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label" style={{ fontSize: '0.8rem' }}>1. Discussion Summary</label>
                      <textarea
                        className="form-textarea"
                        rows="3"
                        placeholder="Key discussion topics, questions asked, and points covered during the mentorship session..."
                        value={meetingNotesForm.discussionSummary}
                        onChange={e => setMeetingNotesForm({ ...meetingNotesForm, discussionSummary: e.target.value })}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label" style={{ fontSize: '0.8rem' }}>2. Student Requirements / Preferences</label>
                        <textarea
                          className="form-textarea"
                          rows="2"
                          placeholder="Student targets, university choices, timeline..."
                          value={meetingNotesForm.studentRequirements}
                          onChange={e => setMeetingNotesForm({ ...meetingNotesForm, studentRequirements: e.target.value })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label" style={{ fontSize: '0.8rem' }}>3. Expert Recommendations & Guidance</label>
                        <textarea
                          className="form-textarea"
                          rows="2"
                          placeholder="Mentor advice, test prep, SOP recommendations..."
                          value={meetingNotesForm.recommendations}
                          onChange={e => setMeetingNotesForm({ ...meetingNotesForm, recommendations: e.target.value })}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label" style={{ fontSize: '0.8rem' }}>4. Follow-up Actions & Deliverables</label>
                        <textarea
                          className="form-textarea"
                          rows="2"
                          placeholder="Tasks to be completed before next session..."
                          value={meetingNotesForm.followUpActions}
                          onChange={e => setMeetingNotesForm({ ...meetingNotesForm, followUpActions: e.target.value })}
                        />
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div className="form-group">
                          <label className="form-label" style={{ fontSize: '0.8rem' }}>5. Next Meeting Date / Target</label>
                          <input
                            type="text"
                            className="form-input"
                            placeholder="e.g. 28 Aug 2026 or Next Monday 6 PM"
                            value={meetingNotesForm.nextMeetingDate}
                            onChange={e => setMeetingNotesForm({ ...meetingNotesForm, nextMeetingDate: e.target.value })}
                          />
                        </div>

                        <div className="form-group">
                          <label className="form-label" style={{ fontSize: '0.8rem' }}>Session Status</label>
                          <select
                            className="form-input"
                            value={meetingNotesForm.status}
                            onChange={e => setMeetingNotesForm({ ...meetingNotesForm, status: e.target.value })}
                          >
                            <option value="UPCOMING">Upcoming</option>
                            <option value="LIVE">Live Now</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="CANCELLED">Cancelled</option>
                            <option value="NO_SHOW">No Show</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setSelectedMeeting(null)}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ fontWeight: '700' }}
                        onClick={() => handleUpdateMeetingNotes(selectedMeeting.id)}
                      >
                        💾 Save Notes & Update Session
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Schedule New Meeting Modal */}
          {showScheduleModal && (
            <div className="modal-overlay" onClick={() => setShowScheduleModal(false)}>
              <div className="modal-container" style={{ maxWidth: '640px', width: '92vw' }} onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-glass)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: '700', margin: 0 }}>
                    ➕ Schedule New Mentorship Meeting
                  </h3>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '0.35rem 0.65rem', fontSize: '0.85rem' }}
                    onClick={() => setShowScheduleModal(false)}
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleScheduleNewMeeting} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Meeting Title *</label>
                    <input
                      type="text"
                      className="form-input"
                      required
                      placeholder="e.g. University Selection & Profile Evaluation"
                      value={newMeetingForm.title}
                      onChange={e => setNewMeetingForm({ ...newMeetingForm, title: e.target.value })}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label">Student Attendee *</label>
                      <select
                        className="form-input"
                        required
                        value={newMeetingForm.studentId}
                        onChange={e => setNewMeetingForm({ ...newMeetingForm, studentId: e.target.value })}
                      >
                        <option value="">-- Select Student --</option>
                        {studentsList.map(s => (
                          <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Expert Mentor</label>
                      <select
                        className="form-input"
                        value={newMeetingForm.expertId}
                        onChange={e => setNewMeetingForm({ ...newMeetingForm, expertId: e.target.value })}
                      >
                        <option value="">-- Auto-assign / Select Expert --</option>
                        {expertsList.map(exp => (
                          <option key={exp.id} value={exp.id}>{exp.name} ({exp.email})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label">Meeting Type *</label>
                      <select
                        className="form-input"
                        value={newMeetingForm.type}
                        onChange={e => setNewMeetingForm({ ...newMeetingForm, type: e.target.value })}
                      >
                        <option value="REQUIREMENT_DISCUSSION">Requirement Discussion</option>
                        <option value="ACADEMIC_COUNSELING">Academic Counseling</option>
                        <option value="TUTORING_SESSION">Tutoring Session</option>
                        <option value="MOCK_INTERVIEW">Mock Interview</option>
                        <option value="UNIVERSITY_SELECTION">University Selection</option>
                        <option value="APPLICATION_GUIDANCE">Application Guidance</option>
                        <option value="EXPLANATION">Solution Walkthrough</option>
                        <option value="FOLLOW_UP_MEETING">Follow-up Meeting</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Meeting Platform *</label>
                      <select
                        className="form-input"
                        value={newMeetingForm.platform}
                        onChange={e => {
                          const plat = e.target.value;
                          setNewMeetingForm(prev => ({
                            ...prev,
                            platform: plat,
                            meetingLink: plat === 'Google Meet' ? generateMeetingLink('GOOGLE_MEET') : plat === 'Zoom' ? generateMeetingLink('ZOOM') : prev.meetingLink
                          }));
                        }}
                      >
                        <option value="Google Meet">🎥 Google Meet (meet.google.com)</option>
                        <option value="Zoom">💻 Zoom Meeting (zoom.us)</option>
                        <option value="Jitsi">🌐 Jitsi Meet (In-Browser)</option>
                      </select>
                    </div>
                  </div>

                  {/* Instant Link Generator & Custom URL */}
                  <div className="form-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', flexWrap: 'wrap', gap: '0.4rem' }}>
                      <label className="form-label" style={{ margin: 0, fontWeight: '700' }}>
                        🔗 Session Video Meeting Link
                      </label>
                      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem', background: '#e8f0fe', color: '#1a73e8', borderColor: '#d2e3fc', fontWeight: '700' }}
                          onClick={() => setNewMeetingForm(prev => ({ ...prev, platform: 'Google Meet', meetingLink: generateMeetingLink('GOOGLE_MEET') }))}
                        >
                          ⚡ Generate Google Meet
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem', background: '#e6f4ff', color: '#0958d9', borderColor: '#91caff', fontWeight: '700' }}
                          onClick={() => setNewMeetingForm(prev => ({ ...prev, platform: 'Zoom', meetingLink: generateMeetingLink('ZOOM') }))}
                        >
                          ⚡ Generate Zoom Link
                        </button>
                        <a
                          href="https://meet.new"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary"
                          style={{ fontSize: '0.72rem', padding: '0.2rem 0.45rem' }}
                          title="Create official Google Meet room"
                        >
                          meet.new
                        </a>
                      </div>
                    </div>
                    <input
                      type="url"
                      className="form-input"
                      placeholder="e.g. https://meet.google.com/abc-defg-hij or https://zoom.us/j/..."
                      value={newMeetingForm.meetingLink || ''}
                      onChange={e => setNewMeetingForm(prev => ({ ...prev, meetingLink: e.target.value }))}
                    />
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>
                      Auto-filled with instant room URL. You can also paste your own Google Meet / Zoom link.
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label">Scheduled Date & Time *</label>
                      <input
                        type="datetime-local"
                        className="form-input"
                        required
                        value={newMeetingForm.scheduledAt}
                        onChange={e => setNewMeetingForm({ ...newMeetingForm, scheduledAt: e.target.value })}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Duration (Minutes)</label>
                      <select
                        className="form-input"
                        value={newMeetingForm.durationMinutes}
                        onChange={e => setNewMeetingForm({ ...newMeetingForm, durationMinutes: Number(e.target.value) })}
                      >
                        <option value="30">30 minutes</option>
                        <option value="45">45 minutes</option>
                        <option value="60">60 minutes</option>
                        <option value="90">90 minutes</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Session Purpose / Agenda</label>
                    <textarea
                      className="form-textarea"
                      rows="2"
                      placeholder="Outline the objectives, topics to discuss, or prep requirements..."
                      value={newMeetingForm.purpose}
                      onChange={e => setNewMeetingForm({ ...newMeetingForm, purpose: e.target.value })}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setShowScheduleModal(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      style={{ fontWeight: '700' }}
                    >
                      📅 Schedule Session
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Interactive Payment Details Modal */}
          {selectedPayment && (
            <div className="modal-overlay" onClick={() => setSelectedPayment(null)}>
              <div className="modal-container" style={{ maxWidth: '640px', width: '92vw' }} onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-glass)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span style={{ fontSize: '1.3rem' }}>💳</span>
                    <div>
                      <h3 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
                        Payment Details & Verification Receipt
                      </h3>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Razorpay Gateway Transaction Reference
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '0.35rem 0.65rem', fontSize: '0.85rem' }}
                    onClick={() => setSelectedPayment(null)}
                  >
                    ✕ Close
                  </button>
                </div>

                {/* Student Info Card */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', background: '#f8fafc', padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-glass)', marginBottom: '1.25rem' }}>
                  <div className="user-avatar-circle" style={{ width: '42px', height: '42px', fontSize: '0.95rem', fontWeight: '700' }}>
                    {selectedPayment.studentName ? selectedPayment.studentName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'ST'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontWeight: '800', fontSize: '0.95rem', color: 'var(--text-primary)' }}>{selectedPayment.studentName || 'Student'}</span>
                      <span className="badge badge-success" style={{ fontSize: '0.68rem', padding: '0.15rem 0.45rem' }}>Verified Payer</span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>{selectedPayment.studentEmail}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Amount Deposited</span>
                    <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#059669' }}>
                      ${Number(selectedPayment.amount || 0).toFixed(2)} {selectedPayment.currency || 'USD'}
                    </div>
                  </div>
                </div>

                {/* Payment Details 2-Column Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.85rem', marginBottom: '1.25rem' }}>
                  <div style={{ background: '#ffffff', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Transaction ID</span>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.25rem' }}>
                      <span style={{ fontFamily: 'monospace', fontWeight: '700', fontSize: '0.86rem', color: 'var(--text-primary)' }}>
                        {selectedPayment.providerPaymentId || (selectedPayment.id ? 'pay_' + selectedPayment.id.slice(0, 10) : 'pay_live_001')}
                      </span>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ fontSize: '0.68rem', padding: '0.2rem 0.45rem' }}
                        onClick={() => {
                          navigator.clipboard.writeText(selectedPayment.providerPaymentId || selectedPayment.id);
                          alert('Transaction ID copied to clipboard!');
                        }}
                      >
                        Copy
                      </button>
                    </div>
                  </div>

                  <div style={{ background: '#ffffff', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Payment Gateway</span>
                    <div style={{ fontWeight: '700', fontSize: '0.86rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                      ⚡ {selectedPayment.provider || 'Razorpay Checkout'}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Verified Signature & Webhook</div>
                  </div>

                  <div style={{ background: '#ffffff', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Date & Timestamp</span>
                    <div style={{ fontWeight: '700', fontSize: '0.86rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                      📅 {localizeTime(selectedPayment.createdAt)}
                    </div>
                  </div>

                  <div style={{ background: '#ffffff', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Verification Status</span>
                    <div style={{ marginTop: '0.25rem' }}>
                      <span className="badge badge-success" style={{ fontWeight: '700', fontSize: '0.8rem' }}>
                        ✓ {selectedPayment.status || 'PAID / COMPLETED'}
                      </span>
                    </div>
                  </div>

                  <div style={{ background: '#ffffff', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Assignment / Course</span>
                    <div style={{ fontWeight: '700', fontSize: '0.86rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                      {selectedPayment.assignmentTitle || 'Academic Tutoring Project'}
                    </div>
                  </div>

                  <div style={{ background: '#ffffff', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Subject Domain</span>
                    <div style={{ marginTop: '0.25rem' }}>
                      <span className="badge badge-info" style={{ fontWeight: '600', fontSize: '0.78rem' }}>
                        📚 {selectedPayment.subject || 'Academic'}
                      </span>
                    </div>
                  </div>

                  {selectedPayment.universityName && (
                    <div style={{ background: '#ffffff', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>University</span>
                      <div style={{ fontWeight: '700', fontSize: '0.86rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                        🏛️ {selectedPayment.universityName}
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setSelectedPayment(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Interactive Expert Payout Details Modal */}
          {selectedPayout && (
            <div className="modal-overlay" onClick={() => setSelectedPayout(null)}>
              <div className="modal-container" style={{ maxWidth: '640px', width: '92vw' }} onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-glass)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span style={{ fontSize: '1.3rem' }}>💰</span>
                    <div>
                      <h3 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
                        Expert Payout Details & Remuneration
                      </h3>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Platform Compensation Breakdown (Tutor Allocation)
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '0.35rem 0.65rem', fontSize: '0.85rem' }}
                    onClick={() => setSelectedPayout(null)}
                  >
                    ✕ Close
                  </button>
                </div>

                {/* Expert Info Card */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', background: '#f8fafc', padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-glass)', marginBottom: '1.25rem' }}>
                  <div className="user-avatar-circle" style={{ width: '42px', height: '42px', fontSize: '0.95rem', fontWeight: '700', background: '#6366f1' }}>
                    {selectedPayout.expertName ? selectedPayout.expertName.replace(/\s*\([^)]*\)/g, '').trim().split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'EX'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontWeight: '800', fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                        {selectedPayout.expertName ? selectedPayout.expertName.replace(/\s*\([^)]*\)/g, '').trim() : 'Expert Mentor'}
                      </span>
                      <span className="badge badge-info" style={{ fontSize: '0.68rem', padding: '0.15rem 0.45rem' }}>Approved Mentor</span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>{selectedPayout.expertEmail}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Expert Payout Amount</span>
                    <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#4f46e5' }}>
                      ${Number(selectedPayout.amount || 0).toFixed(2)} USD
                    </div>
                  </div>
                </div>

                {/* Payout Details 2-Column Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.85rem', marginBottom: '1.25rem' }}>
                  <div style={{ background: '#ffffff', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Payout Reference ID</span>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.25rem' }}>
                      <span style={{ fontFamily: 'monospace', fontWeight: '700', fontSize: '0.86rem', color: 'var(--text-primary)' }}>
                        PO_{selectedPayout.id ? selectedPayout.id.slice(0, 8).toUpperCase() : 'LIVE_001'}
                      </span>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ fontSize: '0.68rem', padding: '0.2rem 0.45rem' }}
                        onClick={() => {
                          navigator.clipboard.writeText('PO_' + (selectedPayout.id ? selectedPayout.id.slice(0, 8).toUpperCase() : 'LIVE_001'));
                          alert('Payout ID copied to clipboard!');
                        }}
                      >
                        Copy
                      </button>
                    </div>
                  </div>

                  <div style={{ background: '#ffffff', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Payout Status</span>
                    <div style={{ marginTop: '0.25rem' }}>
                      <span className={`badge ${selectedPayout.status === 'RELEASED' ? 'badge-success' :
                        selectedPayout.status === 'APPROVED' ? 'badge-info' : 'badge-pending'
                        }`} style={{ fontWeight: '700', fontSize: '0.8rem' }}>
                        {selectedPayout.status === 'RELEASED' ? '✓ Disbursed / Released' :
                          selectedPayout.status === 'APPROVED' ? '⏳ Approved in Escrow' : 'Pending Milestone'}
                      </span>
                    </div>
                  </div>

                  <div style={{ background: '#ffffff', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Total Student Deposit</span>
                    <div style={{ fontWeight: '700', fontSize: '0.88rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                      ${Number(selectedPayout.totalOrderAmount || 150).toFixed(2)} USD
                    </div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>100% Student Checkout Value</div>
                  </div>

                  <div style={{ background: '#ffffff', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Platform Retained Share</span>
                    <div style={{ fontWeight: '700', fontSize: '0.88rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                      ${(Number(selectedPayout.totalOrderAmount || 150) * 0.30).toFixed(2)} USD
                    </div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Operational & Platform Fee</div>
                  </div>

                  <div style={{ background: '#ffffff', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Course / Assignment</span>
                    <div style={{ fontWeight: '700', fontSize: '0.86rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                      {selectedPayout.assignmentTitle || 'Mentoring Case'}
                    </div>
                  </div>

                  <div style={{ background: '#ffffff', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Student Payer</span>
                    <div style={{ fontWeight: '700', fontSize: '0.86rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                      🎓 {selectedPayout.studentName || 'Registered Student'}
                    </div>
                  </div>

                  <div style={{ gridColumn: 'span 2', background: '#ffffff', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Date & Timestamp</span>
                    <div style={{ fontWeight: '700', fontSize: '0.86rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                      📅 {localizeTime(selectedPayout.releasedAt || selectedPayout.approvedAt || selectedPayout.createdAt)}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                  {user?.role === 'ADMIN' && selectedPayout.status === 'APPROVED' && selectedPayout.assignmentId && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ fontWeight: '700' }}
                      onClick={() => {
                        handleReleasePayout(selectedPayout.assignmentId);
                        setSelectedPayout(null);
                      }}
                    >
                      💸 Release Payout Funds
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setSelectedPayout(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
