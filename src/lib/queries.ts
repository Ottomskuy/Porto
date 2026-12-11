import { supabase } from './supabase';

export interface EventRow {
	id: string;
	slug: string;
	title: string;
	role_description: string | null;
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

export async function getEvents(): Promise<EventRow[]> {
	if (!supabase) return [];
	try {
		const { data, error } = await supabase
			.from('events')
			.select('id, slug, title, role_description, sort_order')
			.order('sort_order', { ascending: true });

		if (error || !data) return [];
		return data as EventRow[];
	} catch {
		return [];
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
