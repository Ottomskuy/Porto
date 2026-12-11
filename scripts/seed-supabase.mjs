import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';

function loadEnvFile(filePath) {
	if (!existsSync(filePath)) return;
	const raw = readFileSync(filePath, 'utf8');
	for (const line of raw.split(/\r?\n/)) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith('#')) continue;
		const eq = trimmed.indexOf('=');
		if (eq === -1) continue;
		const key = trimmed.slice(0, eq).trim();
		let val = trimmed.slice(eq + 1).trim();
		if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
			val = val.slice(1, -1);
		}
		if (!(key in process.env)) process.env[key] = val;
	}
}

const rootDir = process.cwd();
loadEnvFile(resolve(rootDir, '.env'));
loadEnvFile(resolve(rootDir, '.env.local'));

const cliKeyArg = process.argv.find((a) => a.startsWith('--key='))?.slice(6) || process.argv[2];
const supabaseUrl = process.env.PUBLIC_SUPABASE_URL;
const serviceRoleKey = cliKeyArg || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
	console.error('Error: PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (env or CLI arg) are required.');
	process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
	auth: { persistSession: false, autoRefreshToken: false },
});

const EVENTS = [
	{
		slug: 'recreation',
		title: 'RECREATION 2026',
		role_description: 'Peran: Master of Ceremony (MC).',
		sort_order: 1,
	},
	{
		slug: 'sor',
		title: 'School of Research 2026',
		role_description: 'Peran: Ketua Pelaksana.',
		sort_order: 2,
	},
	{
		slug: 'kompi',
		title: 'KOMPI CUP 2026',
		role_description: 'Peran: Staf Muda Divisi Acara himpunan dan MC di lapangan.',
		sort_order: 3,
	},
	{
		slug: 'fg',
		title: 'FG KOMPI 2026',
		role_description: 'Peran: Master of Ceremony (MC).',
		sort_order: 4,
	},
	{
		slug: 'seminar',
		title: 'Seminar Karir 2026',
		role_description: 'Peran: Master of Ceremony (MC).',
		sort_order: 5,
	},
];

const MEDIA_ITEMS = [
	// RECREATION 2026 (8)
	{ event: 'recreation', file: 'RECREATION 2026/IMG_2561.webp', caption: 'RECREATION 2026, Master of Ceremony', width: 800, height: 533, highlight: true },
	{ event: 'recreation', file: 'RECREATION 2026/IMG_2588.webp', caption: 'RECREATION 2026, sesi acara', width: 800, height: 533 },
	{ event: 'recreation', file: 'RECREATION 2026/IMG_2589.webp', caption: 'RECREATION 2026, momen panggung', width: 800, height: 533 },
	{ event: 'recreation', file: 'RECREATION 2026/IMG_2591.webp', caption: 'RECREATION 2026, koordinasi acara', width: 800, height: 533 },
	{ event: 'recreation', file: 'RECREATION 2026/IMG_2593.webp', caption: 'RECREATION 2026, jalannya sesi', width: 800, height: 533 },
	{ event: 'recreation', file: 'RECREATION 2026/IMG_2644.webp', caption: 'RECREATION 2026, penutupan', width: 800, height: 533 },
	{ event: 'recreation', file: 'RECREATION 2026/IMG_2652.webp', caption: 'RECREATION 2026, foto bersama', width: 800, height: 533 },
	{ event: 'recreation', file: 'RECREATION 2026/IMG_2653.webp', caption: 'RECREATION 2026, dokumentasi akhir', width: 800, height: 533 },

	// School of Research 2026 (11)
	{ event: 'sor', file: 'School of Research 2026/DSC03147.webp', caption: 'School of Research 2026, Ketua Pelaksana', width: 533, height: 800, highlight: true },
	{ event: 'sor', file: 'School of Research 2026/DSC03272.webp', caption: 'School of Research 2026, sesi kegiatan', width: 800, height: 533 },
	{ event: 'sor', file: 'School of Research 2026/DSC03514.webp', caption: 'School of Research 2026, diskusi', width: 800, height: 533, highlight: true },
	{ event: 'sor', file: 'School of Research 2026/DSC03533.webp', caption: 'School of Research 2026, suasana kelas', width: 533, height: 800 },
	{ event: 'sor', file: 'School of Research 2026/DSC03651.webp', caption: 'School of Research 2026, dokumentasi', width: 533, height: 800 },
	{ event: 'sor', file: 'School of Research 2026/DSC03653.webp', caption: 'School of Research 2026, peserta', width: 800, height: 533 },
	{ event: 'sor', file: 'School of Research 2026/DSC03761.webp', caption: 'School of Research 2026, pemaparan', width: 800, height: 533 },
	{ event: 'sor', file: 'School of Research 2026/IMG_3042.webp', caption: 'School of Research 2026, panitia', width: 533, height: 800 },
	{ event: 'sor', file: 'School of Research 2026/IMG_3076.webp', caption: 'School of Research 2026, koordinasi', width: 800, height: 533 },
	{ event: 'sor', file: 'School of Research 2026/IMG_3077.webp', caption: 'School of Research 2026, tim acara', width: 533, height: 800 },
	{ event: 'sor', file: 'School of Research 2026/IMG_3186.webp', caption: 'School of Research 2026, penutup', width: 800, height: 533 },

	// KOMPI CUP 2026 (7)
	{ event: 'kompi', file: 'kompi/KOMPI CUP/DSC_0002.webp', caption: 'KOMPI CUP 2026, MC di lapangan', width: 533, height: 800, highlight: true },
	{ event: 'kompi', file: 'kompi/KOMPI CUP/IMG_1990.webp', caption: 'KOMPI CUP 2026, suasana pertandingan', width: 533, height: 800 },
	{ event: 'kompi', file: 'kompi/KOMPI CUP/IMG_1991.webp', caption: 'KOMPI CUP 2026, jalannya laga', width: 533, height: 800 },
	{ event: 'kompi', file: 'kompi/KOMPI CUP/IMG_2176.webp', caption: 'KOMPI CUP 2026, divisi acara', width: 800, height: 533 },
	{ event: 'kompi', file: 'kompi/KOMPI CUP/WhatsApp Image 2026-09-14 at 09.39.26.webp', caption: 'KOMPI CUP 2026, arsip kegiatan', width: 800, height: 600 },
	{ event: 'kompi', file: 'kompi/KOMPI CUP/ak.webp', caption: 'KOMPI CUP 2026, dokumentasi panitia', width: 533, height: 800 },
	{ event: 'kompi', file: 'kompi/KOMPI CUP/Gemini_Generated_Image_jayemijayemijaye.webp', caption: 'KOMPI CUP 2026, grafis pendukung', width: 800, height: 600 },

	// FG KOMPI 2026 (5)
	{ event: 'fg', file: 'FG KOMPI 26/DSC_0166.webp', caption: 'FG KOMPI 2026, Master of Ceremony', width: 800, height: 533, highlight: true },
	{ event: 'fg', file: 'FG KOMPI 26/DSC_0203.webp', caption: 'FG KOMPI 2026, rangkaian acara', width: 533, height: 800 },
	{ event: 'fg', file: 'FG KOMPI 26/DSC_0231.webp', caption: 'FG KOMPI 2026, sesi panggung', width: 800, height: 533 },
	{ event: 'fg', file: 'FG KOMPI 26/DSC_0643.webp', caption: 'FG KOMPI 2026, kebersamaan', width: 800, height: 533 },
	{ event: 'fg', file: 'FG KOMPI 26/DSC_0784.webp', caption: 'FG KOMPI 2026, penutupan', width: 800, height: 533 },

	// Seminar Karir 2026 (2 images + 1 video)
	{ event: 'seminar', file: 'Seminar Karir/Seminar karier_001.webp', caption: 'Seminar Karir 2026, Master of Ceremony', width: 800, height: 615, highlight: true },
	{ event: 'seminar', file: 'Seminar Karir/13.webp', caption: 'Seminar Karir 2026, materi pembuka', width: 800, height: 533 },
	{ event: 'seminar', file: 'Seminar Karir/Pembukaan.mp4', caption: 'Rekaman pembukaan Seminar Karir 2026.', media_type: 'video', poster: 'Seminar Karir/Seminar karier_001.webp' },
];

