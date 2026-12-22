import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader2, Lock } from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { useStore } from '../../context/StoreContext';

interface AdminLoginProps {
  onBackToStore: () => void;
  onSuccess: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onBackToStore, onSuccess }) => {
  const { loginAdminCredentials, loginAdminGoogle } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await loginAdminCredentials(email, password);
      if (res.ok) {
        onSuccess();
      } else {
        setError(res.error || 'Credenciais inválidas.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      const res = await loginAdminGoogle();
      if (res.ok) {
        onSuccess();
      } else {
        setError(res.error || 'Não foi possível autenticar.');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#161110] flex flex-col items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-[420px] bg-[#FAF8F5] p-8 md:p-10 border border-[#E6DBD0]"
      >
        <div className="text-center mb-8">
          <BrandLogo tone="bordeaux" size="md" />
          <p className="mt-4 text-xs tracking-[0.2em] uppercase text-[#8C6E45]">
            Acesso Administrativo
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-[#6E625D] mb-1.5">E-mail</label>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@x.com"
              className="w-full h-11 px-3.5 bg-white border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#6E625D] mb-1.5">Senha</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-11 px-3.5 bg-white border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A]"
            />
          </div>

          {error && (
            <p className="text-xs text-[#9E1C1C] bg-[#9E1C1C]/8 border border-[#9E1C1C]/20 p-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-[#5C0A0A] text-[#FAF8F5] text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#3F0606] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span>Entrar no Painel</span>
              </>
            )}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3 text-[11px] text-[#8C7E77]">
          <span className="h-px flex-1 bg-[#E6DBD0]" />
          <span>ou nuvem Firebase</span>
          <span className="h-px flex-1 bg-[#E6DBD0]" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={googleLoading}
          className="w-full h-11 border border-[#161110] text-[#161110] text-xs font-medium uppercase tracking-[0.1em] hover:bg-[#161110] hover:text-[#FAF8F5] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {googleLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <span>Entrar com Google (Admin Firebase)</span>
          )}
        </button>

        <button
          type="button"
          onClick={onBackToStore}
          className="mt-7 w-full inline-flex items-center justify-center gap-2 text-xs text-[#6E625D] hover:text-[#5C0A0A] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar para a loja</span>
        </button>
      </motion.div>
    </div>
  );
};
