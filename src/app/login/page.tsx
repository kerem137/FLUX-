'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { Button, Input } from '@/components/ui';
import { Lock, AtSign, MessageCircle, Zap, Shield, Users } from 'lucide-react';

// ===== Constants =====
const FEATURES = [
  { icon: Zap, title: 'Hızlı', desc: 'Anlık iletim' },
  { icon: Shield, title: 'Güvenli', desc: 'Şifreli mesajlar' },
  { icon: Users, title: 'Gruplar', desc: 'Toplu sohbet' },
  { icon: MessageCircle, title: 'Medya', desc: 'Resim & Video' },
] as const;

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const supabase = createClient();
      const email = `${formData.username.toLowerCase().trim()}@flux.app`;

      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password: formData.password,
      });

      if (authError) {
        // If flux.app fails, try flowchat.app as fallback for old accounts
        if (authError.message.includes('Invalid login credentials')) {
          const fallbackEmail = `${formData.username.toLowerCase().trim()}@flowchat.app`;
          const { data: fallbackData, error: fallbackError } = await supabase.auth.signInWithPassword({
            email: fallbackEmail,
            password: formData.password,
          });

          if (!fallbackError && fallbackData?.session) {
            // Old account worked — navigate
            supabase
              .from('users')
              .update({ is_online: true, last_seen: new Date().toISOString() })
              .eq('id', fallbackData.user.id)
              .then(() => {});
            router.refresh();
            router.push('/chat');
            return;
          }

          setError('Kullanıcı adı veya şifre hatalı');
        } else if (authError.message.includes('Email not confirmed')) {
          setError('Hesabınız doğrulanmamış. Lütfen yeniden kayıt olun.');
        } else {
          setError(authError.message);
        }
        return;
      }

      if (!data.user || !data.session) {
        setError('Giriş başarısız oldu');
        return;
      }

      // Update online status (don't block navigation on failure)
      supabase
        .from('users')
        .update({ is_online: true, last_seen: new Date().toISOString() })
        .eq('id', data.user.id)
        .then(() => {});

      // Force Next.js to re-evaluate auth state with new cookies
      router.refresh();
      router.push('/chat');
    } catch {
      setError('Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex overflow-y-auto">
      {/* Left Panel - Branding (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-500 relative overflow-hidden">
        {/* Background blurs */}
        <div className="absolute inset-0">
          <div className="absolute w-80 h-80 bg-white/10 rounded-full blur-3xl" style={{ right: '5%', top: '15%' }} />
          <div className="absolute w-80 h-80 bg-white/10 rounded-full blur-3xl" style={{ right: '17%', top: '30%' }} />
          <div className="absolute w-80 h-80 bg-white/10 rounded-full blur-3xl" style={{ right: '29%', top: '45%' }} />
        </div>

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px),
                 linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)`,
            backgroundSize: '50px 50px',
          }}
        />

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

            <h1 className="text-4xl font-bold mb-4">Tekrar Hoş Geldin! 👋</h1>
            <p className="text-lg text-white/80 max-w-md mb-8">
              Arkadaşların seni bekliyor. Hemen giriş yap ve sohbete katıl.
            </p>

            <div className="grid grid-cols-2 gap-4 max-w-md">
              {FEATURES.map(({ icon: Icon, title, desc }, i) => (
                <motion.div
                  key={title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className="bg-white/10 backdrop-blur-sm rounded-xl p-4"
                >
                  <Icon className="w-6 h-6 mb-2" />
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-sm text-white/70">{desc}</p>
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
            <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <span className="text-2xl font-bold gradient-text tracking-tight">FLUX</span>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-[var(--text-primary)]">Giriş Yap</h2>
            <p className="text-[var(--text-secondary)] mt-2">
              Hesabına giriş yap ve sohbete devam et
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
              autoComplete="username"
            />

            <Input
              label="Şifre"
              type="password"
              placeholder="••••••••"
              leftIcon={<Lock className="w-5 h-5" />}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              autoComplete="current-password"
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
              Giriş Yap
            </Button>
          </form>

          <p className="text-center text-[var(--text-secondary)] mt-6">
            Hesabın yok mu?{' '}
            <Link href="/register" className="text-[var(--accent-light)] hover:underline font-medium">
              Kayıt Ol
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
