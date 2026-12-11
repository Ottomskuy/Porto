import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AstroCookies } from 'astro';

const rawUrl = (import.meta.env.PUBLIC_SUPABASE_URL ?? process.env.PUBLIC_SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
const rawKey = (import.meta.env.PUBLIC_SUPABASE_ANON_KEY ?? process.env.PUBLIC_SUPABASE_ANON_KEY ?? '').trim();

const supabaseUrl = rawUrl || null;
const supabaseAnonKey = rawKey || null;

export const supabase: SupabaseClient | null =
	supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export const ACCESS_COOKIE = 'sb-access-token';
export const REFRESH_COOKIE = 'sb-refresh-token';

export function createAuthedSupabase(accessToken: string): SupabaseClient | null {
	if (!supabaseUrl || !supabaseAnonKey) return null;
	return createClient(supabaseUrl, supabaseAnonKey, {
		auth: { persistSession: false, autoRefreshToken: false },
		global: {
			headers: {
				Authorization: `Bearer ${accessToken}`,
			},
		},
	});
}

export async function getAdminSession(cookies: AstroCookies) {
	if (!supabase) return null;
	try {
		const accessToken = cookies.get(ACCESS_COOKIE)?.value;
		const refreshToken = cookies.get(REFRESH_COOKIE)?.value;
		if (!accessToken) return null;

		const { data, error } = await supabase.auth.getUser(accessToken);
		if (!error && data.user) {
			return {
				user: data.user,
				accessToken,
				client: createAuthedSupabase(accessToken),
			};
		}

		if (refreshToken) {
			const { data: refreshed, error: refreshErr } = await supabase.auth.setSession({
				access_token: accessToken,
				refresh_token: refreshToken,
			});
			if (!refreshErr && refreshed.session && refreshed.user) {
				const nextAccess = refreshed.session.access_token;
				const nextRefresh = refreshed.session.refresh_token;
				const cookieOpts = {
					httpOnly: true,
					sameSite: 'lax' as const,
					path: '/',
					secure: import.meta.env.PROD,
					maxAge: 60 * 60 * 24 * 7,
				};
				cookies.set(ACCESS_COOKIE, nextAccess, cookieOpts);
				cookies.set(REFRESH_COOKIE, nextRefresh, cookieOpts);
				return {
					user: refreshed.user,
					accessToken: nextAccess,
					client: createAuthedSupabase(nextAccess),
				};
			}
		}
	} catch {
		return null;
	}

	return null;
}
