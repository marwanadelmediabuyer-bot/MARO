import React, { useState } from 'react';
import { TeamMemberStats, User, UserRole, DirectMessage } from '../types';
import { 
  Users, 
  CheckCircle, 
  Layers, 
  TrendingUp, 
  Sparkles, 
  MessageSquare, 
  ChevronLeft,
  Shield,
  Plus,
  UserPlus,
  Trash2,
  Camera,
  Check,
  Edit2,
  Lock,
  Unlock,
  AlertCircle,
  Eye,
  Search
} from 'lucide-react';

interface TeamDashboardProps {
  teamStats: TeamMemberStats[];
  currentUser: User;
  darkMode: boolean;
  usersList: User[];
  onAddUser: (name: string, username: string, role: UserRole, customTitle: string, avatarUrl: string, email?: string, password?: string) => void;
  onUpdateUser: (id: string, updatedFields: Partial<User & { customTitle?: string }>) => void;
  onDeleteUser: (id: string) => void;
  onWipeAllData?: () => void;
}

export default function TeamDashboard({ 
  teamStats, 
  currentUser, 
  darkMode,
  usersList = [],
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  onWipeAllData
}: TeamDashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<'stats' | 'management' | 'chat'>('stats');

  // Direct Messenger (Talk to Employee) States
  const [messages, setMessages] = useState<DirectMessage[]>([
    {
      id: 'm-1',
      senderId: 'u-1',
      senderName: 'أ. طارق عبد العزيز',
      receiverId: 'u-3',
      receiverName: 'م. تامر الشافعي',
      content: 'مرحباً تامر، هل تم مراجعة إحصائيات بكسل الفيس بوك لحملة مكيفات السبلت الجديدة؟',
      timestamp: 'اليوم، 10:15 ص'
    },
    {
      id: 'm-2',
      senderId: 'u-3',
      senderName: 'م. تامر الشافعي',
      receiverId: 'u-1',
      receiverName: 'أ. طارق عبد العزيز',
      content: 'أهلاً بك يا فندم! نعم، تم ربط بكسل المبيعات ويتم تحديث كلفة العميل المحتمل (Lead) تلقائياً لتصبح 45 ج.م للعميل الواحد.',
      timestamp: 'اليوم، 10:20 ص'
    },
    {
      id: 'm-3',
      senderId: 'u-1',
      senderName: 'أ. طارق عبد العزيز',
      receiverId: 'u-4',
      receiverName: 'أ. دينا الشربيني',
      content: 'دينا، يرجى تجهيز صياغة إعلانية لخصومات تكييف كونسيلد (مخفي) للتجمع الخامس والشيخ زايد.',
      timestamp: 'أمس، 09:12 م'
    },
    {
      id: 'm-4',
      senderId: 'u-4',
      senderName: 'أ. دينا الشربيني',
      receiverId: 'u-1',
      receiverName: 'أ. طارق عبد العزيز',
      content: 'حاضر أستاذ طارق، سأرسل المسودة إلى جدول المحتويات تمهيداً للتصديق والاعتماد ليلة اليوم.',
      timestamp: 'أمس، 09:18 م'
    }
  ]);
  const [selectedChatUser, setSelectedChatUser] = useState<User | null>(null);
  const [typedMessage, setTypedMessage] = useState('');
  const [activeNotification, setActiveNotification] = useState<{ senderName: string; content: string; senderId: string; user: User } | null>(null);

  // GM Supervisory/Monitoring states for owner control over all communications
  const [supervisionMode, setSupervisionMode] = useState(false);
  const [supSenderId, setSupSenderId] = useState<string>('');
  const [supReceiverId, setSupReceiverId] = useState<string>('');

  const sendPrivateMessage = () => {
    if (!selectedChatUser) return;
    if (!typedMessage.trim()) return;

    const messageContent = typedMessage.trim();

    const newMessage: DirectMessage = {
      id: `m-custom-${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      receiverId: selectedChatUser.id,
      receiverName: selectedChatUser.name,
      content: messageContent,
      timestamp: 'الآن'
    };

    setMessages([...messages, newMessage]);
    setTypedMessage('');

    // If current logged-in user is NOT the GM, simulate immediate real-time notification to the General Manager (Owner - MALEK)
    if (currentUser.role !== UserRole.GENERAL_MANAGER) {
      setTimeout(() => {
        setActiveNotification({
          senderName: `${currentUser.name} ➔ ${selectedChatUser.name}`,
          content: `🚨 [إشعار المالك] أرسل رسالة إلكترونية فورية: "${messageContent}"`,
          senderId: currentUser.id,
          user: selectedChatUser
        });
      }, 1000);
    }

    // Trigger standard simulated automated reply to look smart & responsive
    setTimeout(() => {
      const autoReply: DirectMessage = {
        id: `m-reply-${Date.now()}`,
        senderId: selectedChatUser.id,
        senderName: selectedChatUser.name,
        receiverId: currentUser.id,
        receiverName: currentUser.name,
        content: `تم استلام رسالتك الإدارية وتنبيهك الإداري يا فندم بخصوص "${messageContent}"، جاري المراجعة وتطبيق التوجيه الفوري.`,
        timestamp: 'الآن'
      };
      setMessages(prev => [...prev, autoReply]);

      // If active user is GM, notify them that the employee replied
      if (currentUser.role === UserRole.GENERAL_MANAGER) {
        setActiveNotification({
          senderName: selectedChatUser.name,
          content: `تم استلام رسالتك الإدارية وتنبيهك الإداري يا فندم بخصوص "${messageContent}"...`,
          senderId: selectedChatUser.id,
          user: selectedChatUser
        });
      }
    }, 2500);
  };

  // Management tab states
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editRole, setEditRole] = useState<UserRole>(UserRole.CONTENT_CREATOR);
  const [editTitle, setEditTitle] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  
  // Custom 10-tier granular permissions state
  const [canViewDashboard, setCanViewDashboard] = useState(true);
  const [canViewContentPlanner, setCanViewContentPlanner] = useState(true);
  const [canViewApprovals, setCanViewApprovals] = useState(false);
  const [canViewMetaAnalytics, setCanViewMetaAnalytics] = useState(true);
  const [canEditAPI, setCanEditAPI] = useState(false);
  const [canViewBudget, setCanViewBudget] = useState(false);
  const [canViewTeam, setCanViewTeam] = useState(false);
  const [canViewSheets, setCanViewSheets] = useState(false);
  const [canViewReports, setCanViewReports] = useState(false);
  const [canViewLogs, setCanViewLogs] = useState(false);

  // New User Form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newRole, setNewRole] = useState<UserRole>(UserRole.MEDIA_BUYER);
  const [newTitle, setNewTitle] = useState('');
  const [newAvatar, setNewAvatar] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Email and SMTP Notification States
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('123456');
  const [newEmailMessage, setNewEmailMessage] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);

  // Security reset and Backup States (with React inline non-blocking confirmation dialogs)
  const [adminPassword, setAdminPassword] = useState('');
  const [wipeSuccess, setWipeSuccess] = useState(false);
  const [userToDeleteId, setUserToDeleteId] = useState<string | null>(null);
  const [showWipeConfirm, setShowWipeConfirm] = useState(false);

  const isGM = currentUser.role === UserRole.GENERAL_MANAGER;

  const handleSelectUserToEdit = (user: User) => {
    setEditingUserId(user.id);
    setEditName(user.name);
    setEditUsername(user.username);
    setEditRole(user.role);
    
    // Find custom job title in teamStats
    const currentStat = teamStats.find(t => t.id === user.id);
    setEditTitle(currentStat ? currentStat.role : getRoleArabicName(user.role));
    setEditAvatar(user.avatar);

    // Load custom permissions or fall back to defaults
    setCanViewDashboard(user.permissions?.canViewDashboard ?? true);
    setCanViewContentPlanner(user.permissions?.canViewContentPlanner ?? true);
    setCanViewApprovals(user.permissions?.canViewApprovals ?? (user.role === UserRole.GENERAL_MANAGER || user.role === UserRole.MARKETING_MANAGER));
    setCanViewMetaAnalytics(user.permissions?.canViewMetaAnalytics ?? true);
    setCanEditAPI(user.permissions?.canEditAPI ?? (user.role === UserRole.GENERAL_MANAGER));
    setCanViewBudget(user.permissions?.canViewBudget ?? (user.role === UserRole.GENERAL_MANAGER || user.role === UserRole.MEDIA_BUYER));
    setCanViewTeam(user.permissions?.canViewTeam ?? (user.role === UserRole.GENERAL_MANAGER || user.role === UserRole.MARKETING_MANAGER));
    setCanViewSheets(user.permissions?.canViewSheets ?? (user.role === UserRole.GENERAL_MANAGER || user.role === UserRole.MARKETING_MANAGER));
    setCanViewReports(user.permissions?.canViewReports ?? true);
    setCanViewLogs(user.permissions?.canViewLogs ?? (user.role === UserRole.GENERAL_MANAGER));
    
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleSaveChanges = () => {
    if (!editingUserId) return;
    if (!editName.trim() || !editUsername.trim()) {
      setErrorMsg('فضلاً املاً اسم الموظف واسم المستخدم');
      return;
    }

    onUpdateUser(editingUserId, {
      name: editName.trim(),
      username: editUsername.trim(),
      role: editRole,
      avatar: editAvatar.trim(),
      customTitle: editTitle.trim(),
      permissions: {
        canViewDashboard,
        canViewContentPlanner,
        canViewApprovals,
        canViewMetaAnalytics,
        canEditAPI: editRole === UserRole.GENERAL_MANAGER ? true : canEditAPI, // Enforce GM always has API management access
        canViewBudget,
        canViewTeam,
        canViewSheets,
        canViewReports,
        canViewLogs
      }
    });

    setSuccessMsg('تم حفظ وتحديث التعديلات والصلاحيات بنجاح!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleCreateNewEmployee = async () => {
    if (!newName.trim() || !newUsername.trim()) {
      setErrorMsg('يرجى ملء الاسم واسم المستخدم للموظف الجديد');
      return;
    }

    // Check if user name already exists
    const exists = usersList.some(u => u.username.toLowerCase() === newUsername.toLowerCase().trim());
    if (exists) {
      setErrorMsg('اسم المستخدم هذا مسجل مسبقاً لموظف آخر!');
      return;
    }

    const finalAvatar = newAvatar.trim() || `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 999999)}?w=150&h=150&fit=crop&crop=face`;

    // 1. Add employee to state
    onAddUser(
      newName.trim(),
      newUsername.trim().toLowerCase(),
      newRole,
      newTitle.trim() || getRoleArabicName(newRole),
      finalAvatar,
      newEmail.trim(),
      newPassword.trim()
    );

    // 2. Dispatch email via true SMTP backend if email was filled
    if (newEmail.trim()) {
      setSendingEmail(true);
      setSuccessMsg('جاري تحضير الإشعار ومزامنة خادم SMTP لإرسال البريد الإلكتروني...');
      
      try {
        const mailBody = newEmailMessage.trim() || 
`مرحباً ${newName.trim()}،
أهلاً بك في فريق عمل شركة TEEC. تم تعيينك في دور: (${newTitle.trim() || getRoleArabicName(newRole)}).

تفاصيل تسجيل دخولك الرسمية لـ "لوحة تحكم إعلانية TEEC":
اسم المستخدم: ${newUsername.trim().toLowerCase()}
كلمة المرور للدخول: ${newPassword.trim() || '123456'}

رابط لوحة التحكم الإعلانية: https://teec-courses.com/
جميع الحقوق محفوظة لمهندس مروان عادل © 2026.`;

        const response = await fetch('/api/send-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: newEmail.trim(),
            subject: 'تفاصيل تعيينك وتسجيل صلاحياتك - لوحة تحكم TEEC الإعلانية',
            message: mailBody
          })
        });

        const data = await response.json();
        if (data.success) {
          setSuccessMsg(`تمت إضافة العضو بنجاح وإرسال التفاصيل لبريده بنجاح! ${data.simulated ? '(تمت محاكاة الإرسال لعدم تكوين مفاتيح SMTP)' : 'تم إرسال الإيميل الحقيقي عبر جيميل SMTP.'}`);
        } else {
          setErrorMsg(`تم إضافة الموظف، إلا أن البريد الإلكتروني تعذر إرساله: ${data.error}`);
        }
      } catch (err: any) {
        console.error("Error dispatching welcoming SMTP notice:", err);
        setErrorMsg(`تمت الإضافة بنجاح، لكن طرأ خطأ أثناء بث الإيميل: ${err.message}`);
      } finally {
        setSendingEmail(false);
      }
    } else {
      setSuccessMsg('تم إضافة الموظف وإصدار صلاحياته الفريدة بنجاح!');
    }

    // Reset Form Fields
    setNewName('');
    setNewUsername('');
    setNewTitle('');
    setNewAvatar('');
    setNewEmail('');
    setNewPassword('123456');
    setNewEmailMessage('');
    setShowAddForm(false);
    setErrorMsg('');

    setTimeout(() => {
      setSuccessMsg('');
      setErrorMsg('');
    }, 6000);
  };

  const handleTriggerDelete = (id: string) => {
    if (id === currentUser.id) {
      setErrorMsg('لا يمكنك حذف حسابك الحالي الناشط!');
      setTimeout(() => setErrorMsg(''), 4000);
      return;
    }
    setUserToDeleteId(id);
  };

  const confirmDeleteUserAction = () => {
    if (!userToDeleteId) return;
    onDeleteUser(userToDeleteId);
    if (editingUserId === userToDeleteId) {
      setEditingUserId(null);
    }
    setUserToDeleteId(null);
    setSuccessMsg('تم إزالة العضو وصلاحياته بنجاح من سجلات TEEC.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const getRandomSampleAvatar = () => {
    const samples = [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&h=150&fit=crop&crop=face'
    ];
    return samples[Math.floor(Math.random() * samples.length)];
  };

  const getRoleArabicName = (role: UserRole) => {
    switch (role) {
      case UserRole.GENERAL_MANAGER:
        return 'المدير العام';
      case UserRole.MARKETING_MANAGER:
        return 'مدير التسويق';
      case UserRole.MEDIA_BUYER:
        return 'مشتري الإعلانات';
      case UserRole.CONTENT_CREATOR:
        return 'صانع المحتوى';
      case UserRole.DESIGNER:
        return 'المصمم الفني';
      default:
        return 'مشاهد';
    }
  };

  const getRankBadgeColor = (idx: number) => {
    switch (idx) {
      case 0:
        return 'bg-amber-100 text-amber-700 border border-amber-200'; // Gold
      case 1:
        return 'bg-slate-100 text-slate-600 border border-slate-200'; // Silver
      default:
        return 'bg-orange-100 text-orange-700 border border-orange-200'; // Bronze
    }
  };

  return (
    <div id="team_dashboard" className="space-y-6 font-sans">
      
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b pb-4 border-slate-200">
        <div>
          <div className="flex items-center space-x-2 space-x-reverse">
            <h2 className="text-2xl font-black text-slate-900">
              طاقم العمل والصلاحيات التنظيمية ❄️
            </h2>
            <span className="bg-blue-100 text-blue-850 text-xs font-black px-3 py-1 rounded-full border border-blue-200">
              {usersList.length} موظفين وإداريين نشطين
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            موارد فريق التسويق وإدارة الصلاحيات، الصور، والمسؤوليات تحت السقف الكامل للمدير العام.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 self-start md:self-auto shadow-sm gap-1">
          <button
            onClick={() => setActiveSubTab('stats')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 space-x-reverse ${
              activeSubTab === 'stats'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10'
                : 'text-slate-650 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>لوحة الأداء والإنتاج</span>
          </button>
          
          <button
            onClick={() => setActiveSubTab('management')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 space-x-reverse ${
              activeSubTab === 'management'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10'
                : 'text-slate-650 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>التحكم بالطاقم وصلاحيات الإداريين</span>
            {!isGM && <Lock className="w-3 h-3 text-slate-400" />}
          </button>

          <button
            onClick={() => {
              setActiveSubTab('chat');
              if (usersList.length > 0 && !selectedChatUser) {
                // Pre-select first non-GM user
                const nonGM = usersList.find(u => u.role !== UserRole.GENERAL_MANAGER) || usersList[0];
                setSelectedChatUser(nonGM);
              }
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 space-x-reverse ${
              activeSubTab === 'chat'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10'
                : 'text-slate-650 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>التحدث إلى موظف / إرسال رسالة 💬</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-2xl p-4 flex items-center space-x-2 space-x-reverse shadow-sm">
          <CheckCircle className="w-5 h-5 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold rounded-2xl p-4 flex items-center space-x-2 space-x-reverse shadow-sm">
          <AlertCircle className="w-5 h-5 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* RENDER VIEW 1: STATS LEADERBOARD */}
      {activeSubTab === 'stats' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
          
          {/* Left Side: Employee Cards list */}
          <div className="lg:col-span-8 space-y-4">
            <h3 className="text-sm font-bold flex items-center space-x-2 space-x-reverse text-slate-950">
              <Users className="w-4 h-4 text-blue-600" />
              <span>لوحة أداء الموظفين التفصيلية</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {teamStats.map((stats, idx) => (
                <div 
                  key={stats.id}
                  className="p-5 rounded-2xl border bg-white border-slate-200/80 shadow-sm hover:border-slate-350 transition-all hover:shadow-md"
                >
                  {/* Employee Info Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <img 
                        src={stats.avatar} 
                        alt={stats.name} 
                        className="w-11 h-11 rounded-full object-cover border border-slate-200 shadow-sm"
                      />
                      <div>
                        <h4 className="text-xs font-black text-slate-800">{stats.name}</h4>
                        <p className="text-[10px] text-slate-500 font-bold mt-0.5">{stats.role}</p>
                      </div>
                    </div>

                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${getRankBadgeColor(idx)}`}>
                      المرتبة {idx + 1}
                    </span>
                  </div>

                  {/* Counter metrics list */}
                  <div className="grid grid-cols-2 gap-3 mt-4 text-[11px] bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div className="text-right">
                      <span className="text-slate-500 block text-[9px] font-bold">المنشورات المعتمدة:</span>
                      <span className="text-slate-800 font-extrabold text-xs">{stats.approvedCount} منشور</span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-500 block text-[9px] font-bold">بانتظار الإجراء:</span>
                      <span className="text-amber-600 font-extrabold text-xs">{(stats.submittedCount - stats.approvedCount)} معلق</span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-500 block text-[9px] font-bold">الحملات النشطة:</span>
                      <span className="text-emerald-600 font-bold text-xs">{stats.activeCampaigns} حملة</span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-500 block text-[9px] font-bold">المنشورات المنشورة:</span>
                      <span className="text-slate-600 font-bold text-xs">{stats.publishedCount} منشور</span>
                    </div>
                  </div>

                  {/* Progress bars layout with safety thresholds */}
                  <div className="space-y-3 mt-4 text-[10px]">
                    <div>
                      <div className="flex justify-between text-slate-500 mb-1 font-bold">
                        <span>معدل الالتزام بخط النشر الحاد:</span>
                        <span className="font-extrabold text-blue-600">95%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-blue-600 h-full rounded-full" style={{ width: '95%' }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-500 mb-1 font-bold">
                        <span>دقة المخططات الفنية (TEEC Accuracy):</span>
                        <span className="font-extrabold text-emerald-600">98%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full" style={{ width: '98%' }} />
                      </div>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          </div>

          {/* Right Side: Quick activities logs per roles */}
          <div className="lg:col-span-4">
            <div className="p-5 rounded-2xl border bg-white border-slate-200/80 shadow-sm">
              <h3 className="text-sm font-black pb-2.5 border-b border-slate-100 text-slate-800">
                سجل نشاط العمل الأخير
              </h3>

              <div className="mt-4 space-y-4">
                <div className="flex items-start space-x-3 space-x-reverse">
                  <div className="mt-1.5 w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
                  <div className="text-xs">
                    <p className="text-slate-800 font-bold">مراجعة كلفة النقرة (CPC) لجميع الإعلانات</p>
                    <p className="text-slate-400 text-[10px] mt-0.5">بواسطة: مشتري الإعلانات - منذ ساعتين</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 space-x-reverse">
                  <div className="mt-1.5 w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                  <div className="text-xs">
                    <p className="text-slate-800 font-bold">تقديم تصميم لخصومات التكييف الكونسيلد لفيسبوك</p>
                    <p className="text-slate-400 text-[10px] mt-0.5">بواسطة: المصمم الفني - منذ 5 ساعات</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 space-x-reverse">
                  <div className="mt-1.5 w-2 h-2 rounded-full bg-pink-500 flex-shrink-0" />
                  <div className="text-xs">
                    <p className="text-slate-800 font-bold">تقديم طلب منشور الـ VRF صانع المحتوى الجديد</p>
                    <p className="text-slate-400 text-[10px] mt-0.5">بواسطة: مدير التسويق - منذ يوم واحد</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 space-x-reverse">
                  <div className="mt-1.5 w-2 h-2 rounded-full bg-indigo-500 flex-shrink-0" />
                  <div className="text-xs">
                    <p className="text-slate-800 font-bold">المصادقة على ميزانية حملات يونيو الإعلانية</p>
                    <p className="text-slate-400 text-[10px] mt-0.5">بواسطة: المدير العام - منذ يومين</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* RENDER VIEW 2: STAFF & PERMISSIONS DIRECT CONTROL PANEL (GENERAL MANAGER EXCLUSIVE) */}
      {activeSubTab === 'management' && (
        <div className="animate-fade-in space-y-6">
          {!isGM ? (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-205 shadow-sm max-w-2xl mx-auto space-y-3">
              <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center mx-auto text-amber-500 border border-amber-200">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-base font-extrabold text-slate-800">قفل الحماية الأمنية للمدير العام 🔒</h3>
              <p className="text-slate-500 text-xs">
                نعتذر منك، لا يمتلك دور العمل الخاص بك ({getRoleArabicName(currentUser.role)}) الصلاحية الكافية لتعديل أو إضافة الموظفين أو سحب الإداريين. يرجى تسجيل الدخول باسم المالك / المدير العام (أ. طارق عبد العزيز).
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Staff Directory */}
              <div className="lg:col-span-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-2 space-x-reverse">
                    <Users className="w-4 h-4 text-blue-600" />
                    <span>دليل الطاقم والإداريين ({usersList.length})</span>
                  </h3>
                  
                  <button
                    onClick={() => {
                      setShowAddForm(!showAddForm);
                      setEditingUserId(null);
                    }}
                    className="bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold px-2.5 py-1.5 rounded-xl flex items-center space-x-1 space-x-reverse shadow-sm"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>إضافة موظف</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                  {usersList.map((user) => {
                    const isSelected = editingUserId === user.id;
                    return (
                      <div
                        key={user.id}
                        onClick={() => handleSelectUserToEdit(user)}
                        className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'bg-blue-50/50 border-blue-400 shadow-sm'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center space-x-3 space-x-reverse min-w-0">
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="w-10 h-10 rounded-full object-cover border border-slate-200 shadow-sm"
                          />
                          <div className="min-w-0">
                            <h4 className="text-xs font-black text-slate-800 truncate">{user.name}</h4>
                            <p className="text-[9px] text-slate-400 font-mono">@{user.username}</p>
                            <span className="inline-block text-[8px] bg-slate-100 text-slate-600 font-bold px-1.5 rounded mt-0.5">
                              {getRoleArabicName(user.role)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-1 space-x-reverse">
                          <ChevronLeft className={`w-4 h-4 transition-transform ${isSelected ? 'text-blue-500 translate-x-[-2px]' : 'text-slate-400'}`} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Editor Workspace / Add New Form */}
              <div className="lg:col-span-8">
                
                {/* 1. Add Employee Form */}
                {showAddForm && (
                  <div className="bg-white border border-blue-200 rounded-3xl p-6 shadow-sm space-y-4 animate-fade-in">
                    <div className="border-b pb-3 border-blue-100 flex justify-between items-center">
                      <h4 className="text-sm font-black text-blue-900 flex items-center space-x-2 space-x-reverse">
                        <UserPlus className="w-4 h-4" />
                        <span>تعيين وإضافة موظف ترويجي جديد</span>
                      </h4>
                      <button 
                        onClick={() => setShowAddForm(false)}
                        className="text-slate-400 hover:text-slate-650 text-xs font-bold"
                      >
                        إلغاء
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">الاسم الكامل للموظف:</label>
                        <input
                          type="text"
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          placeholder="مثال: م. أحمد المليجي"
                          className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl py-2 px-3 focus:outline-none focus:border-blue-500 text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">اسم المستخدم (لتسجيل الدخول):</label>
                        <input
                          type="text"
                          value={newUsername}
                          onChange={(e) => setNewUsername(e.target.value)}
                          placeholder="ahmed_teec"
                          className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl py-2 px-3 focus:outline-none focus:border-blue-500 text-xs font-mono"
                          dir="ltr"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">الدور الوظيفي الأساسي:</label>
                        <select
                          value={newRole}
                          onChange={(e) => setNewRole(e.target.value as UserRole)}
                          className="w-full bg-slate-50 border border-slate-200 text-slate-905 rounded-xl py-2 px-3 focus:outline-none focus:border-blue-500 text-xs font-sans"
                        >
                          <option value={UserRole.MEDIA_BUYER}>مشتري إعلانات (Media Buyer)</option>
                          <option value={UserRole.MARKETING_MANAGER}>مدير تسويق (Marketing Manager)</option>
                          <option value={UserRole.CONTENT_CREATOR}>صانع محتوى (Content Creator)</option>
                          <option value={UserRole.DESIGNER}>مصمم جرافيك (Designer)</option>
                          <option value={UserRole.GENERAL_MANAGER}>مدير إداري عام أو شريك (General Manager)</option>
                          <option value={UserRole.VIEWER}>مشاهد عادي (Viewer)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">المسمى الوظيفي والوظيفة المخصصة:</label>
                        <input
                          type="text"
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          placeholder="مثال: أخصائي مبيعات مكيفات VRF"
                          className="w-full bg-slate-50 border border-slate-200 text-slate-950 rounded-xl py-2 px-3 focus:outline-none focus:border-blue-500 text-xs"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1.5">صورة الملف الشخصي:</label>
                        <div className="flex items-center space-x-3 space-x-reverse bg-slate-50 p-3 rounded-2xl border border-slate-100">
                          <img
                            src={newAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop'}
                            className="w-12 h-12 rounded-full object-cover border border-slate-300"
                            alt="Avatar sample"
                          />
                          <div className="flex-1 space-y-1.5">
                            <input
                              type="text"
                              value={newAvatar}
                              onChange={(e) => setNewAvatar(e.target.value)}
                              placeholder="رابط الصورة المباشر أو اتركه فارغاً لإنشاء صورة تلقائية"
                              className="w-full bg-white border border-slate-200 text-slate-905 rounded-lg py-1 px-2.5 text-[11px]"
                            />
                            <button
                              type="button"
                              onClick={() => setNewAvatar(getRandomSampleAvatar())}
                              className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-700 px-2.5 py-1 rounded-lg font-bold flex items-center space-x-1 space-x-reverse cursor-pointer"
                            >
                              <Camera className="w-3.5 h-3.5" />
                              <span>اختر صورة عشوائية ترويجيّة</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* TRUE SMTP EMAIL INTERFACES */}
                      <div className="sm:col-span-2 space-y-3 pt-3 border-t border-slate-100">
                        <h5 className="text-xs font-black text-slate-800">✉️ إشعار وتفاصيل الإيميل وكلمة المرور للموظف</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-1">البريد الإلكتروني للغرض (Email Address):</label>
                            <input
                              type="email"
                              value={newEmail}
                              onChange={(e) => {
                                const emailVal = e.target.value;
                                setNewEmail(emailVal);
                                setNewEmailMessage(
`مرحباً ${newName || "زميلنا الجديد"}،
أهلاً بك في فريق عمل شركة TEEC للتكييف والأعمال الهندسية.

تم تفعيل صلاحيات تسجيل دخولك لـ "لوحة تحكم إعلانية TEEC":
اسم المستخدم الحصري: ${(newUsername || "user_teec").toLowerCase()}
كلمة مرور ولوج اللوائح: ${newPassword}

زيارة موقعنا: https://teec-courses.com/
جميع الحقوق محفوظة لمهندس مروان عادل © 2026.`
                                );
                              }}
                              placeholder="employee@gmail.com"
                              className="w-full bg-slate-50 border border-slate-200 text-slate-905 rounded-xl py-2 px-3 text-xs font-mono"
                              dir="ltr"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-1">كلمة المرور المخصصة (Password):</label>
                            <input
                              type="text"
                              value={newPassword}
                              onChange={(e) => {
                                const passVal = e.target.value;
                                setNewPassword(passVal);
                                setNewEmailMessage(
`مرحباً ${newName || "زميلنا الجديد"}،
أهلاً بك في فريق عمل شركة TEEC للتكييف والأعمال الهندسية.

تم تفعيل صلاحيات تسجيل دخولك لـ "لوحة تحكم إعلانية TEEC":
اسم المستخدم الحصري: ${(newUsername || "user_teec").toLowerCase()}
كلمة مرور ولوج اللوائح: ${passVal}

زيارة موقعنا: https://teec-courses.com/
جميع الحقوق محفوظة لمهندس مروان عادل © 2026.`
                                );
                              }}
                              placeholder="123456"
                              className="w-full bg-slate-50 border border-slate-200 text-slate-905 rounded-xl py-2 px-3 text-xs font-mono"
                              dir="ltr"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-1">حالة البث والتحقق (SMTP Status):</label>
                            <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-[10px] text-slate-500 leading-relaxed font-semibold">
                              {newEmail.trim() ? "🟢 خادم SMTP جاهز للإرسال فورا عند الحفظ" : "White أدخل البريد الإلكتروني لتفعيل الإرسال الآلي."}
                            </div>
                          </div>
                        </div>

                        {newEmail.trim() && (
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-1">نص الرسالة المخصصة المرسلة لبريده (Welcome Email Content):</label>
                            <textarea
                              rows={5}
                              value={newEmailMessage}
                              onChange={(e) => setNewEmailMessage(e.target.value)}
                              placeholder="أدخل رسالة مخصصة تصل على إيميله..."
                              className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl py-2 px-3 text-xs leading-relaxed"
                            />
                            <p className="text-[9px] text-slate-400 mt-1">
                              💡 سيقوم الخادم ببناء الرسالة كـ HTML منسق وإرسالها لعنوان بريده فورا، مع تعميم توقيع "المهندس مروان عادل".
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={handleCreateNewEmployee}
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center space-x-2 space-x-reverse"
                    >
                      <Plus className="w-4 h-4" />
                      <span>إضافة الموظف وتسجيله فورياً بصلاحيات افتراضية</span>
                    </button>
                  </div>
                )}

                {/* 2. Editing existing user permissions */}
                {editingUserId ? (
                  <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
                    <div className="border-b pb-3 border-slate-100 flex items-center justify-between">
                      <h4 className="text-sm font-black text-slate-900 flex items-center space-x-2 space-x-reverse">
                        <Edit2 className="w-4 h-4 text-blue-600" />
                        <span>تعديل الصلاحيات الفردية والمسمى لـ: <span className="text-blue-600">"{editName}"</span></span>
                      </h4>
                      <button 
                        onClick={() => handleTriggerDelete(editingUserId)}
                        className="text-rose-600 hover:text-rose-700 font-bold text-xs flex items-center space-x-1 space-x-reverse"
                        title="طرد أو حذف الموظف"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>حذف المصدقية</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">اسم الموظف كلياً:</label>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl py-2 px-3 focus:outline-none focus:border-blue-500 text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">اسم المستخدم الحصري:</label>
                        <input
                          type="text"
                          value={editUsername}
                          onChange={(e) => setEditUsername(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl py-2 px-3 focus:outline-none focus:border-blue-500 text-xs font-mono"
                          dir="ltr"
                          disabled // Username shouldn't be altered easily
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">المسمى الوظيفي المخصص بالشركة:</label>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl py-2 px-3 focus:outline-none focus:border-blue-500 text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1 font-sans">صلاحية الدور الافتراضي:</label>
                        <select
                          value={editRole}
                          onChange={(e) => setEditRole(e.target.value as UserRole)}
                          className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl py-2 px-3 focus:outline-none focus:border-blue-500 text-xs font-sans"
                        >
                          <option value={UserRole.MEDIA_BUYER}>مشتري إعلانات (Media Buyer)</option>
                          <option value={UserRole.MARKETING_MANAGER}>مدير تسويق (Marketing Manager)</option>
                          <option value={UserRole.CONTENT_CREATOR}>صانع محتوى (Content Creator)</option>
                          <option value={UserRole.DESIGNER}>مصمم جرافيك (Designer)</option>
                          <option value={UserRole.GENERAL_MANAGER}>مدير إداري عام أو شريك (General Manager)</option>
                          <option value={UserRole.VIEWER}>مشاهد عادي (Viewer)</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-600 mb-2">تحديث الصورة الشخصية:</label>
                        <div className="flex items-center space-x-3 space-x-reverse bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
                          <img
                            src={editAvatar}
                            className="w-12 h-12 rounded-full object-cover border border-slate-350 shadow-sm"
                            alt="avatar"
                          />
                          <div className="flex-1 space-y-2">
                            <input
                              type="text"
                              value={editAvatar}
                              onChange={(e) => setEditAvatar(e.target.value)}
                              className="w-full bg-white border border-slate-250 text-slate-900 rounded-lg py-1 px-2 text-[10px] font-mono"
                            />
                            <div className="flex space-x-1.5 space-x-reverse">
                              <button
                                type="button"
                                onClick={() => setEditAvatar(getRandomSampleAvatar())}
                                className="text-[10px] bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-2.5 py-1 rounded-lg"
                              >
                                جلب صورة تلوينية جديدة
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Permissions checklist controls */}
                    <div className="space-y-3 bg-slate-50 p-4 rounded-3xl border border-slate-200/80">
                      <div className="flex items-center space-x-2 space-x-reverse pb-2 border-b border-slate-200">
                        <Shield className="w-4 h-4 text-blue-600" />
                        <h5 className="text-xs font-bold text-slate-800">تخصيص الصلاحيات الدقيقة للموظف (كتر الصلاحيات لكل قسم):</h5>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        <label className="flex items-center space-x-3 space-x-reverse cursor-pointer p-2.5 hover:bg-slate-100 rounded-xl transition-all">
                          <input
                            type="checkbox"
                            checked={canViewDashboard}
                            onChange={(e) => setCanViewDashboard(e.target.checked)}
                            className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                          />
                          <div>
                            <span className="text-xs font-bold text-slate-800 block">عرض لوحة القيادة التنفيذية</span>
                            <span className="text-[9px] text-slate-400">إظهار المؤشرات الإجمالية وخلاصة الأداء العام</span>
                          </div>
                        </label>

                        <label className="flex items-center space-x-3 space-x-reverse cursor-pointer p-2.5 hover:bg-slate-100 rounded-xl transition-all">
                          <input
                            type="checkbox"
                            checked={canViewContentPlanner}
                            onChange={(e) => setCanViewContentPlanner(e.target.checked)}
                            className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                          />
                          <div>
                            <span className="text-xs font-bold text-slate-800 block">عرض تخطيط المحتوى والتقويم</span>
                            <span className="text-[9px] text-slate-400">إمكانية كتابة وجدولة المنشورات ضمن مسودة المحتوى</span>
                          </div>
                        </label>

                        <label className="flex items-center space-x-3 space-x-reverse cursor-pointer p-2.5 hover:bg-slate-100 rounded-xl transition-all">
                          <input
                            type="checkbox"
                            checked={canViewApprovals}
                            onChange={(e) => setCanViewApprovals(e.target.checked)}
                            className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                          />
                          <div>
                            <span className="text-xs font-bold text-slate-800 block">عرض مراجعات واعتمادات الإدارة</span>
                            <span className="text-[9px] text-slate-400">اعتماد منشورات الموظفين أو إصدار طلبات تعديل للمحتوى</span>
                          </div>
                        </label>

                        <label className="flex items-center space-x-3 space-x-reverse cursor-pointer p-2.5 hover:bg-slate-100 rounded-xl transition-all">
                          <input
                            type="checkbox"
                            checked={canViewMetaAnalytics}
                            onChange={(e) => setCanViewMetaAnalytics(e.target.checked)}
                            className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                          />
                          <div>
                            <span className="text-xs font-bold text-slate-800 block">عرض تحليلات وإعلانات Meta والـ API</span>
                            <span className="text-[9px] text-slate-400">قراءة التقارير الحالية من صفحة الفيس بوك ومدير الإعلانات</span>
                          </div>
                        </label>

                        <label className="flex items-center space-x-3 space-x-reverse cursor-pointer p-2.5 hover:bg-slate-100 rounded-xl transition-all">
                          <input
                            type="checkbox"
                            checked={canViewBudget}
                            onChange={(e) => setCanViewBudget(e.target.checked)}
                            className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                          />
                          <div>
                            <span className="text-xs font-bold text-slate-800 block">عرض مركز التحكم بالميزانيات</span>
                            <span className="text-[9px] text-slate-400">تعديل ومراجعة سقوفات الإنفاق المالي للمنصات الإعلانية</span>
                          </div>
                        </label>

                        <label className="flex items-center space-x-3 space-x-reverse cursor-pointer p-2.5 hover:bg-slate-100 rounded-xl transition-all">
                          <input
                            type="checkbox"
                            checked={canViewTeam}
                            onChange={(e) => setCanViewTeam(e.target.checked)}
                            className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                          />
                          <div>
                            <span className="text-xs font-bold text-slate-800 block">عرض أداء نشاطات فريق العمل</span>
                            <span className="text-[9px] text-slate-400">إدارة حسابات طاقم الموظفين ومراسلتهم في الشات والرسائل الحقيقية</span>
                          </div>
                        </label>

                        <label className="flex items-center space-x-3 space-x-reverse cursor-pointer p-2.5 hover:bg-slate-100 rounded-xl transition-all">
                          <input
                            type="checkbox"
                            checked={canViewSheets}
                            onChange={(e) => setCanViewSheets(e.target.checked)}
                            className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                          />
                          <div>
                            <span className="text-xs font-bold text-slate-800 block">عرض ومزامنة Google Sheets</span>
                            <span className="text-[9px] text-slate-400">مزامنة البيانات الإعلانية مع جداول جوجل تلقائياً</span>
                          </div>
                        </label>

                        <label className="flex items-center space-x-3 space-x-reverse cursor-pointer p-2.5 hover:bg-slate-100 rounded-xl transition-all">
                          <input
                            type="checkbox"
                            checked={canViewReports}
                            onChange={(e) => setCanViewReports(e.target.checked)}
                            className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                          />
                          <div>
                            <span className="text-xs font-bold text-slate-800 block">عرض مركز استخراج التقارير</span>
                            <span className="text-[9px] text-slate-400">تخريج وتحميل التقارير الشاملة كملفات PDF و Excel</span>
                          </div>
                        </label>

                        <label className="flex items-center space-x-3 space-x-reverse cursor-pointer p-2.5 hover:bg-slate-100 rounded-xl transition-all">
                          <input
                            type="checkbox"
                            checked={canViewLogs}
                            onChange={(e) => setCanViewLogs(e.target.checked)}
                            className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                          />
                          <div>
                            <span className="text-xs font-bold text-slate-800 block">عرض سجلات العمليات والأمان</span>
                            <span className="text-[9px] text-slate-400 font-sans">تتبع حركة الموظفين ومراجعة الـ IP وتاريخ الجلسات</span>
                          </div>
                        </label>

                        <label className={`flex items-center space-x-3 space-x-reverse p-2.5 rounded-xl transition-all ${
                          editRole === UserRole.GENERAL_MANAGER ? 'bg-amber-50 border border-amber-100' : 'bg-slate-100 opacity-70'
                        }`}>
                          <input
                            type="checkbox"
                            checked={editRole === UserRole.GENERAL_MANAGER ? true : canEditAPI}
                            onChange={(e) => {
                              if (editRole !== UserRole.GENERAL_MANAGER) {
                                setCanEditAPI(e.target.checked);
                              }
                            }}
                            disabled={editRole !== UserRole.GENERAL_MANAGER}
                            className="w-4 h-4 text-amber-600 border-slate-300 rounded focus:ring-amber-500 disabled:opacity-50"
                          />
                          <div>
                            <span className="text-xs font-extrabold text-amber-900 block flex items-center gap-1">
                              <span>ربط وتعديل Facebook API</span>
                              <span className="text-[10px] bg-amber-600 text-white px-1.5 py-0.5 rounded-md">حاسم لـ TEEC</span>
                            </span>
                            <span className="text-[9px] text-slate-600 leading-tight block">
                              {editRole === UserRole.GENERAL_MANAGER
                                ? "ممنوح تلقائياً للمدير العام لضمان سيادة التحكم"
                                : "مغلق بالكامل! محظور على أي موظف تعديل أو تغيير الربط البرمجي لـ Meta"}
                            </span>
                          </div>
                        </label>
                      </div>
                    </div>

                    <button
                      onClick={handleSaveChanges}
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center space-x-2 space-x-reverse shadow-md shadow-blue-500/10"
                    >
                      <Check className="w-4 h-4 text-white" />
                      <span>حفظ تعديلات صلاحيات {editName} فورياً والمزامنة</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Database Backup & Clean-slate Console Panel */}
                    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
                      <div className="border-b pb-3 border-slate-100 flex items-center justify-between">
                        <h4 className="text-sm font-black text-slate-900 flex items-center space-x-2 space-x-reverse">
                          <Shield className="w-4.5 h-4.5 text-blue-600" />
                          <span>إدارة وحفظ كتل بيانات لوحة التحكم (Database & Security)</span>
                        </h4>
                        <span className="bg-rose-50 text-rose-700 text-[10px] font-black px-2.5 py-1 rounded-full border border-rose-200 animate-pulse">
                          المدير العام فقط
                        </span>
                      </div>

                      {wipeSuccess && (
                        <div className="bg-emerald-50 border border-emerald-250 text-emerald-800 text-xs font-bold rounded-2xl p-4 flex items-center space-x-2 space-x-reverse animate-bounce">
                          <CheckCircle className="w-5 h-5 text-emerald-600" />
                          <span>تم تصفير كافة قواعد بيانات الإعلانات وبدء النظام على النحو الآمن بنجاح!</span>
                        </div>
                      )}

                      {/* 1. Database Backup Block */}
                      <div className="p-4 bg-blue-50/40 rounded-2xl border border-blue-100/50 space-y-2.5">
                        <span className="font-extrabold text-xs text-blue-900 block">📥 عمل نسخة احتياطية محلية متكاملة لبيانات اللوحة (Export System Layout)</span>
                        <p className="text-[10px] text-slate-500 leading-relaxed">
                          يتيح لك هذا الخيار تجميع كافة الموظفين، الصلاحيات الفنية، وحالة سجلات المزامنة في ملف JSON منسق لتنزيله والاحتفاظ به واسترجاعه عند الحاجة.
                        </p>
                        
                        <button
                          type="button"
                          onClick={() => {
                            const backupPayload = {
                              backupDate: new Date().toISOString(),
                              company: "TEEC للمقاولات والدورات الهندسية",
                              exportedBy: currentUser.name,
                              users: usersList,
                              teamPerformance: teamStats
                            };
                            const fileStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupPayload, null, 2));
                            const anchor = document.createElement('a');
                            anchor.setAttribute("href", fileStr);
                            anchor.setAttribute("download", `teec_backup_${Date.now()}.json`);
                            document.body.appendChild(anchor);
                            anchor.click();
                            anchor.remove();
                          }}
                          className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center space-x-1.5 space-x-reverse cursor-pointer shadow-sm"
                        >
                          <Check className="w-4 h-4 text-white" />
                          <span>تنزيل واستصدار النسخة الاحتياطية (.JSON)</span>
                        </button>
                      </div>

                      {/* 2. Severe Wipe-out reset block */}
                      <div className="p-4 bg-rose-50/40 rounded-2xl border border-rose-100/60 space-y-3">
                        <span className="font-extrabold text-xs text-rose-900 flex items-center space-x-1 space-x-reverse">
                          <AlertCircle className="w-4 h-4 text-rose-600" />
                          <span>⚠️ تصفير وحذف جميع بيانات لوحة التحكم الإعلانية (System Wipe Out)</span>
                        </span>
                        <p className="text-[10px] text-rose-950 leading-relaxed font-bold">
                          تحذير شديد الأهمية: سيؤدي هذا الإجراء لمسح كافة السجلات التاريخية والحملات التسويقية والمنشورات بالبطاقة وحذف طاقم الموظفين المضاف لتتسع اللوحة مع إبقاء المدير العام فقط.
                        </p>

                        <div className="space-y-2.5 pt-1">
                          <label className="block text-[10px] font-bold text-slate-650">لتأكيد رغبتك بالمسح الكامل والتصفير، اضغط على الزر أدناه لمعالجة الأمان الفوري والموافقة:</label>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setShowWipeConfirm(true);
                              }}
                              className="bg-rose-600 hover:bg-rose-550 text-white font-black py-2.5 px-5 rounded-xl text-xs cursor-pointer shadow-md shadow-rose-500/15 flex items-center gap-1.5"
                            >
                              <Trash2 className="w-4 h-4" />
                              <span>البدء في إجراءات الحذف الكلي للتطبيق ⚠️</span>
                            </button>
                          </div>
                        </div>
                      </div>

                    </div>

                    <div className="bg-slate-50 border border-dashed border-slate-300 rounded-3xl p-12 text-center text-slate-450 text-xs flex flex-col justify-center items-center space-y-2 h-full min-h-[150px]">
                      <Shield className="w-8 h-8 text-slate-300" />
                      <p className="font-bold text-slate-500">مرحباً بك في وحدة تحكم الأمن والصلاحيات 🔒</p>
                      <p className="text-[11px] max-w-sm">
                        يرجى تحديد أي من الموظفين من لوحة التحكم الجانبية اليمنى لبدء ترقية صلاحياتهم، سحب إداراتهم، أو الضغط على زر الإضافة لتسجيل موظف وإشعار بريده SMTP.
                      </p>
                    </div>
                  </div>
                )}

              </div>
            </div>
          )}
        </div>
      )}

      {/* RENDER VIEW 3: DIRECT MESSAGING (TALK TO EMPLOYEE) */}
      {activeSubTab === 'chat' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
          
          {/* Left Column: Choose Employee to chat with */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-sm font-black text-slate-800 flex items-center space-x-2 space-x-reverse">
              <MessageSquare className="w-4 h-4 text-blue-600" />
              <span>قنوات المراسلة والتحدث مع الموظفين 💬</span>
            </h3>

            {isGM && (
              <div className="p-4 rounded-3xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 text-right space-y-2.5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] bg-amber-200 text-amber-900 border border-amber-300 px-2.5 py-0.5 rounded-full font-bold">حساب المالك 👑</span>
                  <h4 className="text-xs font-black text-slate-800">وضع الرقابة والإشراف الإداري</h4>
                </div>
                <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">
                  تطبيق مبدأ الشفافية والرقابة الإدارية لشركة TEEC. يمكنك متابعة وسحب أرشيف المحادثات الجارية بين أي موظفين بالنظام بحرية.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSupervisionMode(!supervisionMode);
                    if (!supervisionMode) {
                      // pre-select some sender/receiver
                      const otherUsers = usersList.filter(u => u.id !== currentUser.id);
                      if (otherUsers.length >= 2) {
                        setSupSenderId(otherUsers[0].id);
                        setSupReceiverId(otherUsers[1].id);
                      }
                    }
                  }}
                  className={`w-full py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    supervisionMode 
                      ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-md' 
                      : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-300'
                  }`}
                >
                  {supervisionMode ? "⚠️ إيقاف وضع الرقابة (الرجوع للرسائل الشخصية)" : "🔍 تفعيل شاشة الرقابة والمطابقة الإدارية"}
                </button>
              </div>
            )}

            {supervisionMode ? (
              <div className="space-y-3 bg-amber-50/20 p-4 rounded-3xl border border-amber-200 text-right">
                <h5 className="text-xs font-black text-amber-800">تحديد أطراف المحادثة المراقبة:</h5>
                
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">الموظف الأول (المرسل):</label>
                  <select
                    value={supSenderId}
                    onChange={(e) => setSupSenderId(e.target.value)}
                    className="w-full bg-white border border-slate-250 py-2 px-2.5 rounded-xl text-xs font-bold"
                  >
                    <option value="">-- اختر موظف --</option>
                    {usersList.map((u) => (
                      <option key={u.id} value={u.id}>{u.name} ({getRoleArabicName(u.role)})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">الموظف الثاني (المستقبل):</label>
                  <select
                    value={supReceiverId}
                    onChange={(e) => setSupReceiverId(e.target.value)}
                    className="w-full bg-white border border-slate-250 py-2 px-2.5 rounded-xl text-xs font-bold"
                  >
                    <option value="">-- اختر موظف --</option>
                    {usersList.map((u) => (
                      <option key={u.id} value={u.id}>{u.name} ({getRoleArabicName(u.role)})</option>
                    ))}
                  </select>
                </div>
                
                <div className="pt-2 border-t border-amber-200/50 text-[10px] text-amber-600 font-bold leading-relaxed">
                  🔍 يتم الآن فرز وسحب كافة الرسائل المتبادلة بين الطرفين المحددين فورياً بشكل حي.
                </div>
              </div>
            ) : (
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                {usersList.filter(u => u.id !== currentUser.id).map((user) => {
                const isSelected = selectedChatUser?.id === user.id;
                const lastMsg = messages
                  .filter(m => (m.senderId === user.id && m.receiverId === currentUser.id) || (m.senderId === currentUser.id && m.receiverId === user.id))
                  .slice(-1)[0];

                return (
                  <div
                    key={user.id}
                    onClick={() => setSelectedChatUser(user)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-blue-50/50 border-blue-400 shadow-sm'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center space-x-3 space-x-reverse min-w-0">
                      <div className="relative">
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="w-10 h-10 rounded-full object-cover border border-slate-200 shadow-sm"
                        />
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
                      </div>
                      <div className="min-w-0 text-right">
                        <h4 className="text-xs font-black text-slate-800 truncate">{user.name}</h4>
                        <p className="text-[10px] text-slate-400 font-bold">{getRoleArabicName(user.role)}</p>
                        {lastMsg && (
                          <p className="text-[10px] text-slate-500 truncate mt-1 max-w-[200px]">
                            {lastMsg.content}
                          </p>
                        )}
                      </div>
                    </div>

                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-blue-600" />
                    )}
                  </div>
                );
              })}
            </div>
          )}
          </div>

          {/* Right Column: Active Chat Feed Area */}
          <div className="lg:col-span-8">
            {supervisionMode ? (
              (() => {
                const sender = usersList.find(u => u.id === supSenderId);
                const receiver = usersList.find(u => u.id === supReceiverId);
                const filteredMessages = messages.filter(m => 
                  (m.senderId === supSenderId && m.receiverId === supReceiverId) ||
                  (m.senderId === supReceiverId && m.receiverId === supSenderId)
                );

                return (
                  <div className="bg-white border-2 border-amber-300 rounded-3xl overflow-hidden flex flex-col h-[550px] shadow-lg">
                    {/* Supervision Header */}
                    <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-200 flex items-center justify-between text-right">
                      <div className="flex items-center space-x-3 space-x-reverse">
                        <div className="p-2 bg-amber-500 rounded-2xl text-white">
                          <Eye className="w-5 h-5 animate-pulse" />
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-amber-900 flex items-center gap-1.5">
                            <span>عدسة مراقبة المالك المباشرة النشطة 👁️⚙️</span>
                          </h4>
                          <p className="text-[10px] text-amber-700 font-bold">
                            {sender ? sender.name : 'لم يحدد'} ⟷ {receiver ? receiver.name : 'لم يحدد'}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] bg-amber-200 text-amber-900 px-3 py-1 rounded-full font-black">
                        أرشيف حي
                      </span>
                    </div>

                    {/* Messages Body */}
                    <div className="flex-1 p-4 overflow-y-auto bg-slate-50/50 space-y-4 flex flex-col justify-end">
                      {!supSenderId || !supReceiverId ? (
                        <div className="text-center py-12 text-slate-400 font-bold flex flex-col items-center justify-center space-y-2">
                          <Search className="w-8 h-8 text-amber-400 animate-bounce" />
                          <p>يرجى اختيار أطراف المحادثة من لوحة الرقابة الجانبية المخصصة للمالك لبدء تصفية الأرشيف.</p>
                        </div>
                      ) : filteredMessages.length === 0 ? (
                        <div className="text-center py-12 text-slate-400 font-bold">
                          لا توجد رسائل متبادلة مسجلة في الأرشيف بين الطرفين المحددين حتى الآن.
                        </div>
                      ) : (
                        filteredMessages.map((msg) => {
                          const isSender = msg.senderId === supSenderId;
                          return (
                            <div
                              key={msg.id}
                              className={`flex ${isSender ? 'justify-start' : 'justify-end'} text-xs`}
                            >
                              <div
                                className={`max-w-[75%] rounded-2xl p-3.5 space-y-1 shadow-sm ${
                                  isSender
                                    ? 'bg-amber-600 text-white rounded-tr-none text-right'
                                    : 'bg-slate-700 text-white rounded-tl-none text-right'
                                }`}
                              >
                                <p className="font-bold text-[9px] opacity-75">{msg.senderName} ({msg.senderId === supSenderId ? "المرسل" : "المستقبل"})</p>
                                <p className="leading-relaxed font-bold">{msg.content}</p>
                                <p className="text-[8px] text-left opacity-60 mt-1">{msg.timestamp}</p>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Locked Input Bar */}
                    <div className="p-4 bg-amber-50/35 border-t border-amber-200 flex items-center justify-center">
                      <p className="text-[10px] font-black text-amber-800 flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-amber-600" />
                        <span>أرشيف الرقابة مغلق للتشاور والقراءة فقط. لا يمكن إدخال أو تعديل الرسائل بصفتك قيِّم ومراقب معتمد.</span>
                      </p>
                    </div>
                  </div>
                );
              })()
            ) : selectedChatUser ? (
              <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden flex flex-col h-[550px] shadow-sm">
                
                {/* Chat Partner Header bar */}
                <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center space-x-3 space-x-reverse">
                    <img
                      src={selectedChatUser.avatar}
                      alt={selectedChatUser.name}
                      className="w-10 h-10 rounded-full object-cover border border-slate-200 shadow-sm"
                    />
                    <div>
                      <h4 className="text-xs font-black text-slate-850">{selectedChatUser.name}</h4>
                      <p className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>نشط حالياً (متصل ومستعد للتلقي)</span>
                      </p>
                    </div>
                  </div>

                  <span className="text-[10px] bg-blue-100 text-blue-900 px-2.5 py-1 rounded-lg font-bold">
                    معرف الحساب: {selectedChatUser.username}
                  </span>
                </div>

                {/* Messages Panel Container */}
                <div className="flex-1 p-4 overflow-y-auto bg-slate-50/50 space-y-4 flex flex-col justify-end">
                  {messages
                    .filter(
                      m =>
                        (m.senderId === currentUser.id && m.receiverId === selectedChatUser.id) ||
                        (m.senderId === selectedChatUser.id && m.receiverId === currentUser.id)
                    )
                    .map((msg) => {
                      const isMe = msg.senderId === currentUser.id;
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${isMe ? 'justify-start' : 'justify-end'} text-xs`}
                        >
                          <div
                            className={`max-w-[75%] rounded-2xl p-3.5 space-y-1 shadow-sm ${
                              isMe
                                ? 'bg-blue-600 text-white rounded-tr-none text-right'
                                : 'bg-slate-200 text-slate-800 rounded-tl-none text-right'
                            }`}
                          >
                            <p className="font-bold text-[10px] opacity-75">{msg.senderName}</p>
                            <p className="leading-relaxed font-bold">{msg.content}</p>
                            <p className="text-[8px] text-left opacity-60 mt-1">{msg.timestamp}</p>
                          </div>
                        </div>
                      );
                    })}
                </div>

                {/* Input action bar */}
                <div className="p-4 bg-white border-t border-slate-250 flex items-center gap-3">
                  <input
                    type="text"
                    value={typedMessage}
                    onChange={(e) => setTypedMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') sendPrivateMessage();
                    }}
                    placeholder={`اكتب رسالتك الإدارية وتوجيهك إلى ${selectedChatUser.name} هنا...`}
                    className="flex-1 bg-slate-50 border border-slate-250 text-slate-900 text-xs py-3 px-4 rounded-xl focus:outline-none focus:border-blue-500 font-bold"
                  />
                  <button
                    onClick={sendPrivateMessage}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-3 rounded-xl text-xs font-black transition-all shadow-md flex items-center space-x-1.5 space-x-reverse"
                  >
                    <span>إرسال وتنبيه 🚀</span>
                  </button>
                </div>

              </div>
            ) : (
              <div className="bg-slate-50 border border-dashed border-slate-350 rounded-3xl p-12 text-center text-slate-400 text-xs flex flex-col justify-center items-center space-y-2 h-full min-h-[300px]">
                <MessageSquare className="w-10 h-10 text-slate-300" />
                <p className="font-bold text-slate-600">لم يتم اختيار أي موظف للمحادثة 💬</p>
                <p className="text-[11px] max-w-sm">
                  يرجى تحديد موظف أو إداري من القائمة الجانبية اليمنى لبدء التحدث وبث التوجيهات والرسائل الفورية له لمراجعة الحملات والنشاطات.
                </p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* Action Confirmation Modals (Replaces blocking alert/confirm) */}
      {userToDeleteId !== null && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in shadow-2xl">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4 text-right" dir="rtl">
            <div className="w-12 h-12 bg-rose-50 rounded-full flex items-center justify-center text-rose-600">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-black text-slate-950">تأكيد إزالة وصيانة الصلاحية للموظف ⚠️</h3>
            <p className="text-xs text-slate-600 leading-relaxed font-bold">
              هل أنت متأكد مطلقاً من رغبتك في الاستغناء عن هذا الموظف وحذف كافة صلاحياته من النظام؟
              سيتم محوه من سجلات لوحة التحكم، ولن يتمكن من الدخول مجدداً إلا بعد إضافته من جديد.
            </p>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={confirmDeleteUserAction}
                className="flex-1 bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-colors cursor-pointer"
              >
                تأكيد وبث الحذف الكلي
              </button>
              <button
                type="button"
                onClick={() => setUserToDeleteId(null)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-4 rounded-xl text-xs transition-colors cursor-pointer"
              >
                التراجع والإبقاء عليه
              </button>
            </div>
          </div>
        </div>
      )}

      {showWipeConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in shadow-2xl">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-rose-100 space-y-4 text-right" dir="rtl">
            <div className="w-12 h-12 bg-rose-50 rounded-full flex items-center justify-center text-rose-600">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-extrabold text-slate-950">تحذير أمني حرج: تصفير ومعايرة اللوحة بالكامل ⚠️</h3>
            <p className="text-xs text-slate-750 leading-relaxed font-bold">
              سيتم تصفير وحذف جميع البيانات (الحملات، المنشورات، كتل الموازنة، السجلات التاريخية، وحسابات الموظفين المضافة) لإعادة اللوحة فارغة والبدء من جديد.
            </p>
            <div className="space-y-2">
              <label className="block text-[11px] font-bold text-slate-750">أدخل كلمة المرور الأمنية للتصفير وتصفية اللوحة بالكامل:</label>
              <input
                type="password"
                placeholder="اكتب كلمة مرورك النشطة للتأكيد"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-350 text-slate-950 py-2.5 px-3 rounded-xl text-xs focus:outline-none focus:border-rose-500 text-center font-bold"
              />
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  if (!adminPassword.trim()) {
                    setErrorMsg('فضلاً، اكتب أي كلمة مرور تأكيد لمتابعة المسح الكلي');
                    setTimeout(() => setErrorMsg(''), 4000);
                    return;
                  }
                  if (onWipeAllData) {
                    onWipeAllData();
                    setWipeSuccess(true);
                    setAdminPassword('');
                    setShowWipeConfirm(false);
                    setTimeout(() => setWipeSuccess(false), 5000);
                  }
                }}
                className="flex-1 bg-rose-600 hover:bg-rose-550 text-white font-black py-2.5 px-4 rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>تنفيذ تصفير اللوحة الشامل</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowWipeConfirm(false);
                  setAdminPassword('');
                }}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-750 font-bold py-2.5 px-4 rounded-xl text-xs transition-colors cursor-pointer focus:outline-none"
              >
                إلغاء التصفير وحماية البيانات
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Visual Push Notification Toast (Replaces dry inline logs with organic workspace alerts) */}
      {activeNotification && (
        <div className="fixed top-5 right-5 max-w-sm w-full bg-slate-900 border border-slate-700 text-white rounded-3xl p-4 shadow-2xl z-55 animate-slide-up flex items-start space-x-3 space-x-reverse" style={{ zIndex: 9999 }}>
          <div className="p-2.5 bg-blue-600 rounded-2xl text-white">
            <MessageSquare className="w-5 h-5 animate-bounce" />
          </div>
          <div className="flex-1 text-right min-w-0" dir="rtl">
            <h4 className="text-xs font-black text-sky-400">تنبيه رسالة فورية واردة 💬</h4>
            <p className="text-[11px] font-black text-slate-100 truncate mt-0.5">من: {activeNotification.senderName}</p>
            <p className="text-[10px] text-slate-300 line-clamp-2 mt-1 leading-relaxed">{activeNotification.content}</p>
            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedChatUser(activeNotification.user);
                  setActiveSubTab('chat');
                  setActiveNotification(null);
                }}
                className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-[10px] py-1.5 px-3.5 rounded-lg transition-colors cursor-pointer"
              >
                فتح الرد الفوري الآن ➜
              </button>
              <button
                type="button"
                onClick={() => setActiveNotification(null)}
                className="text-slate-400 hover:text-white font-bold text-[10px] py-1 px-2 cursor-pointer"
              >
                تجاهل مؤقتاً
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
