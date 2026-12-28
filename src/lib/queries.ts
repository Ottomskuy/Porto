import { supabase } from './supabase';

export interface EventRow {
	id: string;
	slug: string;
	title: string;
	role_description: string | null;
	summary?: string | null;
	year?: number | null;
	category?: 'kampus' | 'sma' | string | null;
	sort_order: number;
}

export interface MediaRow {
	id: string;
	event_id: string;
	media_type: 'image' | 'video';
	url: string;
	poster_url: string | null;
	caption: string | null;
	width: number | null;
	height: number | null;
	is_highlight: boolean;
	sort_order: number;
	events: {
		slug: string;
		title: string;
	} | null;
}

export interface AboutItem {
	label: string;
	value: string;
}

export interface SiteSettings {
	hero_title: string;
	hero_subtitle: string;
	hero_image_url: string;
	hero_image_alt: string;
	about_items: AboutItem[];
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
	hero_title: 'Dokumentasi kegiatan dan perjalanan.',
	hero_subtitle: 'Catatan peran MC, kepanitiaan Teknik Komputer Undip, musik, dan organisasi sejak 2022.',
	hero_image_url: '/foto/RECREATION%202026/IMG_2561.webp',
	hero_image_alt: 'Erlangga Tirtamadani bertugas sebagai Master of Ceremony di RECREATION 2026',
	about_items: [
		{ label: '2025 sampai sekarang', value: 'Universitas Diponegoro, Teknik Komputer' },
		{
			label: '2022 sampai 2024',
			value: 'SMAN 1 Pati. Eligible 45, yaitu peringkat 45 besar paralel untuk jalur SNBP (rata-rata\u00a092,8/100)',
		},
		{ label: '2014 sampai 2019', value: 'Kursus Musik Staccato Pati (drum dan gitar)' },
		{ label: '2024', value: 'Juara 3 Geology Student Competition ITB, Essay dan Infografik' },
	],
};

export const DEFAULT_SMA_EVENTS = [
	{
		slug: 'musik-castra-jayecwara',
		title: 'Musik Castra Jayecwara',
		role_description: 'Musik',
		summary:
			'Ketua Ekstrakurikuler Musik (2023 sampai 2024) dan personel inti band sebagai drummer serta gitaris di Srawung Fest, Smansaday, Bulan Bahasa, dan Wisuda.',
		year: 2024,
		year_label: '2022 sampai 2024',
		category: 'sma' as const,
	},
	{
		slug: 'rohis-mpk-lomba-itb',
		title: 'Rohis Al-Izzah, MPK, dan Lomba ITB',
		role_description: 'Organisasi',
		summary:
			'Ketua Departemen Kesenian Rebana Rohis Al-Izzah, Anggota Bidang Aspirasi MPK SMAN 1 Pati, dan Juara 3 Geology Student Competition ITB 2024.',
		year: 2025,
		year_label: '2022 sampai 2025',
		category: 'sma' as const,
	},
];

export async function getSiteSettings(): Promise<SiteSettings> {
	if (!supabase) return DEFAULT_SITE_SETTINGS;
	try {
		const { data, error } = await supabase
			.from('site_settings')
			.select('hero_title, hero_subtitle, hero_image_url, hero_image_alt, about_items')
			.eq('id', 1)
			.maybeSingle();

		if (error || !data) return DEFAULT_SITE_SETTINGS;

		const parsedAbout = Array.isArray(data.about_items)
			? (data.about_items as unknown[])
					.filter(
						(item): item is AboutItem =>
							Boolean(item) &&
							typeof item === 'object' &&
							typeof (item as AboutItem).label === 'string' &&
							typeof (item as AboutItem).value === 'string' &&
							((item as AboutItem).label.trim().length > 0 || (item as AboutItem).value.trim().length > 0)
					)
					.map((item) => ({ label: item.label.trim(), value: item.value.trim() }))
			: [];

		return {
			hero_title: typeof data.hero_title === 'string' && data.hero_title.trim() ? data.hero_title.trim() : DEFAULT_SITE_SETTINGS.hero_title,
			hero_subtitle:
				typeof data.hero_subtitle === 'string' && data.hero_subtitle.trim()
					? data.hero_subtitle.trim()
					: DEFAULT_SITE_SETTINGS.hero_subtitle,
			hero_image_url:
				typeof data.hero_image_url === 'string' && data.hero_image_url.trim()
					? data.hero_image_url.trim()
					: DEFAULT_SITE_SETTINGS.hero_image_url,
			hero_image_alt:
				typeof data.hero_image_alt === 'string' && data.hero_image_alt.trim()
					? data.hero_image_alt.trim()
					: DEFAULT_SITE_SETTINGS.hero_image_alt,
			about_items: parsedAbout.length > 0 ? parsedAbout : DEFAULT_SITE_SETTINGS.about_items,
		};
	} catch {
		return DEFAULT_SITE_SETTINGS;
	}
}

export async function getEvents(category?: 'kampus' | 'sma'): Promise<EventRow[]> {
	if (!supabase) return [];
	try {
		let query = supabase
			.from('events')
			.select('id, slug, title, role_description, summary, year, category, sort_order')
			.order('sort_order', { ascending: true });

		if (category) {
			query = query.eq('category', category);
		}

		const { data, error } = await query;
		if (error || !data) return [];
		return data as EventRow[];
	} catch {
		return [];
	}
}

export async function getEventIdsWithMedia(): Promise<Set<string>> {
	if (!supabase) return new Set();
	try {
		const { data, error } = await supabase.from('media').select('event_id');
		if (error || !data) return new Set();
		const ids = new Set<string>();
		for (const row of data) {
			if (row?.event_id) ids.add(String(row.event_id));
		}
		return ids;
	} catch {
		return new Set();
	}
}

export async function getMedia(): Promise<MediaRow[]> {
	if (!supabase) return [];
	try {
		const { data, error } = await supabase
			.from('media')
			.select('id, event_id, media_type, url, poster_url, caption, width, height, is_highlight, sort_order, events(slug, title)')
			.order('sort_order', { ascending: true });

		if (error || !data) return [];
		return data as unknown as MediaRow[];
	} catch {
		return [];
	}
}

export async function getHighlightMedia(): Promise<MediaRow[]> {
	if (!supabase) return [];
	try {
		const { data, error } = await supabase
			.from('media')
			.select('id, event_id, media_type, url, poster_url, caption, width, height, is_highlight, sort_order, events(slug, title)')
			.eq('is_highlight', true)
			.eq('media_type', 'image')
			.order('sort_order', { ascending: true });

		if (error || !data) return [];
		return data as unknown as MediaRow[];
	} catch {
		return [];
	}
}
