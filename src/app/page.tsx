'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { PageLoading } from '@/components/ui';
import {
  Users, Zap, Shield, ArrowRight, MessageSquare, Globe,
  Mic, Image as ImageIcon, Bot, Lock, Smartphone, Monitor,
  ChevronRight, Send, Hash, Star
} from 'lucide-react';

// ===== Constants =====
const FEATURES = [
  { icon: Zap, title: 'Anlık İletim', desc: 'Mesajlar milisaniyeler içinde ulaşır. Gerçek zamanlı WebSocket altyapısı.', color: 'from-amber-500 to-orange-500', glow: 'shadow-amber-500/20' },
  { icon: Users, title: 'Grup Sohbetleri', desc: 'Sınırsız grup oluştur, davet koduyla arkadaşlarını ekle.', color: 'from-blue-500 to-cyan-500', glow: 'shadow-blue-500/20' },
  { icon: Shield, title: 'Güvenli Altyapı', desc: 'RLS politikaları ve şifreli bağlantılarla veriler güvende.', color: 'from-emerald-500 to-green-500', glow: 'shadow-emerald-500/20' },
  { icon: Bot, title: 'KeroBOT AI', desc: '@KeroBOT etiketle, yapay zeka asistanından anında yanıt al.', color: 'from-violet-500 to-purple-500', glow: 'shadow-violet-500/20' },
  { icon: Mic, title: 'Sesli Mesajlar', desc: 'Yazmak istemediğinde sesli mesaj gönder, tek tuşla.', color: 'from-pink-500 to-rose-500', glow: 'shadow-pink-500/20' },
  { icon: ImageIcon, title: 'Medya Paylaşımı', desc: 'Resim, video ve dosya paylaş. Sürükle-bırak desteği.', color: 'from-indigo-500 to-blue-500', glow: 'shadow-indigo-500/20' },
] as const;

const STEPS = [
  { num: '01', title: 'Kayıt Ol', desc: 'Kullanıcı adı ve şifre ile saniyeler içinde hesap oluştur.', icon: Smartphone },
  { num: '02', title: 'Grup Oluştur', desc: 'Kendi sohbet grubunu oluştur veya davet koduyla katıl.', icon: Hash },
  { num: '03', title: 'Sohbete Başla', desc: 'Anlık mesajlaş, medya paylaş, KeroBOT ile eğlen.', icon: Send },
] as const;

const STATS = [
  { value: '< 50ms', label: 'Mesaj Gecikmesi' },
  { value: '7/24', label: 'Erişim' },
  { value: '∞', label: 'Grup Limiti' },
  { value: 'AI', label: 'Entegre Asistan' },
] as const;

