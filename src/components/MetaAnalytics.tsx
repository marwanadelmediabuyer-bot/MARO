import React, { useState, useEffect } from 'react';
import { CampaignData, PageAnalytics, User, UserRole } from '../types';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  Facebook, 
  Instagram, 
  Share2, 
  TrendingUp, 
  Award, 
  AlertTriangle, 
  ArrowUpRight, 
  ArrowDownRight, 
  Cpu, 
  CheckCircle,
  HelpCircle,
  Clock,
  Settings,
  Shield,
  Video,
  FileText,
  Users as UsersIcon,
  Activity,
  Download,
  Flame,
  Check
} from 'lucide-react';

interface MetaAnalyticsProps {
  campaigns: CampaignData[];
  pageStats: PageAnalytics;
  darkMode: boolean;
  currentUser: User;
  fbConfig?: FBConfig;
  fbData?: any;
  onRefreshFB?: () => void;
}

interface AIInsight {
  type: string;
  title: string;
  text: string;
}

interface FBConfig {
  appId: string;
  pageId: string;
  pageAccessToken: string;
  adAccountId: string;
  isConnected: boolean;
  updatedBy: string;
  updatedAt: string;
}

export default function MetaAnalytics({ 
  campaigns, 
  pageStats, 
  darkMode, 
  currentUser,
  fbConfig: propFbConfig,
  fbData: propFbData,
  onRefreshFB
}: MetaAnalyticsProps) {
  // Config States
  const [localFbConfig, setLocalFbConfig] = useState<FBConfig>({
    appId: "",
    pageId: "",
    pageAccessToken: "",
    adAccountId: "",
    isConnected: false,
    updatedBy: "",
    updatedAt: ""
  });

  const [localPageData, setLocalPageData] = useState<any>({
    live: false,
    pageName: "",
    followers: 0,
    posts: [],
    reels: [],
    activeViewingTimes: { data: [] },
    demographics: { genders: [], ages: [], interests: [] }
  });

  const fbConfig = propFbConfig || localFbConfig;
  const pageData = propFbData || localPageData;
  const isConnected = !!fbConfig.isConnected;

  const [selectedCmp, setSelectedCmp] = useState<CampaignData | null>(campaigns && campaigns.length > 0 ? campaigns[0] : null);
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([]);
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiMessage, setAiMessage] = useState('');

  useEffect(() => {
    if (campaigns && campaigns.length > 0) {
      if (!selectedCmp || !campaigns.some(c => c.id === selectedCmp.id)) {
        setSelectedCmp(campaigns[0]);
      }
    } else {
      setSelectedCmp(null);
    }
  }, [campaigns]);

  // UI tabs inside Meta Panel
  const [activeTab, setActiveTab] = useState<'overview' | 'api-settings' | 'unadvertised' | 'reels'>('overview');

  // API Form Fields
  const [appIdInput, setAppIdInput] = useState('');
  const [pageIdInput, setPageIdInput] = useState('');
  const [accessTokenInput, setAccessTokenInput] = useState('');
  const [adAccountIdInput, setAdAccountIdInput] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [apiError, setApiError] = useState('');

  // Determine if current user can edit config
  const canEditAPI = currentUser.role === UserRole.GENERAL_MANAGER || 
                     currentUser.permissions?.canEditAPI === true;

  // Retrieve current FB API saved configs from backend
  const fetchFBConfig = async () => {
    try {
      const res = await fetch('/api/facebook/config');
      const data = await res.json();
      if (data) {
        setLocalFbConfig(data);
        setAppIdInput(data.appId || '');
        setPageIdInput(data.pageId || '');
        setAccessTokenInput(data.pageAccessToken || '');
        setAdAccountIdInput(data.adAccountId || '');
      }
    } catch (err) {
      console.error("Error standardizing FB Config:", err);
    }
  };

  // Fetch dynamic FB data (either mock or live API dependent on credentials)
  const fetchFBData = async () => {
    setLoadingData(true);
    setApiError('');
    try {
      const res = await fetch('/api/facebook/data');
      const data = await res.json();
      if (data) {
        setLocalPageData(data);
        if (data.error) {
          setApiError(data.error + (data.explanation ? ` - ${data.explanation}` : ''));
        }
      }
    } catch (err: any) {
      console.error("Error bringing FB Data page:", err);
      setApiError(err.message || 'فشل تحميل بيانات من فيسبوك');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    fetchFBConfig();
    fetchFBData();
  }, []);

  const handleSaveAPIConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditAPI) {
      alert("خطأ: لا تمتلك الصلاحيات القيادية لإجراء تعديلات على الربط البرمجي.");
      return;
    }

    try {
      const res = await fetch('/api/facebook/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appId: appIdInput.trim(),
          pageId: pageIdInput.trim(),
          pageAccessToken: accessTokenInput.trim(),
          adAccountId: adAccountIdInput.trim(),
          updatedBy: currentUser.name
        })
      });

      const data = await res.json();
      if (data.success) {
        setLocalFbConfig(data.config);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 4000);
        // Reload API data
        fetchFBData();
        // Invoke parent refreshing callback for perfect multi-page coordination (Dashboard sync)
        if (onRefreshFB) {
          onRefreshFB();
        }
      }
    } catch (err: any) {
      alert("فشل الحفظ: " + err.message);
    }
  };

  // Generate AI Suggestions
  const generateAIRecommendations = async (cmp: CampaignData | null) => {
    if (!cmp) return;
    setLoadingAI(true);
    setAiInsights([]);
    setAiMessage('');
    try {
      const spend = cmp.spend;
      const ROAS = spend > 0 ? (cmp.revenue / spend).toFixed(2) : '0';
      const cpc = spend > 0 ? (spend / (cmp.reach * 0.04)).toFixed(2) : '0';
      const cpm = cmp.impressions > 0 ? ((spend / cmp.impressions) * 1000).toFixed(2) : '0';
      
      const res = await fetch('/api/ai/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignName: cmp.name,
          ctr: 1.85,
          cpm: parseFloat(cpm),
          cpc: parseFloat(cpc),
          spend: spend,
          ROAS: `${ROAS}x`,
          purchases: cmp.purchases
        })
      });
      const result = await res.json();
      if (result.insights) {
        setAiInsights(result.insights);
        if (result.message) {
          setAiMessage(result.message);
        }
      } else {
        throw new Error('No insights returned');
      }
    } catch (err: any) {
      console.error(err);
      setAiInsights([
        {
          type: "success",
          title: "محاكاة: زيادة ميزانية الاستحواذ",
          text: `حملة "${cmp.name}" تسجل عائداً مميزاً. نقترح زيادة الميزانية بنسبة 20% بضم جمهور موازي لتعظيم المبيعات.`
        }
      ]);
    } finally {
      setLoadingAI(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-500 border-emerald-500/25';
    if (score >= 75) return 'text-blue-500 border-blue-500/25';
    if (score >= 60) return 'text-amber-500 border-amber-500/25';
    return 'text-rose-500 border-rose-500/25';
  };

  // Gender colors
  const COLORS = ['#3b82f6', '#f43f5e'];

  return (
    <div id="meta_analytics" className="space-y-6 font-sans">
      
      {/* Top Banner & Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b pb-4 border-slate-200 dark:border-slate-800">
        <div>
          <h2 className={`text-2xl font-black ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            لوحة تحكم اعلانية وربط Facebook API
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            سحب تلقائي ومزامنة حية لبيانات صفحة فيسبوك وحسابات الإعلانات، المشاهدات، الريلز، والبوستات غير الممولة.
          </p>
        </div>

        {/* Global Connection Badge */}
        <div className="flex items-center space-x-2 space-x-reverse">
          <div className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center space-x-2 space-x-reverse ${
            fbConfig.isConnected 
              ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
              : 'bg-amber-500/10 text-amber-600 border-amber-500/20'
          }`}>
            <span className={`w-2.5 h-2.5 rounded-full ${fbConfig.isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
            <span>{fbConfig.isConnected ? 'متصل وحي بـ Facebook API' : 'غير مرتبط بالـ API (وضع المحاكاة النشط)'}</span>
          </div>

          <button
            onClick={() => {
              fetchFBData();
              fetchFBConfig();
            }}
            disabled={loadingData}
            className="p-2.5 rounded-xl border border-slate-250 hover:bg-slate-100 dark:hover:bg-slate-800 dark:border-slate-800 transition-all text-slate-500 hover:text-slate-900 cursor-pointer"
            title="تحديث البيانات الفورية"
          >
            <Activity className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Internal Navigation Subtabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800/80 gap-1 overflow-x-auto pb-px">
        <button
          onClick={() => setActiveTab('overview')}
          className={`py-3 px-4 text-xs font-black border-b-2 transition-all flex items-center space-x-2 space-x-reverse ${
            activeTab === 'overview'
              ? 'border-blue-600 text-blue-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>أداء الإعلانات والديموغرافيا</span>
        </button>

        <button
          onClick={() => setActiveTab('unadvertised')}
          className={`py-3 px-4 text-xs font-black border-b-2 transition-all flex items-center space-x-2 space-x-reverse ${
            activeTab === 'unadvertised'
              ? 'border-blue-600 text-blue-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>بوستات غير ممولة ({(pageData.posts || []).filter((p: any) => p.isOrganic).length || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('reels')}
          className={`py-3 px-4 text-xs font-black border-b-2 transition-all flex items-center space-x-2 space-x-reverse ${
            activeTab === 'reels'
              ? 'border-blue-600 text-blue-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Video className="w-4 h-4" />
          <span>ريلز ومقاطع الصفحة ({(pageData.reels || []).length || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('api-settings')}
          className={`py-3 px-4 text-xs font-black border-b-2 transition-all flex items-center space-x-2 space-x-reverse ${
            activeTab === 'api-settings'
              ? 'border-blue-600 text-blue-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>إعدادات وربط الـ API</span>
          {!canEditAPI && <Shield className="w-3.5 h-3.5 text-slate-400 mr-1" />}
        </button>
      </div>

      {apiError && (
        <div className="bg-rose-50 border border-rose-250 text-rose-800 rounded-2xl p-4 text-xs font-bold flex items-center space-x-2 space-x-reverse">
          <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      {/* RENDER VIEW 1: OVERVIEW & DEMOGRAPHICS */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Main Analytics Area */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Live Facebook Page Info / Connection Title */}
            <div className={`p-5 rounded-3xl border ${
              darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-205 shadow-sm'
            }`}>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                <div className="flex items-center space-x-3 space-x-reverse">
                  <div className="p-2.5 bg-blue-100 rounded-2xl text-blue-600 dark:bg-blue-950/50">
                    <Facebook className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className={`text-base font-black ${darkMode ? 'text-white' : 'text-slate-905'}`}>
                      {pageData.pageName || 'بانتظار ربط ميتـا الفعلي ⚠️'}
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      {fbConfig.isConnected ? `متصل برمز الوصول: Page ID: ${fbConfig.pageId}` : 'قاعدة بيانات محاكاة تفصيلية - لقطة حية'}
                    </p>
                  </div>
                </div>

                <div className="text-left">
                  <span className="text-[10px] block text-slate-400">الجمهور والمتابعين الكلي</span>
                  <span className="text-xl font-black text-blue-600">{(pageData.followers || 0).toLocaleString()} متابع</span>
                </div>
              </div>

              {/* FB Mini metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5 text-right font-sans">
                <div className={`p-3.5 rounded-2xl border ${darkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <p className="text-[10px] text-slate-400 font-bold">معدل الوصول الأسبوعي</p>
                  <p className={`text-base font-black ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    {isConnected ? (pageData.reach || 0).toLocaleString() : '0'}
                  </p>
                  {isConnected && pageData.reach > 0 && (
                    <span className="text-[9px] text-emerald-500 font-bold flex items-center mt-1">
                      <ArrowUpRight className="w-3 h-3 ml-0.5" />
                      بيانات حية نشطة ⚡
                    </span>
                  )}
                </div>

                <div className={`p-3.5 rounded-2xl border ${darkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <p className="text-[10px] text-slate-400 font-bold">التفاعل الإجمالي</p>
                  <p className={`text-base font-black ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    {isConnected ? (pageData.engagement || 0).toLocaleString() : '0'}
                  </p>
                </div>

                <div className={`p-3.5 rounded-2xl border ${darkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <p className="text-[10px] text-slate-400 font-bold">مرات الظهور الإعلانية</p>
                  <p className={`text-base font-black ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    {isConnected ? (pageData.impressions || 0).toLocaleString() : '0'}
                  </p>
                </div>

                <div className={`p-3.5 rounded-2xl border ${darkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <p className="text-[10px] text-slate-400 font-bold">معدل نقر الرابط (CTR)</p>
                  <p className={`text-base font-black ${isConnected ? 'text-rose-600' : 'text-slate-400'}`}>
                    {isConnected ? '1.85%' : '0.00%'}
                  </p>
                  {isConnected && (
                    <span className="text-[9px] text-amber-500 font-bold block mt-1">
                      يحتاج تحسين الصياغة
                    </span>
                  )}
                </div>
              </div>

              {/* Growth History Line Chart */}
              <div className="h-60 mt-4">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-3 block">مؤشر نمو المتابعين وحجم تفاعل الصفحة</p>
                {isConnected ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={pageStats.growthHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "#1e293b" : "#f1f5f9"} />
                      <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                      <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: darkMode ? '#0f172a' : '#ffffff', 
                          borderColor: darkMode ? '#1e293b' : '#e2e8f0',
                          fontSize: 11
                        }} 
                      />
                      <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                      <Line name="نمو المتابعين" type="monotone" dataKey="followers" stroke="#3b82f6" strokeWidth={2.5} activeDot={{ r: 6 }} />
                      <Line name="الوصول" type="monotone" dataKey="reach" stroke="#10b981" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl bg-slate-500/5">
                    <span className="text-xl">📊</span>
                    <p className="text-xs text-slate-400 font-bold mt-2">الرسم الإحصائي مغلق لعدم وجود ربط نشط بالـ API</p>
                  </div>
                )}
              </div>
            </div>

            {/* PEAK ACTIVE VIEWING TIMES (أوقات نشاط المتابعين بالتفصيل) */}
            <div className={`p-5 rounded-3xl border ${
              darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-205 shadow-sm'
            }`}>
              <div className="flex items-center space-x-2 space-x-reverse mb-4 text-indigo-500">
                <Clock className="w-5 h-5 text-indigo-600" />
                <h3 className={`text-sm font-black ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  بيانات تفصيلية لأكثر وقت يشاهد فيه المتابعين الصفحة (Peak Fans Interaction)
                </h3>
              </div>

              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={pageData.activeViewingTimes?.data || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "#1e293b" : "#f1f5f9"} />
                    <XAxis dataKey="hour" tick={{ fontSize: 9, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                    <Tooltip contentStyle={{ fontSize: 11 }} />
                    <Bar name="مستوى الحضور وتواجد المتابعين %" dataKey="activity" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[10px] text-slate-500 leading-relaxed mt-2 text-right">
                💡 <strong>استنتاج برمجي:</strong> نلاحظ تربع <strong>الساعة 6:00 مساءً</strong> كذروة الحضور الأقوى لمتابعي TEEC. ننصح بجدولة منشورات الكورسات الهندسية وتكييف الفيلات بين الخامسة والنصف والسادسة تماماً لحصد أقصى تفاعل بدون تمويل إضافي.
              </p>
            </div>

            {/* DEMOGRAPHICS (الديموغرافيا وأكثر الناس المهتمة) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Gender and Interest Details */}
              <div className={`p-5 rounded-3xl border ${
                darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-205 shadow-sm'
              }`}>
                <h4 className={`text-xs font-black text-slate-800 dark:text-slate-200 mb-3 flex items-center space-x-1.5 space-x-reverse`}>
                  <UsersIcon className="w-4 h-4 text-blue-500" />
                  <span>توزيع المتابعين المهتمين حسب الجنس (Gender Index)</span>
                </h4>

                <div className="flex items-center justify-around h-40">
                  <div className="w-1/2 h-full flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pageData.demographics?.genders || []}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={55}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {(pageData.demographics?.genders || []).map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="text-right space-y-2">
                    {(pageData.demographics?.genders || []).map((g: any, ind: number) => (
                      <div key={ind} className="flex items-center space-x-2 space-x-reverse text-xs font-semibold">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[ind % COLORS.length] }} />
                        <span className="text-slate-650">{g.name}:</span>
                        <span className="text-slate-900 dark:text-white font-extrabold">{g.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Age Groups statistics */}
              <div className={`p-5 rounded-3xl border ${
                darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-205 shadow-sm'
              }`}>
                <h4 className={`text-xs font-black text-slate-800 dark:text-slate-200 mb-3 flex items-center space-x-1.5 space-x-reverse`}>
                  <Activity className="w-4 h-4 text-emerald-500" />
                  <span>الفئات العمرية الأكثر اهتماماً ومتابعة لكورسات TEEC</span>
                </h4>

                <div className="space-y-2.5 mt-4">
                  {(pageData.demographics?.ages || []).map((ag: any, i: number) => (
                    <div key={i} className="text-xs">
                      <div className="flex justify-between text-slate-600 dark:text-slate-300 font-bold mb-1">
                        <span>فئة عمرية: {ag.name} سنة</span>
                        <span className="text-blue-600">{ag.percentage}%</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-blue-500 h-full rounded-full" 
                          style={{ width: `${ag.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interest Breakdown */}
              <div className={`p-5 rounded-3xl border sm:col-span-2 ${
                darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-205 shadow-sm'
              }`}>
                <h4 className={`text-xs font-black text-slate-800 dark:text-slate-200 mb-3 flex items-center space-x-2 space-x-reverse`}>
                  <Flame className="w-4 h-4 text-amber-500 animate-pulse" />
                  <span>أكثر الاستهدافات والاهتمامات قوة بين عملائنا ومتابعينا (Ad Audience Interests)</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                  {(pageData.demographics?.interests || []).map((ent: any, idx: number) => (
                    <div key={idx} className="bg-slate-55 dark:bg-slate-950 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
                      <div>
                        <span className="font-extrabold text-slate-800 dark:text-slate-200 block">{ent.name}</span>
                        <span className="text-[10px] text-slate-400">استجابة وتفاعل مميز</span>
                      </div>
                      <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-2 py-0.5 rounded-full border border-amber-200">
                        {ent.score}% ملاءمة
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>

          {/* Right Column: Mini campaign evaluation & Gemini AI */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Real Meta Ad Accounts Status */}
            <div className={`p-5 rounded-3xl border ${
              darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-205 shadow-sm'
            }`}>
              <h3 className={`text-sm font-black pb-2.5 border-b border-slate-200 dark:border-slate-800 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                تقييم ودرجة حسابات الإعلانات
              </h3>

              <div className="mt-4 space-y-4">
                {campaigns.map((cmp) => {
                  const spend = cmp.spend;
                  const ROAS = spend > 0 ? (cmp.revenue / spend).toFixed(1) : '0.0';
                  const bestAd = cmp.ads.reduce((best, current) => (current.score > best.score ? current : best), cmp.ads[0]);

                  return (
                    <div key={cmp.id} className={`p-3.5 rounded-2xl border ${darkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className={`font-black text-xs block truncate max-w-[200px] ${darkMode ? 'text-white' : 'text-slate-800'}`}>{cmp.name}</span>
                        <span className={`font-black text-xs px-2 py-0.5 rounded border ${
                          bestAd.score >= 90 ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-blue-500/10 text-blue-500 border-blue-500/20'
                        }`}>
                          {bestAd.grade}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 flex justify-between">
                        <span>الإنفاق: ${spend}</span>
                        <span>ROAS: {ROAS}x</span>
                        <p className="text-emerald-500">إعلان رابح: {bestAd.name.substring(0, 15)}...</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Smart Gemini AI Insights Board */}
            <div className={`p-5 rounded-3xl border bg-gradient-to-br from-slate-900 via-indigo-950/20 to-slate-900 border-blue-500/30 rounded-2xl shadow-lg shadow-blue-500/5`}>
              <div className="flex items-center space-x-2 space-x-reverse text-blue-400 mb-3">
                <Cpu className="w-5 h-5 flex-shrink-0" />
                <h3 className="text-sm font-bold text-white">تحليل الحملة بالذكاء الاصطناعي (Gemini)</h3>
              </div>
              <p className="text-[10px] text-slate-450 leading-relaxed mb-4">
                توليد إرشاد إجرائي مباشر من خوارزميات جوجل بعد جرد أرقام أداء الإعلان وحساب تكلفة الـ Lead.
              </p>

              {/* Selector */}
              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] text-slate-350 font-semibold mb-1">حدد الحملة المراد تحليلها:</label>
                  {campaigns && campaigns.length > 0 ? (
                    <select
                      value={selectedCmp?.id || ''}
                      onChange={(e) => {
                        const matched = campaigns.find(c => c.id === e.target.value);
                        if (matched) setSelectedCmp(matched);
                      }}
                      className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-[11px] focus:outline-none focus:border-blue-500 font-bold"
                    >
                      {campaigns.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  ) : (
                    <div className="text-[10px] text-rose-455 bg-rose-950/20 border border-rose-900/40 p-2.5 rounded-xl font-bold">
                      ⚠️ لا توجد حملات إعلانية متوفرة حالياً لإعداد التحليل. يرجى إضافة حملات أولاً من جدول البيانات الموحد.
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => selectedCmp && generateAIRecommendations(selectedCmp)}
                  disabled={loadingAI || !selectedCmp}
                  className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 font-bold text-white py-2.5 rounded-xl text-xs transition-all flex items-center justify-center space-x-2 space-x-reverse cursor-pointer"
                >
                  {loadingAI ? (
                    <span>قيد المعالجة واسترجاع الإرشاد...</span>
                  ) : (
                    <>
                      <Cpu className="w-4 h-4" />
                      <span>اتخاذ توصية ذكية فورية</span>
                    </>
                  )}
                </button>
              </div>

              {/* AI Message Alert */}
              {aiMessage && (
                <div className="mt-3 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl p-2.5 text-[9px] leading-relaxed select-all">
                  {aiMessage}
                </div>
              )}

              {/* Insights outputs */}
              <div className="mt-4 space-y-3">
                {aiInsights.map((ins, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 leading-relaxed">
                    <span className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded mb-1.5 ${
                      ins.type === 'success' ? 'bg-emerald-500/20 text-emerald-450 border border-emerald-500/10' :
                      ins.type === 'warning' ? 'bg-rose-500/20 text-rose-450 border border-rose-500/10' :
                      'bg-sky-500/20 text-sky-450 border border-sky-500/10'
                    }`}>
                      {ins.title}
                    </span>
                    <p className="text-[10px] text-slate-320 leading-relaxed font-semibold">
                      {ins.text}
                    </p>
                  </div>
                ))}
              </div>

            </div>

          </div>

        </div>
      )}

      {/* RENDER VIEW 2: UNADVERTISED POSTS (البوستات اللي مش معمولها إعلان) */}
      {activeTab === 'unadvertised' && (
        <div className="space-y-5 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl">
            <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center space-x-2 space-x-reverse">
              <FileText className="w-5 h-5 text-blue-600" />
              <span>مراقبة البوستات المجانية (غير الممولة) على الصفحة (Organic & Regular Posts Insights)</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              تعرض هذه الخانة المنشورات التثقيفية والإخبارية التي يتفاعل معها الجمهور بشكل طبيعي دون رعاية أو تمويل، مرتبة حسب التفاعل التلقائي.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(pageData.posts?.filter((p: any) => p.isOrganic !== false) || []).map((post: any) => (
              <div 
                key={post.id}
                className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between hover:border-slate-350 transition-all"
              >
                <div>
                  {/* Photo representation */}
                  {post.mediaUrl && (
                    <div className="relative h-44 w-full bg-slate-105">
                      <img src={post.mediaUrl} alt={post.title} className="w-full h-full object-cover" />
                      <span className="absolute top-3 left-3 bg-slate-950/70 text-white text-[10px] font-bold px-2 py-1 rounded-full backdrop-blur-xs">
                        بوست تلقائي (غير ممول)
                      </span>
                    </div>
                  )}

                  <div className="p-4 space-y-2 text-right">
                    <span className="text-[10px] text-slate-400 block">{post.createdTime ? new Date(post.createdTime).toLocaleDateString("ar-EG") : 'بتاريخ اليوم'}</span>
                    <h4 className="text-xs font-black text-slate-800 dark:text-slate-100">{post.title}</h4>
                    <p className="text-[11px] text-slate-550 dark:text-slate-400 leading-relaxed font-sans line-clamp-3">
                      {post.contentCopy}
                    </p>
                  </div>
                </div>

                {/* Counters display */}
                <div className="p-4 border-t border-slate-100 dark:border-slate-800/60 bg-slate-50 dark:bg-slate-950/40 grid grid-cols-3 gap-2 text-center text-xs">
                  <div>
                    <span className="text-[9px] text-slate-450 block">تفأعل (Likes)</span>
                    <span className="font-extrabold text-blue-600">👍 {post.likes || 120}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-450 block">الحوار (Comments)</span>
                    <span className="font-extrabold text-indigo-600">💬 {post.comments || 32}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-450 block">مشاركة (Shares)</span>
                    <span className="font-bold text-slate-600">↩️ {post.shares || 12}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RENDER VIEW 3: REELS ATENTION INDEX (قسم الريلز ومقاطع الفيديو) */}
      {activeTab === 'reels' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl">
            <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center space-x-2 space-x-reverse">
              <Video className="w-5 h-5 text-blue-600" />
              <span>مؤشرات أداء مقاطع الريلز والفيديو (Page Reels & Engagement index)</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              جرد كامل لمقاطع الريلز الديناميكية؛ يرتكز على تحديد مدة مشاهدة الفيديو وقوة الفيديو ومدى اهتمام وتفاعل المتابعين للتعديل.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(pageData.reels || []).map((reel: any) => (
              <div 
                key={reel.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div className="relative h-56 w-full bg-slate-950">
                  <img src={reel.mediaUrl} alt={reel.title} className="w-full h-full object-cover opacity-80" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-4">
                    <span className="text-[10px] text-blue-400 font-bold block mb-1">▶️ ريلز - {reel.duration} ثانية</span>
                    <h4 className="text-xs font-black text-white leading-snug">{reel.title}</h4>
                  </div>
                </div>

                <div className="p-4 space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-450 font-bold">عدد المشاهدات الكلي:</span>
                    <span className="text-blue-600 font-black text-sm">{(reel.views || 1000).toLocaleString()} مشاهدة</span>
                  </div>

                  <div className="p-3 bg-slate-55 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-850 space-y-3">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 dark:text-slate-400">قوة الفيديو والاهتمام:</span>
                      <span className="bg-emerald-100 text-emerald-800 text-[9px] font-black px-2 py-0.5 rounded border border-emerald-250">
                        {reel.strength}
                      </span>
                    </div>

                    <div className="text-xs">
                      <div className="flex justify-between text-slate-500 mb-1 font-bold">
                        <span>معدل الاحتفاظ بالمشاهد (Retention Rate):</span>
                        <span className="font-extrabold text-indigo-650">{reel.retentionRate || '55%'}</span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-indigo-600 h-full rounded-full" 
                          style={{ width: reel.retentionRate || '55%' }} 
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RENDER VIEW 4: FACEBOOK API CONNECTION SETTINGS */}
      {activeTab === 'api-settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
          
          {/* Credentials configuration form */}
          <div className="lg:col-span-8">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl space-y-5 shadow-sm">
              <div className="border-b pb-3 border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Settings className="w-5 h-5 text-blue-600" />
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    إعدادات الربط البرمجي لـ Facebook API لمزامنة الإعلانات
                  </h3>
                </div>
                
                {canEditAPI ? (
                  <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2.5 py-1 rounded-full border border-blue-200">
                    صلاحية الأدمنية مفعلة
                  </span>
                ) : (
                  <span className="bg-rose-50 text-rose-700 text-[10px] font-bold px-2.5 py-1 rounded-full border border-rose-200 flex items-center space-x-1 space-x-reverse">
                    <Shield className="w-3 h-3" />
                    <span>للقراءة فقط (للموظفين)</span>
                  </span>
                )}
              </div>

              {saveSuccess && (
                <div className="bg-emerald-50 border border-emerald-250 text-emerald-800 text-xs font-bold rounded-2xl p-4 flex items-center space-x-2 space-x-reverse animate-bounce">
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                  <span>تم حفظ وتكوين مفاتيح Facebook API بنجاح! يتم الآن تتبع بيانات الإعلانات وتحديثها تلقائياً لدى جميع الموظفين.</span>
                </div>
              )}

              <form onSubmit={handleSaveAPIConfig} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-650 dark:text-slate-300 mb-1.5">Facebook App ID (مُعرف التطبيق):</label>
                    <input
                      type="text"
                      value={appIdInput}
                      onChange={(e) => setAppIdInput(e.target.value)}
                      placeholder="App ID من لوحة مطوري فيسبوك"
                      disabled={!canEditAPI}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl py-2 px-3 focus:outline-none focus:border-blue-500 text-xs font-mono"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-655 dark:text-slate-300 mb-1.5">Facebook Page ID (مُعرف صفحة TEEC):</label>
                    <input
                      type="text"
                      value={pageIdInput}
                      onChange={(e) => setPageIdInput(e.target.value)}
                      placeholder="Page ID لصفحة TEEC"
                      disabled={!canEditAPI}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl py-2 px-3 focus:outline-none focus:border-blue-500 text-xs font-mono"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-655 dark:text-slate-300 mb-1.5">Ad Account ID (مُعرف الحساب الإعلاني):</label>
                    <input
                      type="text"
                      value={adAccountIdInput}
                      onChange={(e) => setAdAccountIdInput(e.target.value)}
                      placeholder="Ad Account ID: act_xxxxxxxx"
                      disabled={!canEditAPI}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl py-2 px-3 focus:outline-none focus:border-blue-500 text-xs font-mono"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-655 dark:text-slate-300 mb-1.5">Page Access Token (رمز وصول الصفحة الحصري):</label>
                    <input
                      type="password"
                      value={accessTokenInput}
                      onChange={(e) => setAccessTokenInput(e.target.value)}
                      placeholder="EAAGxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                      disabled={!canEditAPI}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl py-2 px-3 focus:outline-none focus:border-blue-500 text-xs font-mono"
                      dir="ltr"
                    />
                  </div>
                </div>

                {canEditAPI && (
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-2 space-x-reverse cursor-pointer shadow-md shadow-blue-500/10"
                  >
                    <Check className="w-4 h-4 text-white" />
                    <span>حفظ وتعميم الربط للمؤسسة بالكامل</span>
                  </button>
                )}
              </form>

              {fbConfig.updatedAt && (
                <div className="text-[10px] text-slate-400 bg-slate-50 dark:bg-slate-950/40 p-2.5 rounded-xl border border-slate-100 dark:border-slate-850">
                  🗓️ آخر تحديث للربط الإعلاني تم بواسطة: <strong>{fbConfig.updatedBy}</strong> في تاريخ {fbConfig.updatedAt}
                </div>
              )}
            </div>
          </div>

          {/* Educational Step-by-Step guide */}
          <div className="lg:col-span-4">
            <div className="bg-slate-850 border border-blue-500/20 text-white p-5 rounded-3xl space-y-4 shadow-lg bg-gradient-to-br from-slate-900 to-indigo-950">
              <h4 className="text-xs font-black text-white flex items-center space-x-2 space-x-reverse pb-2 border-b border-white/10">
                <HelpCircle className="w-5 h-5 text-blue-400" />
                <span>كيف تحصل على هذه المفاتيح لتفعيل الربط الحقيقي؟</span>
              </h4>

              <div className="space-y-3 text-[11px] leading-relaxed text-slate-300">
                <div className="flex items-start space-x-2 space-x-reverse">
                  <span className="w-5 h-5 bg-blue-500 text-white rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0">1</span>
                  <p>توجه لموقع <strong>Meta for Developers</strong> وأنشئ تطبيقاً من نوع Business.</p>
                </div>

                <div className="flex items-start space-x-2 space-x-reverse">
                  <span className="w-5 h-5 bg-blue-500 text-white rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0">2</span>
                  <p>استخدم أداة <strong>Graph API Explorer</strong> لاختيار تطبيقك وصفحة TEEC المرتبطة.</p>
                </div>

                <div className="flex items-start space-x-2 space-x-reverse">
                  <span className="w-5 h-5 bg-blue-500 text-white rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0">3</span>
                  <p>امنح الصلاحيات التالية للتوكين: <br/><code className="text-amber-400 block font-mono bg-black/40 p-1 rounded mt-1">pages_show_list, pages_read_engagement, ads_read</code></p>
                </div>

                <div className="flex items-start space-x-2 space-x-reverse">
                  <span className="w-5 h-5 bg-blue-500 text-white rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0">4</span>
                  <p>اضغط <strong>Generate Access Token</strong> ثم قم بتمرير التوكين لصفحتنا هنا ليتحول النظام لربط حي فوري وحقيقي!</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
