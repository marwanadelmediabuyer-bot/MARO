import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { SYSTEM_USERS } from '../mockData';
import { Key, ShieldAlert, UserCheck, Lock, Globe } from 'lucide-react';

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
  onAddLoginHistory: (record: { username: string; role: UserRole; status: 'نجاح' | 'فشل'; device: string }) => void;
  usersList?: User[];
}

export default function LoginScreen({ onLoginSuccess, onAddLoginHistory, usersList = SYSTEM_USERS }: LoginScreenProps) {
  const [password, setPassword] = useState('');
  const [customUsername, setCustomUsername] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!customUsername.trim()) {
      setError('يرجى إدخال اسم المستخدم لمتابعة الدخول');
      return;
    }
    if (!password.trim()) {
      setError('يرجى إدخال كلمة المرور الخاصة بك');
      return;
    }

    // Check if user exists in pre-defined list
    const matched = usersList.find(u => u.username === customUsername.trim().toLowerCase());
    if (matched) {
      const requiredPassword = matched.password || '123456';
      if (password !== requiredPassword) {
        setError('كلمة المرور المدخلة غير صحيحة! يرجى التحقق ومحاولة الدخول مجدداً.');
        onAddLoginHistory({
          username: customUsername.trim(),
          role: matched.role,
          status: 'فشل',
          device: navigator.userAgent.includes('Mobi') ? 'هاتف محمول - متصفح سفاري' : 'جهاز كمبيوتر - متصفح كروم'
        });
        return;
      }

      onAddLoginHistory({
        username: customUsername.trim(),
        role: matched.role,
        status: 'نجاح',
        device: navigator.userAgent.includes('Mobi') ? 'هاتف محمول - متصفح سفاري' : 'جهاز كمبيوتر - متصفح كروم'
      });
      onLoginSuccess(matched);
    } else {
      // Create a transient spectator user if someone enters a custom username to ensure they never get locked out
      const guestUser: User = {
        id: `transient-${Date.now()}`,
        name: customUsername,
        username: customUsername.toLowerCase(),
        role: UserRole.VIEWER,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=face'
      };
      onAddLoginHistory({
        username: customUsername,
        role: UserRole.VIEWER,
        status: 'نجاح',
        device: 'جهاز جديد - مستخدم مخصص زائر'
      });
      onLoginSuccess(guestUser);
    }
  };

  return (
    <div id="login_card_wrapper" className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="flex justify-center mb-5">
          <div className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/15 border border-blue-400/20">
            <span className="text-white font-black text-2xl tracking-widest">TEEC</span>
          </div>
        </div>
        <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white mb-2">
          لوحة تحكم اعلانية
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w">
          بوابة الإدارة الموحدة لربط الحملات وقراءة بيانات Meta ومزامنة Google Sheets لشركاء النجاح
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 py-8 px-6 shadow-xl rounded-3xl sm:px-10">
          
          <div className="flex justify-center mb-6 pb-2 border-b border-slate-100 dark:border-slate-800/60">
            <span className="text-sm font-black text-blue-600 bg-blue-50 dark:bg-blue-950/40 dark:text-blue-400 px-4 py-1.5 rounded-full flex items-center space-x-1.5 space-x-reverse">
              <Lock className="w-4 h-4" />
              <span>تسجيل دخول مخصص وآمن</span>
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl p-3 flex items-center space-x-3 space-x-reverse text-red-600 dark:text-red-400 text-xs font-semibold">
                <ShieldAlert className="w-4 h-4 flex-shrink-0 text-red-500" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label htmlFor="username" className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  اسم المستخدم أو البريد الإلكتروني
                </label>
                <input
                  id="username"
                  type="text"
                  dir="ltr"
                  value={customUsername}
                  onChange={(e) => setCustomUsername(e.target.value)}
                  placeholder="أدخل اسم المستخدم"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl py-2.5 px-4 focus:outline-none focus:border-blue-500 text-sm focus:bg-white dark:focus:bg-slate-900 transition-all font-mono"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  كلمة المرور المشفرة
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="أدخل كلمة المرور"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-xl py-2.5 px-4 focus:outline-none focus:border-blue-500 text-sm focus:bg-white dark:focus:bg-slate-900 transition-all"
                />
              </div>
            </div>

            <button
              id="login_submit_btn"
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white py-3 px-4 rounded-xl font-bold tracking-wide transition-all shadow-md shadow-blue-500/15 flex items-center justify-center space-x-2 space-x-reverse hover:translate-y-[-1px] text-sm cursor-pointer"
            >
              <UserCheck className="w-5 h-5 text-white" />
              <span>دخول آمن إلى لوحة التحكم</span>
            </button>
          </form>

          <div className="mt-8 flex flex-col space-y-2.5 text-center text-[11px] text-slate-400 dark:text-slate-500 border-t border-slate-100 dark:border-slate-800/60 pt-5">
            <span className="flex items-center justify-center space-x-1.5 space-x-reverse font-medium">
              <Lock className="w-3.5 h-3.5 text-emerald-500" />
              <span className="text-slate-500 dark:text-slate-400 font-bold">جميع الحقوق محفوظة لمهندس مروان عادل</span>
            </span>
            <a 
              href="https://teec-courses.com/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="hover:underline text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center space-x-1 space-x-reverse"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>شركة https://teec-courses.com/</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