async function run() {
	console.log('1. Upserting 5 events...');
	const { data: upsertedEvents, error: evErr } = await supabase
		.from('events')
		.upsert(EVENTS, { onConflict: 'slug' })
		.select('id, slug');

	if (evErr || !upsertedEvents) {
		throw new Error(`Failed to upsert events: ${evErr?.message}`);
	}

	const eventIdBySlug = new Map(upsertedEvents.map((e) => [e.slug, e.id]));
	const publicFotoDir = resolve(rootDir, 'public', 'foto');

	console.log('2. Uploading 34 media files to bucket "dokumentasi" and inserting rows...');
	const mediaRows = [];

	for (let i = 0; i < MEDIA_ITEMS.length; i++) {
		const item = MEDIA_ITEMS[i];
		const localPath = join(publicFotoDir, ...item.file.split('/'));
		if (!existsSync(localPath)) {
			throw new Error(`Missing local asset: ${localPath}`);
		}

		const isVideo = item.media_type === 'video';
		const contentType = isVideo ? 'video/mp4' : 'image/webp';
		const buffer = readFileSync(localPath);

		const { error: uploadErr } = await supabase.storage
			.from('dokumentasi')
			.upload(item.file, buffer, { contentType, upsert: true });

		if (uploadErr) {
			throw new Error(`Upload failed for ${item.file}: ${uploadErr.message}`);
		}

		const { data: pubData } = supabase.storage.from('dokumentasi').getPublicUrl(item.file);
		let posterUrl = null;
		if (item.poster) {
			posterUrl = supabase.storage.from('dokumentasi').getPublicUrl(item.poster).data.publicUrl;
		}

		mediaRows.push({
			event_id: eventIdBySlug.get(item.event),
			media_type: isVideo ? 'video' : 'image',
			url: pubData.publicUrl,
			poster_url: posterUrl,
			caption: item.caption,
			width: item.width || null,
			height: item.height || null,
			is_highlight: Boolean(item.highlight),
			sort_order: i + 1,
		});
	}

	const { error: mediaErr } = await supabase.from('media').insert(mediaRows);
	if (mediaErr) {
		throw new Error(`Failed to insert media rows: ${mediaErr.message}`);
	}

	console.log(`Done! Upserted ${upsertedEvents.length} events and inserted ${mediaRows.length} media items.`);
}

run().catch((err) => {
	console.error(err);
	process.exit(1);
});
