import type { APIRoute } from 'astro';

export const prerender = false;

interface ContributionDay {
	date: string;
	count: number;
	level: 0 | 1 | 2 | 3 | 4;
}

interface GitHubActivityPayload {
	ok: boolean;
	configured?: boolean;
	username?: string;
	total?: number;
	days?: ContributionDay[];
}

const CACHE_TTL_MS = 15 * 60 * 1000;
const cache = new Map<string, { expiresAt: number; payload: GitHubActivityPayload }>();

const LEVEL_MAP: Record<string, 0 | 1 | 2 | 3 | 4> = {
	NONE: 0,
	FIRST_QUARTILE: 1,
	SECOND_QUARTILE: 2,
	THIRD_QUARTILE: 3,
	FOURTH_QUARTILE: 4,
};

function json(data: unknown, status = 200, cacheable = true) {
	return new Response(JSON.stringify(data), {
		status,
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
			'Cache-Control': cacheable
				? 'public, s-maxage=3600, stale-while-revalidate=86400'
				: 'no-store',
		},
	});
}

function clampLevel(n: unknown): 0 | 1 | 2 | 3 | 4 {
	const num = Number(n);
	if (!Number.isFinite(num) || num <= 0) return 0;
	if (num >= 4) return 4;
	return Math.round(num) as 1 | 2 | 3;
}

async function fetchContributionsWithToken(
	username: string,
	token: string
): Promise<{ total: number; days: ContributionDay[] } | null> {
	const query = `
		query ($login: String!) {
			user(login: $login) {
				contributionsCollection {
					contributionCalendar {
						totalContributions
						weeks {
							contributionDays {
								date
								contributionCount
								contributionLevel
							}
						}
					}
				}
			}
		}
	`;

	const res = await fetch('https://api.github.com/graphql', {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${token}`,
			'Content-Type': 'application/json',
			'User-Agent': 'porto-astro',
		},
		body: JSON.stringify({ query, variables: { login: username } }),
		signal: AbortSignal.timeout(5000),
	});

	if (!res.ok) return null;
	const data = await res.json();
	const calendar = data?.data?.user?.contributionsCollection?.contributionCalendar;
	if (!calendar || !Array.isArray(calendar.weeks)) return null;

	const days: ContributionDay[] = [];
	for (const week of calendar.weeks) {
		if (!Array.isArray(week?.contributionDays)) continue;
		for (const day of week.contributionDays) {
			if (!day?.date) continue;
			days.push({
				date: String(day.date),
				count: Number(day.contributionCount) || 0,
				level: LEVEL_MAP[String(day.contributionLevel)] ?? 0,
			});
		}
	}

	return {
		total: Number(calendar.totalContributions) || days.reduce((acc, d) => acc + d.count, 0),
		days: days.slice(-371),
	};
}

async function fetchContributionsZeroToken(
	username: string
): Promise<{ total: number; days: ContributionDay[] } | null> {
	const url = `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`;
	const res = await fetch(url, {
		headers: { 'User-Agent': 'porto-astro', Accept: 'application/json' },
		signal: AbortSignal.timeout(5000),
	});

	if (!res.ok) return null;
	const data = await res.json();
	if (!Array.isArray(data?.contributions)) return null;

	const days: ContributionDay[] = data.contributions
		.filter((item: unknown) => item && typeof item === 'object' && 'date' in item)
		.map((item: { date: string; count?: number; level?: number }) => ({
			date: String(item.date),
			count: Number(item.count) || 0,
			level: clampLevel(item.level),
		}))
		.slice(-371);

	const totalFromApi = Number(data?.total?.lastYear);
	const total = Number.isFinite(totalFromApi)
		? totalFromApi
		: days.reduce((acc, d) => acc + d.count, 0);

	return { total, days };
}

export const GET: APIRoute = async () => {
	const username = (
		import.meta.env.PUBLIC_GITHUB_USERNAME ??
		process.env.PUBLIC_GITHUB_USERNAME ??
		''
	).trim();
	const token = (import.meta.env.GITHUB_TOKEN ?? process.env.GITHUB_TOKEN ?? '').trim();

	if (!username) {
		return json({ ok: false, configured: false }, 200, false);
	}

	const cacheKey = username.toLowerCase();
	const cached = cache.get(cacheKey);
	if (cached && cached.expiresAt > Date.now()) {
		return json(cached.payload, 200, true);
	}

	let contribResult: { total: number; days: ContributionDay[] } | null = null;
	try {
		if (token) {
			contribResult = await fetchContributionsWithToken(username, token);
		}
		if (!contribResult) {
			contribResult = await fetchContributionsZeroToken(username);
		}
	} catch {
		contribResult = null;
	}

	if (!contribResult) {
		return json({ ok: false, configured: true, username }, 200, false);
	}

	const payload: GitHubActivityPayload = {
		ok: true,
		username,
		total: contribResult.total,
		days: contribResult.days,
	};

	cache.set(cacheKey, {
		expiresAt: Date.now() + CACHE_TTL_MS,
		payload,
	});

	return json(payload, 200, true);
};
