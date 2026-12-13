// NexusTools Help - search: every page's title, summary line, keywords and whole text, ranked so an exact name beats a passing mention,
// with a subsequence pass so a typo still finds the page ("compresor" -> Compressor).
// Portions adapted from ComfyUI-Pixaroma (js/help_browser/search.mjs), Copyright (c) 2026 pixaroma. Used under the MIT License; see
// THIRD_PARTY_NOTICES.md.
//
// Pure (no DOM, no ComfyUI): runs under node --test.

const norm = (s) => String(s ?? "").toLowerCase();

// One record per document: its entry plus the lower-cased texts the score reads. `body` (optional, from the page itself, loaded
// asynchronously): { text, summary } -- the page's plain text and its first paragraph.
export function searchRecord(doc, body) {
	const name = norm(doc.title);
	const keywords = (doc.keywords || []).map(norm);
	const kw = keywords.join(" ");
	return { doc, summary: body?.summary ?? "", name, tag: norm(body?.summary), kw, keywords, all: `${norm(body?.text)} ${name} ${kw}` };
}

// Is every letter of `needle` in `hay`, in order?
function subsequence(hay, needle) {
	let i = 0;
	for (let k = 0; k < hay.length && i < needle.length; k++) if (hay[k] === needle[i]) i++;
	return i === needle.length;
}

function score(rec, q) {
	if (rec.name.startsWith(q)) return 100;
	if (rec.name.includes(q)) return 85;
	if (rec.kw.split(/\s+/).some((w) => w && w.startsWith(q))) return 70;
	if (rec.kw.includes(q)) return 62;
	if (rec.tag.includes(q)) return 48;
	if (rec.all.includes(q)) return 30;
	// typo tolerance last, and only for a query long enough that a loose match is not noise: in the title or in ONE keyword (all the
	// keywords of a page side by side hold the letters of nearly any word)
	if (q.length >= 4 && subsequence(rec.name, q)) return 13;
	if (q.length >= 4 && rec.keywords.some((k) => subsequence(k, q))) return 12;
	return 0;
}

// The records matching `query` (the whole query, as typed), best first, then by title; at most `limit`.
export function searchRecords(records, query, limit) {
	const q = norm(query).trim();
	if (!q) return [];
	const hits = [];
	for (const rec of records) {
		const s = score(rec, q);
		if (s > 0) hits.push({ rec, score: s });
	}
	hits.sort((a, b) => b.score - a.score || a.rec.doc.title.localeCompare(b.rec.doc.title));
	return limit ? hits.slice(0, limit) : hits;
}

// `text` split around the first occurrence of `query`: [before, match, after] (match "" when there is none) -- for a <mark>, built as text.
export function highlightParts(text, query) {
	const q = norm(query).trim();
	const at = q ? norm(text).indexOf(q) : -1;
	return at < 0 ? [text, "", ""] : [text.slice(0, at), text.slice(at, at + q.length), text.slice(at + q.length)];
}

// A page's first paragraph after its title, as plain text: its summary line.
export function summaryOf(markdown) {
	const lines = markdown.split(/\r?\n/);
	const out = [];
	for (const line of lines.slice(lines.findIndex((l) => l.startsWith("# ")) + 1)) {
		const text = line.replace(/^>\s?/, "").trim();
		if (text) out.push(text);
		else if (out.length) break;
	}
	return plainText(out.join(" "));
}

// Markdown reduced to readable text: links to their text, markup characters dropped.
export function plainText(markdown) {
	return markdown.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*`]/g, "").replace(/[#|>]/g, " ").replace(/\s+/g, " ").trim();
}