export default function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      setIsLoggedIn(!!user);
    };
    checkAuth();
  }, []);

  if (isLoggedIn === null) {
    return <PageLoading />;
  }

  return (
    <div className="min-h-screen bg-[#07070d] text-white overflow-x-hidden">
      {/* ===== Background Grid + Glows ===== */}
      <div className="fixed inset-0 pointer-events-none">
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.4) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
        <div className="absolute top-[-10%] left-[15%] w-[500px] h-[500px] bg-indigo-600/[0.07] rounded-full blur-[130px]" />
        <div className="absolute bottom-[-10%] right-[15%] w-[400px] h-[400px] bg-purple-600/[0.06] rounded-full blur-[130px]" />
      </div>

      {/* ===== Navbar ===== */}
      <nav className="sticky top-0 z-50 bg-[#07070d]/80 backdrop-blur-2xl border-b border-white/[0.06]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Zap className="w-[18px] h-[18px] text-white" />
            </div>
            <span className="text-lg font-extrabold tracking-tight">FLUX</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            {isLoggedIn ? (
              <Link
                href="/chat"
                className="flex items-center gap-2 px-4 sm:px-5 py-2.5 bg-indigo-500 hover:bg-indigo-600 rounded-xl font-medium transition-colors text-sm min-h-[44px]"
              >
                Sohbete Git <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link href="/login" className="hidden sm:flex items-center px-4 py-2.5 text-white/60 hover:text-white transition-colors text-sm font-medium min-h-[44px]">
                  Giriş Yap
                </Link>
                <Link
                  href="/register"
                  className="flex items-center gap-2 px-4 sm:px-5 py-2.5 bg-indigo-500 hover:bg-indigo-600 rounded-xl font-medium transition-colors text-sm min-h-[44px]"
                >
                  Başla <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="relative z-10">
        {/* ===== Hero ===== */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 sm:pt-24 pb-10 sm:pb-16">
          <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
            {/* Left — Text */}
            <div className="flex-1 text-center lg:text-left max-w-xl lg:max-w-none">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-indigo-500/[0.08] border border-indigo-500/20 rounded-full text-xs sm:text-sm text-indigo-300/90 mb-5 sm:mb-6">
                <Zap className="w-3.5 h-3.5 text-indigo-400" />
                Yeni nesil sohbet platformu
              </div>

              <h1 className="text-[32px] sm:text-5xl lg:text-[56px] font-bold leading-[1.15] mb-5 sm:mb-6 tracking-tight">
                Sohbetin
                <br className="hidden sm:block" />{' '}
                <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">en akıcı hali.</span>
              </h1>

              <p className="text-[15px] sm:text-lg text-white/50 mb-7 sm:mb-9 max-w-md mx-auto lg:mx-0 leading-relaxed">
                Gruplar oluştur, arkadaşlarını davet et, medya paylaş ve yapay zeka asistanıyla sohbet et — hepsi tek yerde.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-3 justify-center lg:justify-start">
                <Link
                  href="/register"
                  className="group w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 rounded-xl font-semibold text-[15px] transition-all shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/35 min-h-[48px]"
                >
                  Ücretsiz Başla
                  <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
                <Link
                  href="/login"
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/[0.15] rounded-xl font-medium text-[15px] text-white/70 hover:text-white transition-all min-h-[48px]"
                >
                  Giriş Yap
                </Link>
              </div>
            </div>

            {/* Right — Chat Preview */}
            <div className="flex-1 w-full max-w-md lg:max-w-lg">
              <div className="relative">
                {/* Glow behind */}
                <div className="absolute -inset-4 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-[32px] blur-2xl" />

                <div className="relative bg-[#0d0d17] border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden">
                  {/* Chat Header */}
                  <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-white/[0.06] bg-white/[0.02]">
                    <div className="w-9 h-9 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-xl flex items-center justify-center text-xs font-bold">YE</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">Yazılım Ekibi</p>
                      <p className="text-[11px] text-white/35">5 üye · 3 çevrimiçi</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="px-4 sm:px-5 py-4 space-y-3.5 min-h-[220px]">
                    <ChatBubble
                      avatar="bg-orange-500"
                      name="Ahmet"
                      text="Deploy ne zaman yapılıyor?"
                      time="14:32"
                    />
                    <ChatBubble
                      own
                      text="Testler geçti, şimdi başlıyorum 🚀"
                      time="14:33"
                    />
                    <ChatBubble
                      avatar="bg-violet-500"
                      name="KeroBOT"
                      text="Hocam deploy başarılı olsun, ben buradayım lazım olursa 😄"
                      time="14:33"
                      bot
                    />
                    <ChatBubble
                      avatar="bg-pink-500"
                      name="Elif"
                      text="Harika ekip! 🎉"
                      time="14:34"
                    />
                  </div>

                  {/* Input */}
                  <div className="px-4 sm:px-5 py-3 border-t border-white/[0.06] bg-white/[0.01]">
                    <div className="flex items-center gap-2.5">
                      <div className="flex-1 bg-white/[0.04] rounded-xl px-4 py-2.5">
                        <span className="text-sm text-white/20">Mesaj yaz...</span>
                      </div>
                      <div className="w-9 h-9 bg-indigo-500 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Send className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== Stats Bar ===== */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center py-5 sm:py-6 px-3 bg-white/[0.02] border border-white/[0.06] rounded-2xl">
                <p className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent mb-1">
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm text-white/35 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ===== Features Grid ===== */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-24">
          <div className="text-center mb-10 sm:mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/[0.04] border border-white/[0.08] rounded-full text-xs text-white/50 mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Özellikler
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold mb-3 sm:mb-4 tracking-tight">
              İhtiyacın olan <span className="text-indigo-400">her şey</span>
            </h2>
            <p className="text-sm sm:text-base text-white/40 max-w-md mx-auto">
              Hızlı mesajlaşmadan AI asistana, medya paylaşımından grup yönetimine.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="group relative bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.06] hover:border-white/[0.12] rounded-2xl p-5 sm:p-6 transition-all duration-300"
              >
                <div className={`w-11 h-11 sm:w-12 sm:h-12 bg-gradient-to-br ${f.color} rounded-xl flex items-center justify-center mb-4 shadow-lg ${f.glow} group-hover:scale-105 transition-transform duration-300`}>
                  <f.icon className="w-5 h-5 sm:w-[22px] sm:h-[22px] text-white" />
                </div>
                <h3 className="text-[15px] sm:text-base font-semibold mb-1.5">{f.title}</h3>
                <p className="text-sm text-white/40 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ===== How It Works ===== */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-24">
          <div className="text-center mb-10 sm:mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/[0.04] border border-white/[0.08] rounded-full text-xs text-white/50 mb-4">
              <ChevronRight className="w-3.5 h-3.5" />
              Nasıl Çalışır
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold mb-3 sm:mb-4 tracking-tight">
              3 adımda <span className="text-indigo-400">başla</span>
            </h2>
            <p className="text-sm sm:text-base text-white/40 max-w-md mx-auto">
              Karmaşık kurulum yok. Sadece kayıt ol ve sohbet et.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 sm:gap-6">
            {STEPS.map((step, i) => (
              <div key={step.num} className="relative">
                {/* Connector line — hidden on mobile, hidden on last item */}
                {i < STEPS.length - 1 && (
                  <div className="hidden sm:block absolute top-10 left-[calc(50%+40px)] right-[calc(-50%+40px)] h-px bg-gradient-to-r from-white/10 to-transparent" />
                )}
                <div className="text-center p-6 sm:p-8">
                  <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-white/[0.03] border border-white/[0.08] rounded-2xl mb-4 sm:mb-5">
                    <step.icon className="w-6 h-6 sm:w-7 sm:h-7 text-indigo-400" />
                  </div>
                  <div className="text-[11px] font-bold text-indigo-400/60 tracking-widest uppercase mb-2">{step.num}</div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">{step.title}</h3>
                  <p className="text-sm text-white/40 leading-relaxed max-w-[250px] mx-auto">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ===== Platform Section ===== */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-24">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-14 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/[0.04] border border-white/[0.08] rounded-full text-xs text-white/50 mb-4">
                <Globe className="w-3.5 h-3.5" />
                Platform
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold mb-4 sm:mb-5 tracking-tight leading-tight">
                Her cihazda <span className="text-indigo-400">kusursuz</span> deneyim
              </h2>
              <p className="text-sm sm:text-base text-white/40 mb-6 sm:mb-8 leading-relaxed">
                Mobil, tablet ve masaüstü için optimize edilmiş arayüz. Bildirimleri kaçırma, her yerden sohbete devam et.
              </p>

              <div className="space-y-3 sm:space-y-4">
                <PlatformItem
                  icon={<Smartphone className="w-5 h-5" />}
                  title="Mobil Uyumlu"
                  desc="PWA desteği ile ana ekrana ekle, uygulama gibi kullan."
                />
                <PlatformItem
                  icon={<Monitor className="w-5 h-5" />}
                  title="Masaüstü Deneyimi"
                  desc="Geniş ekranda tam özellikli sohbet paneli."
                />
                <PlatformItem
                  icon={<Lock className="w-5 h-5" />}
                  title="Gizlilik Öncelikli"
                  desc="Veriler yalnızca sana ait, üçüncü tarafla paylaşılmaz."
                />
              </div>
            </div>

            {/* Visual */}
            <div className="relative flex items-center justify-center">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.06] to-purple-500/[0.06] rounded-3xl blur-2xl" />
              <div className="relative w-full max-w-sm">
                {/* Phone mockup */}
                <div className="bg-[#0d0d17] border border-white/[0.08] rounded-[28px] p-2 shadow-2xl">
                  <div className="bg-[#0a0a14] rounded-[22px] overflow-hidden">
                    {/* Status bar */}
                    <div className="flex items-center justify-between px-5 pt-3 pb-2">
                      <span className="text-[10px] text-white/30 font-medium">14:33</span>
                      <div className="flex items-center gap-1">
                        <div className="w-3.5 h-2 rounded-sm border border-white/20 relative">
                          <div className="absolute inset-[1.5px] rounded-[1px] bg-emerald-400 w-[60%]" />
                        </div>
                      </div>
                    </div>

                    {/* Chat header mini */}
                    <div className="flex items-center gap-2.5 px-4 py-2.5 border-b border-white/[0.06]">
                      <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-lg flex items-center justify-center text-[10px] font-bold">YE</div>
                      <div>
                        <p className="text-xs font-semibold">Yazılım Ekibi</p>
                        <p className="text-[10px] text-white/30">3 çevrimiçi</p>
                      </div>
                    </div>

                    {/* Mini messages */}
                    <div className="px-3 py-3 space-y-2 min-h-[160px]">
                      <div className="flex gap-2">
                        <div className="w-6 h-6 bg-orange-500 rounded-md flex-shrink-0" />
                        <div className="bg-white/[0.05] rounded-xl rounded-tl-sm px-2.5 py-1.5 max-w-[75%]">
                          <p className="text-[11px] text-white/80">Deploy hazır mı?</p>
                        </div>
                      </div>
                      <div className="flex justify-end">
                        <div className="bg-indigo-500 rounded-xl rounded-tr-sm px-2.5 py-1.5 max-w-[75%]">
                          <p className="text-[11px]">Evet, başlıyorum 🚀</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <div className="w-6 h-6 bg-violet-500 rounded-md flex-shrink-0" />
                        <div className="bg-white/[0.05] rounded-xl rounded-tl-sm px-2.5 py-1.5 max-w-[75%]">
                          <p className="text-[11px] text-white/80">Başarılar! 🎉</p>
                        </div>
                      </div>
                    </div>

                    {/* Mini input */}
                    <div className="px-3 py-2.5 border-t border-white/[0.06]">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-white/[0.04] rounded-lg px-3 py-1.5">
                          <span className="text-[10px] text-white/15">Mesaj yaz...</span>
                        </div>
                        <div className="w-7 h-7 bg-indigo-500 rounded-lg flex items-center justify-center">
                          <Send className="w-3 h-3" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== CTA ===== */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-20">
          <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl">
            {/* BG */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700" />
            <div className="absolute inset-0 opacity-10" style={{
              backgroundImage: 'radial-gradient(circle at 30% 50%, rgba(255,255,255,0.15) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.1) 0%, transparent 40%)',
            }} />

            <div className="relative px-6 sm:px-12 py-10 sm:py-16 text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-full text-xs text-white/80 mb-5">
                <Star className="w-3.5 h-3.5" />
                Tamamen ücretsiz
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold mb-3 sm:mb-4 tracking-tight">
                Hemen katıl, sohbete başla
              </h2>
              <p className="text-white/70 mb-7 sm:mb-9 max-w-md mx-auto text-sm sm:text-base">
                Saniyeler içinde kayıt ol. Kart bilgisi gerekmez.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/register"
                  className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-indigo-600 rounded-xl font-semibold text-[15px] hover:bg-white/90 transition-colors min-h-[48px] shadow-lg"
                >
                  Ücretsiz Kayıt Ol
                  <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
                <Link
                  href="/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl font-medium text-[15px] transition-colors min-h-[48px]"
                >
                  Hesabın var mı? Giriş yap
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ===== Footer ===== */}
      <footer className="relative z-10 border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-bold tracking-tight">FLUX</span>
            </div>
            <div className="flex items-center gap-6 text-xs text-white/25">
              <Link href="/login" className="hover:text-white/50 transition-colors">Giriş Yap</Link>
              <Link href="/register" className="hover:text-white/50 transition-colors">Kayıt Ol</Link>
            </div>
            <p className="text-xs text-white/25">© 2026 FLUX — Tüm hakları saklıdır.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ===== Sub-components =====

function ChatBubble({ avatar, name, text, time, own, bot }: {
  avatar?: string; name?: string; text: string; time: string; own?: boolean; bot?: boolean;
}) {
  if (own) {
    return (
      <div className="flex justify-end items-end gap-1.5">
        <span className="text-[10px] text-white/20 mb-1">{time}</span>
        <div className="bg-indigo-500 rounded-2xl rounded-tr-md px-3.5 py-2 max-w-[75%]">
          <p className="text-[13px] leading-relaxed">{text}</p>
        </div>
      </div>
    );
  }
  return (
    <div className="flex gap-2.5 items-end">
      <div className={`w-7 h-7 ${avatar} rounded-lg flex-shrink-0 ${bot ? 'ring-1 ring-violet-400/30' : ''}`} />
      <div className={`${bot ? 'bg-violet-500/10 border border-violet-500/10' : 'bg-white/[0.05]'} rounded-2xl rounded-tl-md px-3.5 py-2 max-w-[75%]`}>
        <p className={`text-[10px] font-semibold mb-0.5 ${bot ? 'text-violet-400' : 'text-white/50'}`}>{name}</p>
        <p className="text-[13px] text-white/85 leading-relaxed">{text}</p>
      </div>
      <span className="text-[10px] text-white/20 mb-1">{time}</span>
    </div>
  );
}

function PlatformItem({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="flex gap-4 items-start p-3.5 sm:p-4 bg-white/[0.02] border border-white/[0.06] rounded-xl hover:border-white/[0.1] transition-colors">
      <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center flex-shrink-0 text-indigo-400">
        {icon}
      </div>
      <div>
        <h4 className="text-sm font-semibold mb-0.5">{title}</h4>
        <p className="text-sm text-white/40 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function Sparkles({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l1.912 5.813a2 2 0 001.275 1.275L21 12l-5.813 1.912a2 2 0 00-1.275 1.275L12 21l-1.912-5.813a2 2 0 00-1.275-1.275L3 12l5.813-1.912a2 2 0 001.275-1.275L12 3z" />
    </svg>
  );
}
