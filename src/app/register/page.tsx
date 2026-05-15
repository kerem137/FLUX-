'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { Button, Input } from '@/components/ui';
import { User, Lock, AtSign, MessageCircle, Sparkles, Zap } from 'lucide-react';

// ===== Constants =====
const FEATURES = [
  { icon: Sparkles, text: 'Anlık mesajlaşma' },
  { icon: MessageCircle, text: 'Grup sohbetleri' },
  { icon: User, text: 'Kolay katılım sistemi' },
] as const;

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    username: '',
    display_name: '',
    password: '',
    confirmPassword: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Şifreler eşleşmiyor');
      return;
    }

    if (formData.password.length < 6) {
      setError('Şifre en az 6 karakter olmalı');
      return;
    }

    if (formData.username.length < 3) {
      setError('Kullanıcı adı en az 3 karakter olmalı');
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      setError('Kullanıcı adı sadece harf, rakam ve alt çizgi içerebilir');
      return;
    }

    setIsLoading(true);

    try {
      // Step 1: Create user via server API (handles admin creation + auto email confirm)
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username.trim(),
          display_name: formData.display_name.trim(),
          password: formData.password,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        setError(result.error || 'Kayıt başarısız oldu');
        return;
      }

      // Step 2: Use session from API response (server already signed in)
      const supabase = createClient();

      if (result.session) {
        // Set the session directly from API response
        const { error: sessionError } = await supabase.auth.setSession({
          access_token: result.session.access_token,
          refresh_token: result.session.refresh_token,
        });

        if (sessionError) {
          console.error('Session set error:', sessionError);
          router.push('/login');
          return;
        }

        router.refresh();
        router.push('/chat');
      } else {
        // Fallback: API couldn't create session, redirect to login
        router.push('/login');
      }
    } catch (err) {
      console.error('Register error:', err);
      setError('Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex overflow-y-auto">
      {/* Left Panel - Branding (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 relative overflow-hidden">
        {/* Background blurs */}
        <div className="absolute inset-0">
          <div className="absolute w-72 h-72 bg-white/10 rounded-full blur-3xl" style={{ left: '10%', top: '10%' }} />
          <div className="absolute w-72 h-72 bg-white/10 rounded-full blur-3xl" style={{ left: '25%', top: '25%' }} />
          <div className="absolute w-72 h-72 bg-white/10 rounded-full blur-3xl" style={{ left: '40%', top: '40%' }} />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-12 text-white">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-14 h-14 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center shadow-lg">
                <Zap className="w-8 h-8" />
              </div>
              <span className="text-3xl font-bold tracking-tight">FLUX</span>
            </div>

            <h1 className="text-4xl font-bold mb-4">
              Arkadaşlarınla <br />
              <span className="text-white/90">Anında Bağlan</span>
            </h1>

            <p className="text-lg text-white/80 max-w-md mb-8">
              Gerçek zamanlı mesajlaşma, medya paylaşımı ve grup sohbetleri ile iletişimde kal.
            </p>

            <div className="space-y-4">
              {FEATURES.map(({ icon: Icon, text }, i) => (
                <motion.div
                  key={text}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-white/90">{text}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 bg-[var(--bg-primary)]">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <span className="text-2xl font-bold gradient-text tracking-tight">FLUX</span>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-[var(--text-primary)]">Hesap Oluştur</h2>
            <p className="text-[var(--text-secondary)] mt-2">
              Hemen ücretsiz kayıt ol ve sohbete başla
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Kullanıcı Adı"
              placeholder="kullanici_adi"
              leftIcon={<AtSign className="w-5 h-5" />}
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              required
            />

            <Input
              label="Görünen İsim (Opsiyonel)"
              placeholder="Ahmet Yılmaz"
              leftIcon={<User className="w-5 h-5" />}
              value={formData.display_name}
              onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
            />

            <Input
              label="Şifre"
              type="password"
              placeholder="••••••••"
              leftIcon={<Lock className="w-5 h-5" />}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />

            <Input
              label="Şifre Tekrar"
              type="password"
              placeholder="••••••••"
              leftIcon={<Lock className="w-5 h-5" />}
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              required
            />

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
              >
                {error}
              </motion.div>
            )}

            <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
              Kayıt Ol
            </Button>
          </form>

          <p className="text-center text-[var(--text-secondary)] mt-6">
            Zaten hesabın var mı?{' '}
            <Link href="/login" className="text-[var(--accent-light)] hover:underline font-medium">
              Giriş Yap
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
