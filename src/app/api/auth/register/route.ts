import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => null);

        if (!body) {
            return NextResponse.json(
                { error: 'Geçersiz istek' },
                { status: 400 }
            );
        }

        const { username, display_name, password } = body;

        // Validation
        if (!username || !password) {
            return NextResponse.json(
                { error: 'Kullanıcı adı ve şifre gerekli' },
                { status: 400 }
            );
        }

        if (password.length < 6) {
            return NextResponse.json(
                { error: 'Şifre en az 6 karakter olmalı' },
                { status: 400 }
            );
        }

        if (username.length < 3) {
            return NextResponse.json(
                { error: 'Kullanıcı adı en az 3 karakter olmalı' },
                { status: 400 }
            );
        }

        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            return NextResponse.json(
                { error: 'Kullanıcı adı sadece harf, rakam ve alt çizgi içerebilir' },
                { status: 400 }
            );
        }

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

        if (!supabaseUrl || !serviceRoleKey) {
            console.error('Missing env vars:', {
                hasUrl: !!supabaseUrl,
                hasServiceKey: !!serviceRoleKey
            });
            return NextResponse.json(
                { error: 'Sunucu yapılandırma hatası' },
                { status: 500 }
            );
        }

        // Admin client with service role key — bypasses RLS & auto-confirms email
        const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        });

        const cleanUsername = username.toLowerCase().trim();
        const email = `${cleanUsername}@flux.app`;

        // Check if username already taken (in public.users)
        const { data: existingUser } = await supabaseAdmin
            .from('users')
            .select('id')
            .eq('username', cleanUsername)
            .single();

        if (existingUser) {
            return NextResponse.json(
                { error: 'Bu kullanıcı adı zaten kullanılıyor' },
                { status: 409 }
            );
        }

        // Create auth user with auto email confirmation
        const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
        });

        if (authError) {
            console.error('Auth user creation error:', authError);
            if (authError.message.includes('already been registered') ||
                authError.message.includes('already exists')) {
                return NextResponse.json(
                    { error: 'Bu kullanıcı adı zaten kullanılıyor' },
                    { status: 409 }
                );
            }
            return NextResponse.json(
                { error: `Hesap oluşturulamadı: ${authError.message}` },
                { status: 400 }
            );
        }

        if (!authData.user) {
            return NextResponse.json(
                { error: 'Hesap oluşturulamadı' },
                { status: 500 }
            );
        }

        // Create user profile (admin client bypasses RLS)
        const { error: profileError } = await supabaseAdmin.from('users').insert({
            id: authData.user.id,
            username: cleanUsername,
            display_name: display_name?.trim() || username,
            is_online: false,
        });

        if (profileError) {
            console.error('Profile creation error:', profileError);
            // Cleanup: delete the auth user since profile creation failed
            await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
            return NextResponse.json(
                { error: `Profil oluşturulamadı: ${profileError.message}` },
                { status: 500 }
            );
        }

        // Sign in server-side to get session tokens (eliminates client-side race condition)
        const supabaseSignIn = createClient(supabaseUrl, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        });

        const { data: signInData, error: signInError } = await supabaseSignIn.auth.signInWithPassword({
            email,
            password,
        });

        if (signInError || !signInData.session) {
            // User was created but sign-in failed — still a success, client will redirect to login
            console.warn('Post-register server sign-in failed:', signInError?.message);
            return NextResponse.json({ success: true, userId: authData.user.id });
        }

        return NextResponse.json({
            success: true,
            userId: authData.user.id,
            session: {
                access_token: signInData.session.access_token,
                refresh_token: signInData.session.refresh_token,
            },
        });
    } catch (err) {
        console.error('Register API error:', err);
        return NextResponse.json(
            { error: 'Sunucu hatası, lütfen tekrar deneyin' },
            { status: 500 }
        );
    }
}
