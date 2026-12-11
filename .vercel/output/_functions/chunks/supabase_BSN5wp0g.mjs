import { createClient } from "@supabase/supabase-js";
// src/lib/supabase.ts
var rawUrl = "https://bpvogsaisgsviwifjekw.supabase.co".trim().replace(/\/+$/, "");
var rawKey = "sb_publishable_r8DDW-m6Xc3hNvHydF1bWA_b6r7AwLp".trim();
var supabaseUrl = rawUrl || null;
var supabaseAnonKey = rawKey;
var supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;
var ACCESS_COOKIE = "sb-access-token";
var REFRESH_COOKIE = "sb-refresh-token";
function createAuthedSupabase(accessToken) {
	if (!supabaseUrl || false) return null;
	return createClient(supabaseUrl, supabaseAnonKey, {
		auth: {
			persistSession: false,
			autoRefreshToken: false
		},
		global: { headers: { Authorization: `Bearer ${accessToken}` } }
	});
}
async function getAdminSession(cookies) {
	if (!supabase) return null;
	try {
		const accessToken = cookies.get(ACCESS_COOKIE)?.value;
		const refreshToken = cookies.get(REFRESH_COOKIE)?.value;
		if (!accessToken) return null;
		const { data, error } = await supabase.auth.getUser(accessToken);
		if (!error && data.user) return {
			user: data.user,
			accessToken,
			client: createAuthedSupabase(accessToken)
		};
		if (refreshToken) {
			const { data: refreshed, error: refreshErr } = await supabase.auth.setSession({
				access_token: accessToken,
				refresh_token: refreshToken
			});
			if (!refreshErr && refreshed.session && refreshed.user) {
				const nextAccess = refreshed.session.access_token;
				const nextRefresh = refreshed.session.refresh_token;
				const cookieOpts = {
					httpOnly: true,
					sameSite: "lax",
					path: "/",
					secure: true,
					maxAge: 604800
				};
				cookies.set(ACCESS_COOKIE, nextAccess, cookieOpts);
				cookies.set(REFRESH_COOKIE, nextRefresh, cookieOpts);
				return {
					user: refreshed.user,
					accessToken: nextAccess,
					client: createAuthedSupabase(nextAccess)
				};
			}
		}
	} catch {
		return null;
	}
	return null;
}
export { supabase as i, REFRESH_COOKIE as n, getAdminSession as r, ACCESS_COOKIE as t };
