
import React, { useState } from 'react';
import { User } from '../types';
import { findUser, registerUser } from '../services/storage';
import { 
  FileSpreadsheet, 
  Lock, 
  Mail, 
  User as UserIcon, 
  ArrowRight, 
  Loader2, 
  Fingerprint,
  Sun,
  Moon,
  Palette
} from 'lucide-react';

interface AuthScreenProps {
  onLogin: (user: User) => void;
  theme: string;
  onThemeChange: (theme: any) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, theme, onThemeChange }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Simulate Network Delay
    await new Promise(r => setTimeout(r, 1500));

    if (isLogin) {
      const user = await findUser(email);
      if (user && user.password === password) {
        onLogin({ id: user.id, email: user.email, name: user.name });
      } else {
        setError("Invalid credentials. Try again.");
      }
    } else {
      const existing = await findUser(email);
      if (existing) {
        setError("User already registered. Switch to login.");
      } else {
        const newUser = { id: Math.random().toString(36).substr(2, 9), email, name, password };
        await registerUser(newUser);
        onLogin({ id: newUser.id, email: newUser.email, name: newUser.name });
      }
    }
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 2000));
    // Simulated Google Auth Result
    const googleUser = {
      id: 'google-user-123',
      email: 'user@gmail.com',
      name: 'Google User',
    };
    await registerUser({ ...googleUser, password: 'google-auth-no-pass' });
    onLogin(googleUser);
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      <div className="bg-mesh"></div>
      
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 blur-[120px] rounded-full animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-500/10 blur-[120px] rounded-full"></div>

      <div className="max-w-md w-full glass-card rounded-[3.5rem] shadow-2xl p-10 md:p-14 border-white/20 relative z-10 animate-in zoom-in-95 duration-700">
        <div className="text-center space-y-4 mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-[2rem] shadow-2xl shadow-blue-500/30 mb-4 animate-bounce">
            <FileSpreadsheet className="text-white w-10 h-10" />
          </div>
          <h1 className="text-3xl font-black text-primary tracking-tighter">
            Fusion<span className="text-blue-500">3D</span>
          </h1>
          <p className="text-secondary font-bold text-xs uppercase tracking-[0.3em]">
            Precision Analytics Gateway
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {!isLogin && (
            <div className="relative group">
              <UserIcon className="absolute left-5 top-5 text-secondary group-focus-within:text-blue-500 transition-colors" size={18} />
              <input
                required
                type="text"
                placeholder="Display Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-14 pr-6 py-5 bg-black/5 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-bold text-primary transition-all border border-transparent focus:border-blue-500/20"
              />
            </div>
          )}

          <div className="relative group">
            <Mail className="absolute left-5 top-5 text-secondary group-focus-within:text-blue-500 transition-colors" size={18} />
            <input
              required
              type="email"
              placeholder="Email Identity"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-14 pr-6 py-5 bg-black/5 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-bold text-primary transition-all border border-transparent focus:border-blue-500/20"
            />
          </div>

          <div className="relative group">
            <Lock className="absolute left-5 top-5 text-secondary group-focus-within:text-blue-500 transition-colors" size={18} />
            <input
              required
              type="password"
              placeholder="Security Key"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-14 pr-6 py-5 bg-black/5 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-bold text-primary transition-all border border-transparent focus:border-blue-500/20"
            />
          </div>

          {error && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-500 text-[10px] font-black uppercase tracking-widest flex items-center gap-3 animate-in shake">
              <Fingerprint size={16} /> {error}
            </div>
          )}

          <button 
            disabled={loading}
            type="submit"
            className="w-full py-6 bg-blue-600 text-white rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-blue-500/40 hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center gap-4 group"
          >
            {loading ? <Loader2 className="animate-spin" /> : (
              <>
                {isLogin ? 'Establish Connection' : 'Register Identity'}
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-secondary/10"></div>
          </div>
          <div className="relative flex justify-center text-[10px] uppercase font-black tracking-widest">
            <span className="px-4 bg-transparent text-secondary/40 backdrop-blur-xl">Neural Sync</span>
          </div>
        </div>

        <button 
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full mt-8 py-5 glass-card bg-white/40 border-white/60 text-primary rounded-3xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-4 hover:bg-white/60 transition-all active:scale-95"
        >
          <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" className="w-5 h-5" alt="Google" />
          Sign in with Google
        </button>

        <p className="mt-10 text-center text-secondary text-[10px] font-black uppercase tracking-widest">
          {isLogin ? "No identity found?" : "Already registered?"}
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="ml-2 text-blue-500 hover:underline"
          >
            {isLogin ? "Initialize Registration" : "Switch to Login"}
          </button>
        </p>

        {/* Floating Theme Toggle */}
        <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/5 p-2 rounded-full backdrop-blur-xl border border-white/10">
          <button onClick={() => onThemeChange('light')} className={`p-2 rounded-full ${theme === 'light' ? 'bg-white shadow-lg text-blue-500' : 'text-secondary'}`}><Sun size={14}/></button>
          <button onClick={() => onThemeChange('dark')} className={`p-2 rounded-full ${theme === 'dark' ? 'bg-slate-800 shadow-lg text-yellow-500' : 'text-secondary'}`}><Moon size={14}/></button>
          <button onClick={() => onThemeChange('vibrant')} className={`p-2 rounded-full ${theme === 'vibrant' ? 'bg-indigo-600 shadow-lg text-white' : 'text-secondary'}`}><Palette size={14}/></button>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
