// NexusTools Help (Phase 6A, window Batch 3B): the ONE Help viewer of the pack, in the floating window of
// nexustools_help_window.js (its frame adapted from ComfyUI-Pixaroma's Help browser, MIT).
// Portions adapted from ComfyUI-Pixaroma (js/help_browser/index.js, actions.mjs), Copyright (c) 2026 pixaroma. Used under the MIT License;
// see THIRD_PARTY_NOTICES.md.
//
//     +------------------------------------------------------+
//     | ? NexusTools Help                                 [x] |
//     | [<] [>] [ Search ...                        ] [Home] |
//     +--------------+---------------------------------------+
//     | Home         |  GROUP / PAGE                         |
//     | > Start     1|  Title                                |
//     | v Audio     7|  the page                             |
//     |   Load Audio |                                       |
//     | > Video ...  |                                       |
//     +--------------+---------------------------------------+
//     | NexusTools                                           |
//     +------------------------------------------------------+
//
// Entry points (none of them touches the graph, the workflow's modified state or the queue):
//   - the Help button in a NexusTools node's title bar (nexustools_node_header.js): the window opens (or moves) beside that node;
//   - the "NexusTools Help" command, bound to Alt+Shift+H (extension `commands` + `keybindings`, so
//     ComfyUI owns the binding and the user can rebind it): the window opens where it was last left;
//   - openNexusToolsHelp({ document, section }) for other NexusTools scripts, e.g. the Diarization
//     Models Loader's "Installation instructions".
// The window is modeless: the graph stays usable around it, and it closes by its ✕, Escape inside it, or the command.
//
// What is shown comes from nexustools_help_registry.js (the document index) and web/docs/<id>/<locale>.md
// (the Markdown). Rendering is ComfyUI's own renderer (app.extensionManager.renderMarkdownToHtml:
// marked + DOMPurify); this file adds only what NexusTools needs on top: closed document / locale
// sets (so no path can leave web/docs), a link policy, and in-Help navigation.
//
// Links between Help pages are written in the Markdown as `#doc/<id>` (optionally `#doc/<id>#<heading-slug>`),
// and `#<heading-slug>` scrolls inside the current page. Those are plain fragment links, so they survive
// the sanitizer; this file turns them into navigation. A heading's slug is its text, lower-cased, with runs
// of anything but a-z / 0-9 replaced by "-".

import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import {
	DEFAULT_LOCALE,
	HELP_DOCUMENTS,
	HELP_GROUPS,
	HOME_DOCUMENT,
	LOCALE_NAMES,
	SUPPORTED_LOCALES,
	findDocument,
	helpImagePath,
} from "./nexustools_help_registry.js";
import { centreOfView, createNodeAt, flash, nodesOnCanvas, renderHome, spotBesideHelp, toast } from "./nexustools_help_home.js";
import { highlightParts, plainText, searchRecord, searchRecords, summaryOf } from "./nexustools_help_search.js";
import { docTitle, fill, groupTitle, helpUi } from "./nexustools_help_strings.js";
import { createHelpWindow, el } from "./nexustools_help_window.js";
import { SETTING_IDS, getNexusToolsSetting } from "./nexustools_settings.js";

const COMMAND_ID = "NexusTools.Help.Toggle";
// Not in ComfyUI's default keybindings, and distinct from Pixaroma's Alt+H. The user can rebind it in ComfyUI's
// Keybinding settings; typed inside the open Help (where ComfyUI never sees it) it also closes it (see onKey).
const SHORTCUT = { key: "h", alt: true, shift: true };
// A document id is a chain of [A-Za-z0-9_-] segments separated by "/": no ".", no empty segment, no
// backslash, no scheme, no percent-encoding. (It must ALSO be in the registry before anything is fetched.)
const DOCUMENT_ID = /^[A-Za-z0-9][A-Za-z0-9_-]*(?:\/[A-Za-z0-9][A-Za-z0-9_-]*)*$/;
const SECTION_ID = /^[a-z0-9][a-z0-9-]*$/;
// History entry of Home (the others are document ids), and the unregistered setting that keeps the page Help reopens on.
const HOME = "home";
const LAST_PAGE_SETTING = "NexusTools.Help.Last";
const PINS_SETTING = "NexusTools.Help.Pins"; // the ★ node pages, in the order they were pinned
const FONT_SETTING = "NexusTools.Help.FontScale"; // the text size of Help, in %
const FONT_SCALES = [90, 100, 110, 120, 130, 140, 150];
// A heading's stable id, written after it in a translation so its links and its place survive the language change:
// "## Connexions {#connections}" is the "connections" section, whatever its text.
const STABLE_ANCHOR = /\s*\{#([a-z0-9][a-z0-9-]*)\}\s*$/;
const INFO_ROUTE = "/nexustools/help/info"; // nodes/help_api.py: the pack version and the localized pages present
const FILE_ROUTE = "/nexustools/help/file"; // nodes/help_api.py: README.md / THIRD_PARTY_NOTICES.md of the pack's root

// The user setting that shapes Help (Settings > NexusTools > General), read through the common settings
// module: the language Help opens in. The Help window's own language menu writes it.
const preferences = {
	locale: () => getNexusToolsSetting(SETTING_IDS.helpLanguage),
};

const state = {
	view: null, // { win, back, forward, search, list, home, crumb, note, content, main, font } while Help is open
	locale: DEFAULT_LOCALE, // the language shown (the Default Help Language when Help opens, then its language menu)
	info: null, // Promise<{ version, translations }> from INFO_ROUTE, asked once per opening
	version: "", // the installed pack's, once the server has said it
	texts: new Map(), // "<locale>/<id>" -> Promise<{ text, locale }>   (dropped when Help closes)
	bodies: new Map(), // id -> { text, summary }                        (full-text search index)
	bodiesPromise: null,
	navToken: 0, // a newer navigation makes an older, still-loading one stale
	searchToken: 0,
	history: [], // HOME or document ids, kept while the page lives (see navigate)
	at: -1,
	pins: null, // Set of pinned document ids, read once
	filter: null, // the Browse everything category chip (a group id), or null: All
	overview: null, // Home's texts, from the overview page (see overviewParts)
	previousFocus: null,
};

// --- documents ---------------------------------------------------------------------------------
const pickLocale = (locale) => (SUPPORTED_LOCALES.includes(locale) ? locale : DEFAULT_LOCALE);
// The window's own texts and the names it shows, in the language shown (nexustools_help_strings.js).
const ui = () => helpUi(state.locale);
const titleOf = (doc) => docTitle(doc, state.locale);
const groupName = (group) => groupTitle(group, state.locale);

// The pack version and the translated pages, from the server; nothing usable: no version, every page in English.
function helpInfo() {
	state.info ??= api
		.fetchApi(INFO_ROUTE, { cache: "no-store" })
		.then((r) => (r.ok ? r.json() : null))
		.catch(() => null)
		.then((info) => ({
			version: typeof info?.version === "string" ? info.version : "",
			translations: info?.translations && typeof info.translations === "object" ? info.translations : {},
		}));
	return state.info;
}

async function fetchText(id, locale) {
	const file = findDocument(id).file;
	const response = file ? await api.fetchApi(`${FILE_ROUTE}/${file}`, { cache: "no-store" }) : await fetch(new URL(`docs/${id}/${locale}.md`, import.meta.url), { cache: "no-store" });
	if (!response.ok) throw new Error(`HTTP ${response.status}`);
	return response.text();
}

// The page in the requested locale (default: the one shown) when it is translated, else en_US -- `locale` says which was loaded. `id` has
// already been validated and looked up in the registry.
function loadDocument(id, requested) {
	const wanted = pickLocale(requested ?? state.locale);
	const key = `${wanted}/${id}`;
	let pending = state.texts.get(key);
	if (!pending) {
		pending = (async () => {
			const { translations } = await helpInfo();
			if (wanted !== DEFAULT_LOCALE && !findDocument(id).file && Array.isArray(translations[id]) && translations[id].includes(wanted)) {
				try {
					return { text: await fetchText(id, wanted), locale: wanted };
				} catch {
					// the English page, marked as not translated
				}
			}
			return { text: await fetchText(id, DEFAULT_LOCALE), locale: DEFAULT_LOCALE };
		})();
		state.texts.set(key, pending);
		pending.catch(() => state.texts.delete(key)); // a failure is never cached
	}
	return pending;
}

function slugify(text) {
	return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

// The content policy on top of ComfyUI's sanitizer. The pages are trusted project files; this keeps a
// stray raw-HTML tag or a bad link from ever doing more than showing text. An image is kept only as written
// in the page's Markdown, from web/asset/help/ (helpImagePath), rebuilt with its src and alt alone.
const DROP_TAGS = "script, style, iframe, object, embed, form, input, textarea, select, button, link, meta, base, picture, video, audio, source, svg, math";

// The images a page's Markdown asks for: ![alt](path) or ![alt](<path with spaces>), as decoded paths.
function markdownImages(markdown) {
	return new Set([...markdown.matchAll(/!\[[^\]]*\]\(\s*(?:<([^>\n]+)>|([^)\s]+))/g)].map((m) => helpImagePath(m[1] ?? m[2])).filter(Boolean));
}

function applyImagePolicy(root, images) {
	for (const img of root.querySelectorAll("img")) {
		const path = helpImagePath(img.getAttribute("src"));
		if (!path || !images.has(path)) {
			img.remove();
			continue;
		}
		const safe = el("img", "nxh-img");
		safe.alt = img.getAttribute("alt") || "";
		safe.loading = "lazy";
		safe.decoding = "async";
		safe.addEventListener("error", () => safe.replaceWith(el("span", "nxh-noimg", fill(ui().imageMissing, { name: safe.alt || path.split("/").at(-1) }))), { once: true });
		safe.src = new URL(path.split("/").map(encodeURIComponent).join("/"), import.meta.url).href;
		img.replaceWith(safe);
	}
}

function inertLink(a, why) {
	a.removeAttribute("href");
	a.removeAttribute("target");
	a.removeAttribute("rel");
	a.classList.add("nxh-inert");
	if (why) a.title = why;
}

// A link that stays inside Help: ComfyUI's renderer marks every link target=_blank, which is wrong here.
function internalLink(a) {
	a.removeAttribute("target");
	a.removeAttribute("rel");
}

function applyContentPolicy(root, images) {
	root.querySelectorAll(DROP_TAGS).forEach((node) => node.remove());
	applyImagePolicy(root, images);
	root.querySelectorAll("*").forEach((node) => {
		for (const attribute of [...node.attributes]) {
			if (/^on/i.test(attribute.name) || attribute.name === "style") node.removeAttribute(attribute.name);
		}
	});
	const slugs = indexHeadings(root);
	for (const a of root.querySelectorAll("a")) {
		const raw = a.getAttribute("href") || "";
		// README's links to the pack's files: a Help page (THIRD_PARTY_NOTICES.md, web/docs/<id>/<locale>.md) opens in Help
		const local = HELP_DOCUMENTS.find((d) => d.file === raw)?.id ?? /^web\/docs\/(.+)\/[a-z]{2}_[A-Z]{2}\.md$/.exec(raw)?.[1];
		const page = local ? [raw, local, ""] : /^#doc\/([^#]+)(?:#(.+))?$/.exec(raw);
		if (page) {
			const [, id, section] = page;
			if (DOCUMENT_ID.test(id) && findDocument(id) && (!section || SECTION_ID.test(section))) {
				internalLink(a);
				a.dataset.helpDoc = id;
				a.dataset.helpSection = section || "";
			} else {
				inertLink(a, ui().unknownPage);
			}
		} else if (raw.startsWith("#") && SECTION_ID.test(raw.slice(1))) {
			if (slugs.has(raw.slice(1))) {
				internalLink(a);
				a.dataset.helpAnchor = raw.slice(1);
			} else {
				inertLink(a, ui().unknownSection);
			}
		} else {
			let url = null;
			try {
				url = new URL(raw); // absolute only: a relative href has no meaning inside Help
			} catch (e) {
				// not a URL
			}
			if (url && (url.protocol === "https:" || url.protocol === "http:")) {
				a.href = url.href;
				a.target = "_blank";
				a.rel = "noopener noreferrer";
			} else {
				inertLink(a, "");
			}
		}
	}
}

function indexHeadings(container) {
	const used = new Set();
	for (const heading of container.querySelectorAll("h1, h2, h3, h4")) {
		const stable = STABLE_ANCHOR.exec(heading.textContent);
		if (stable) {
			const text = [...heading.childNodes].reverse().find((n) => n.nodeType === Node.TEXT_NODE);
			if (text) text.textContent = text.textContent.replace(STABLE_ANCHOR, "");
		}
		const base = stable ? stable[1] : slugify(heading.textContent);
		if (!base) continue;
		let slug = base;
		for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
		used.add(slug);
		heading.dataset.slug = slug;
	}
	return used;
}

function renderInto(container, markdown) {
	const manager = app.extensionManager;
	if (!manager || typeof manager.renderMarkdownToHtml !== "function") {
		// ComfyUI's renderer is not there (a frontend without it): readable plain text, never a second parser.
		const pre = document.createElement("pre");
		pre.textContent = markdown;
		container.replaceChildren(pre);
		return;
	}
	const parsed = new DOMParser().parseFromString(manager.renderMarkdownToHtml(markdown), "text/html");
	applyContentPolicy(parsed.body, markdownImages(markdown)); // also indexes the headings (data-slug)
	// a table wider than the page scrolls in its own box, never the whole page
	for (const table of parsed.body.querySelectorAll("table")) {
		const box = el("div", "nxh-table");
		table.replaceWith(box);
		box.appendChild(table);
	}
	container.replaceChildren(...parsed.body.childNodes);
}

function scrollToSection(slug) {
	const view = state.view;
	if (!view || typeof slug !== "string" || !SECTION_ID.test(slug)) return false;
	const heading = [...view.content.querySelectorAll("[data-slug]")].find((h) => h.dataset.slug === slug);
	if (!heading) return false;
	// scrolled by hand: scrollIntoView could move other scrollers of the page
	view.main.scrollTop += heading.getBoundingClientRect().top - view.main.getBoundingClientRect().top - 8;
	return true;
}

// --- the viewer --------------------------------------------------------------------------------
function showMessage(text, isError) {
	const view = state.view;
	if (!view) return;
	view.content.replaceChildren(el("p", isError ? "nxh-message nxh-error" : "nxh-message", text));
	view.main.scrollTop = 0;
}

// The current page's entries marked (the sidebar and the Home cards, Home).
function markCurrent() {
	const view = state.view;
	if (!view) return;
	const current = state.history[state.at];
	const id = current && current !== HOME ? current : null;
	for (const button of view.win.el.querySelectorAll("[data-doc]")) {
		if (button.dataset.doc === id) button.setAttribute("aria-current", "page");
		else button.removeAttribute("aria-current");
	}
	if (current === HOME) view.home.setAttribute("aria-current", "page");
	else view.home.removeAttribute("aria-current");
}

const groupOf = (doc) => HELP_GROUPS.find((g) => g.id === doc.group);
// a page's group, after its parent group when it has one: [Audio, FX]
const groupPath = (doc) => {
	const g = groupOf(doc);
	return g.parent ? [HELP_GROUPS.find((p) => p.id === g.parent), g] : [g];
};

// GROUP / TITLE (PARENT / GROUP / TITLE) above the page, as text only (none on Home).
function setCrumb(doc) {
	state.view.note.hidden = true; // until a page says it is shown in English for another language
	const crumb = state.view.crumb;
	crumb.replaceChildren();
	if (doc) crumb.append(document.createTextNode(groupPath(doc).map((g) => `${g.icon}  ${groupName(g)}  /  `).join("")), el("b", "", titleOf(doc)));
}

// The page's own title and, right under it, its first paragraph as the page's summary line.
function markTitle(content) {
	const h1 = content.firstElementChild;
	if (h1?.tagName === "H1" && h1.nextElementSibling?.tagName === "P") h1.nextElementSibling.classList.add("nxh-arttag");
}

// --- the page's actions (Pixaroma's: under the title and its summary) -------------------------------------------------------------------
// The version line a pasted page or the footer copies: what a question about NexusTools needs.
function versionLine() {
	const bits = [`NexusTools ${state.version || "(version unknown)"}`];
	if (window.__COMFYUI_FRONTEND_VERSION__) bits.push(`frontend ${window.__COMFYUI_FRONTEND_VERSION__}`);
	bits.push(app.extensionManager?.setting?.get?.("Comfy.VueNodes.Enabled") ? "Nodes 2.0" : "Classic nodes");
	if (navigator.platform) bits.push(navigator.platform);
	return bits.join(" / ");
}

// The Clipboard API, else (plain http on a LAN, where it is not available) the old textarea copy.
async function copyText(text) {
	try {
		if (navigator.clipboard?.writeText) {
			await navigator.clipboard.writeText(text);
			return true;
		}
	} catch {
		// the old way below
	}
	const area = el("textarea");
	area.value = text;
	area.style.cssText = "position:fixed;left:-9999px;top:0;";
	document.body.appendChild(area);
	area.select();
	try {
		return document.execCommand("copy");
	} catch {
		return false;
	} finally {
		area.remove();
	}
}

// The page as plain text, ready to paste into a question: its title, its paragraphs, its section titles in capitals, its list items and
// table rows -- no button, no navigation -- then the version line.
function pageText(content) {
	const text = (node) => node.textContent.replace(/\s+/g, " ").trim();
	const lines = [];
	for (const node of content.children) {
		if (node.classList.contains("nxh-acts")) continue;
		if (/^H[2-4]$/.test(node.tagName)) lines.push("", text(node).toUpperCase());
		else if (node.tagName === "UL" || node.tagName === "OL") for (const item of node.children) lines.push(`- ${text(item)}`);
		else if (node.classList.contains("nxh-table")) for (const row of node.querySelectorAll("tr")) lines.push([...row.children].map(text).join(" | "));
		else if (node.tagName === "PRE") lines.push(node.textContent.replace(/\n$/, ""));
		else lines.push(text(node));
	}
	return `${lines.join("\n")}\n\n${versionLine()}`;
}

function addActions(doc, content) {
	const row = el("div", "nxh-acts");
	const win = state.view.win.el;
	if (doc.id.startsWith("nodes/")) {
		const add = el("button", "nxh-btn2 nxh-primary", ui().addToCanvas);
		add.type = "button";
		add.title = ui().addToCanvasTitle;
		add.addEventListener("click", () => {
			// beside Help on free canvas; with no visible place beside it, Help gives way so that the node is seen: free canvas anywhere in
			// view, else the middle of the view
			let beside = true;
			const place = (made) => {
				const spot = spotBesideHelp(made, win.getBoundingClientRect());
				if (spot) return spot;
				beside = false;
				closeNexusToolsHelp();
				return spotBesideHelp(made, null) ?? centreOfView();
			};
			const node = createNodeAt(doc.id.slice("nodes/".length), place);
			if (!beside) return;
			if (!node) return toast(win, ui().cannotCreate);
			flash(add, ui().added);
			toast(win, fill(ui().addedToCanvas, { title: doc.title }));
		});
		row.appendChild(add);
	}
	const copy = el("button", "nxh-btn2", ui().copyAsText);
	copy.type = "button";
	copy.title = ui().copyTitle;
	copy.addEventListener("click", async () => {
		if (await copyText(pageText(content))) flash(copy, ui().copied);
		else toast(win, ui().noClipboard);
	});
	row.appendChild(copy);
	const after = content.querySelector(".nxh-arttag") ?? (content.firstElementChild?.tagName === "H1" ? content.firstElementChild : null);
	if (after) after.after(row);
	else content.prepend(row);
}

async function showDocument(id, { section, locale } = {}) {
	const view = state.view;
	if (!view) return false;
	const doc = DOCUMENT_ID.test(String(id)) ? findDocument(id) : null;
	const token = ++state.navToken;
	if (!doc) {
		setCrumb(null);
		showMessage(fill(ui().noSuchPage, { id: String(id).slice(0, 80) }), true);
		return false;
	}
	setCrumb(doc);
	showMessage(ui().loading);
	try {
		const { text, locale: used } = await loadDocument(doc.id, locale);
		if (token !== state.navToken || state.view !== view) return false;
		renderInto(view.content, text);
		markTitle(view.content);
		addActions(doc, view.content);
		view.note.hidden = used === pickLocale(locale ?? state.locale); // an English page shown for another language says so
		view.note.textContent = doc.file ? ui().originalFile : ui().notTranslated; // README / notices: the original, never translated
		view.main.scrollTop = 0;
		view.content.dataset.locale = used;
		if (section) scrollToSection(section);
		return true;
	} catch (e) {
		if (token !== state.navToken || state.view !== view) return false;
		showMessage(fill(ui().pageFailed, { title: titleOf(doc), error: (e && e.message) || e }), true);
		return false;
	}
}

// --- Home ---------------------------------------------------------------------------------------
// Its texts are the overview page's own: its first paragraph, its section titles and its node table's one-line summaries.
function overviewParts(markdown) {
	const lines = markdown.split(/\r?\n/);
	const plain = (s) => s.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*`]/g, "").trim();
	const intro = [];
	for (const line of lines.slice(lines.findIndex((l) => l.startsWith("# ")) + 1)) {
		if (line.trim()) intro.push(line.trim());
		else if (intro.length) break;
	}
	const summaries = new Map();
	for (const [, id, text] of markdown.matchAll(/^\| \[[^\]]+\]\(#doc\/(nodes\/[^)#]+)\) \| (.+) \|\s*$/gm)) summaries.set(id, plain(text));
	const sections = [...markdown.matchAll(/^## (.+)$/gm)].map((m) => plain(m[1].replace(STABLE_ANCHOR, ""))); // a translation's {#id} is not text
	return { intro: plain(intro.join(" ")), summaries, sections };
}

function readPins() {
	let saved = null;
	try {
		saved = app.ui?.settings?.getSettingValue?.(PINS_SETTING);
	} catch {
		// unreadable: none
	}
	return new Set(Array.isArray(saved) ? saved.filter((id) => typeof id === "string" && id.startsWith("nodes/") && findDocument(id)) : []);
}

function togglePin(id) {
	const pins = (state.pins ??= readPins());
	if (!pins.delete(id)) pins.add(id);
	app.ui?.settings?.setSettingValueAsync?.(PINS_SETTING, [...pins])?.catch?.(() => {});
	drawHome(true);
}

// The Home screen, drawn again (keeping its scroll) when a pin or the filter changes.
function drawHome(keepScroll) {
	const view = state.view;
	if (!view || state.history[state.at] !== HOME) return;
	const parts = state.overview ?? { intro: "", summaries: new Map(), sections: [] };
	const nodes = HELP_DOCUMENTS.filter((d) => d.id.startsWith("nodes/"))
		.map((doc) => ({ doc, type: doc.id.slice("nodes/".length), group: groupOf(doc) }))
		.sort((a, b) => HELP_GROUPS.indexOf(a.group) - HELP_GROUPS.indexOf(b.group) || a.doc.title.localeCompare(b.doc.title));
	const startCards = [{ icon: HELP_GROUPS[0].icon, title: ui().overview, tagline: parts.sections.join(" · "), open: () => navigate(HOME_DOCUMENT) }];
	for (const id of ["audio", "video", "diarization"]) {
		const g = HELP_GROUPS.find((x) => x.id === id);
		const titles = nodes.filter((n) => n.group === g).map((n) => n.doc.title).join(", ");
		startCards.push({ icon: g.icon, title: groupName(g), tagline: titles, open: () => navigate(HOME_DOCUMENT, { section: id }) });
	}
	const scroll = view.main.scrollTop;
	view.content.replaceChildren(renderHome({
		win: view.win.el,
		nodes,
		groups: HELP_GROUPS,
		onCanvas: nodesOnCanvas(),
		pins: (state.pins ??= readPins()),
		filter: state.filter,
		summaries: parts.summaries,
		intro: parts.intro,
		startCards,
		text: ui(),
		groupTitle: groupName,
		open: (id) => navigate(id),
		togglePin,
		setFilter: (id) => {
			state.filter = id;
			drawHome(true);
		},
	}));
	view.main.scrollTop = keepScroll ? scroll : 0;
}

async function showHome(locale) {
	const view = state.view;
	const token = ++state.navToken;
	setCrumb(null);
	if (!state.overview) showMessage(ui().loading);
	try {
		const { text } = await loadDocument(HOME_DOCUMENT, locale);
		if (token !== state.navToken || state.view !== view) return false;
		state.overview = overviewParts(text);
	} catch {
		if (token !== state.navToken || state.view !== view) return false;
		state.overview = null; // the cards without their summaries
	}
	drawHome(false);
	return true;
}

// --- navigation + search -----------------------------------------------------------------------
// The history is Pixaroma's: a list of entries -- HOME or a document id -- and the position in it. Opening a page drops what was ahead
// of the position and adds the page (not twice in a row); Back and Forward only move the position. It outlives the window: reopened
// without a page, Help shows where it was.
function navigate(entry, { push = true, section, locale } = {}) {
	if (push && entry !== state.history[state.at]) {
		state.history.splice(state.at + 1);
		state.history.push(entry);
		state.at = state.history.length - 1;
	}
	state.searchToken++; // results still waiting for the page texts are not shown over the page
	rememberPage(entry);
	updateArrows();
	markCurrent();
	syncGroups();
	return entry === HOME ? showHome(locale) : showDocument(entry, { section, locale });
}

function step(delta) {
	const at = state.at + delta;
	if (at < 0 || at >= state.history.length) return;
	state.at = at;
	navigate(state.history[at], { push: false });
}

function updateArrows() {
	const view = state.view;
	if (!view) return;
	view.back.disabled = state.at <= 0;
	view.forward.disabled = state.at >= state.history.length - 1;
}

// The page shown when Help next opens without one, kept like the window's rectangle (an unregistered setting); debounced: a quick
// walk through the pages is one write.
let rememberTimer = null;
function rememberPage(entry) {
	clearTimeout(rememberTimer);
	rememberTimer = setTimeout(() => {
		app.ui?.settings?.setSettingValueAsync?.(LAST_PAGE_SETTING, entry)?.catch?.(() => {});
	}, 400);
}

function lastPage() {
	let saved = null;
	try {
		saved = app.ui?.settings?.getSettingValue?.(LAST_PAGE_SETTING);
	} catch {
		// unreadable: Home
	}
	return saved !== HOME && typeof saved === "string" && findDocument(saved) ? saved : HOME;
}

function setGroupOpen(group, open) {
	group.classList.toggle("nxh-open", open);
	group.firstElementChild.setAttribute("aria-expanded", String(open));
}

// As Pixaroma's sidebar after every page change: only the current page's group is open, with its parent (none on Home).
function syncGroups() {
	const view = state.view;
	const current = state.history[state.at];
	const doc = current && current !== HOME ? findDocument(current) : null;
	const open = doc ? groupPath(doc).map((g) => g.id) : [];
	for (const group of view.list.querySelectorAll(".nxh-group")) setGroupOpen(group, open.includes(group.dataset.group));
	const item = view.list.querySelector('[aria-current="page"]');
	if (item && item.offsetParent !== null) item.scrollIntoView({ block: "nearest" });
}

// One collapsible group per HELP_GROUPS entry: its arrow, emoji, title and page count; its pages in alphabetical order (Start here: in
// the registry's order, the same in every language). A group with a
// parent (FX under Audio) is drawn inside the parent, after its pages, and counted in the parent's count.
function buildNavigation(list) {
	list.replaceChildren();
	const build = (g) => {
		const docs = HELP_DOCUMENTS.filter((d) => d.group === g.id && d.sidebar !== false);
		if (g.id !== "start") docs.sort((a, b) => titleOf(a).localeCompare(titleOf(b), state.locale.replace("_", "-")));
		const children = HELP_GROUPS.filter((c) => c.parent === g.id).map(build).filter(Boolean);
		const count = docs.length + children.reduce((n, c) => n + Number(c.dataset.count), 0);
		if (!count) return null;
		const group = el("div", "nxh-group");
		group.dataset.group = g.id;
		group.dataset.count = count;
		const toggle = el("button", "nxh-gbtn");
		toggle.type = "button";
		toggle.append(el("span", "nxh-arw", "▶"), el("span", "", `${g.icon} ${groupName(g)}`), el("span", "nxh-cnt", String(count)));
		toggle.addEventListener("click", () => setGroupOpen(group, !group.classList.contains("nxh-open")));
		const items = el("div", "nxh-items");
		items.id = `nexustools-help-group-${g.id}`;
		toggle.setAttribute("aria-controls", items.id);
		for (const doc of docs) {
			const item = el("button", "nxh-item", titleOf(doc));
			item.type = "button";
			item.title = titleOf(doc); // the full name of an ellipsed entry
			item.dataset.doc = doc.id;
			items.appendChild(item);
		}
		items.append(...children);
		group.append(toggle, items);
		setGroupOpen(group, false);
		return group;
	};
	list.append(...HELP_GROUPS.filter((g) => !g.parent).map(build).filter(Boolean));
}

// Every page's text and summary line, for the search: loaded once per opening (titles and keywords are searched at once).
function ensureBodies() {
	if (!state.bodiesPromise) {
		state.bodiesPromise = Promise.all(
			HELP_DOCUMENTS.map((doc) =>
				loadDocument(doc.id)
					.then(({ text }) => state.bodies.set(doc.id, { text: plainText(text), summary: summaryOf(text) }))
					.catch(() => {}) // a page that cannot load is simply not searched by its text
			)
		);
	}
	return state.bodiesPromise;
}

// The results in the page area, as Pixaroma shows them: "N results", then one row per page -- its group icon, its title and its summary
// line, the match marked. They are not a page of the history: the history keeps the page under them, and a result opens a page.
function renderResults(query) {
	const view = state.view;
	if (!view) return;
	state.navToken++; // a page still loading must not replace the results
	setCrumb(null);
	// each page under its name in the language shown; its English name still finds it
	const named = (doc) => ({ ...doc, title: titleOf(doc), keywords: [...(doc.keywords ?? []), doc.title] });
	const hits = searchRecords(HELP_DOCUMENTS.map((doc) => searchRecord(named(doc), state.bodies.get(doc.id))), query, 40);
	const pad = el("div", "nxh-results");
	if (!hits.length) {
		const empty = el("div", "nxh-empty");
		const [before, after] = ui().nothingMatches.split("{query}");
		empty.append(document.createTextNode(before), el("b", "", query), document.createTextNode(after ?? ""), document.createElement("br"));
		empty.appendChild(el("span", "nxh-empty-hint", ui().searchHint));
		pad.appendChild(empty);
	} else {
		pad.appendChild(el("p", "nxh-h", hits.length === 1 ? ui().result : fill(ui().results, { n: hits.length })));
		const marked = (cls, text) => {
			const line = el("div", cls);
			const [before, hit, after] = highlightParts(text, query);
			line.append(document.createTextNode(before));
			if (hit) line.appendChild(el("mark", "", hit));
			line.append(document.createTextNode(after));
			return line;
		};
		for (const { rec } of hits) {
			const row = el("button", "nxh-res");
			row.type = "button";
			const text = el("div", "nxh-res-t");
			text.append(marked("nxh-rn", rec.doc.title), marked("nxh-rd", rec.summary || groupName(groupOf(rec.doc))));
			row.append(el("span", "nxh-card-ic", groupOf(rec.doc).icon), text);
			row.addEventListener("click", () => navigate(rec.doc.id));
			pad.appendChild(row);
		}
	}
	view.content.replaceChildren(pad);
	view.main.scrollTop = 0;
}

// Pixaroma's search box: a query shows its results at once (titles and keywords), then again once the page texts are loaded; an empty
// box goes Home.
function onSearchInput() {
	const view = state.view;
	if (!view) return;
	const query = view.search.value.trim();
	const token = ++state.searchToken;
	if (!query) return navigate(HOME);
	renderResults(query);
	ensureBodies().then(() => {
		if (state.view === view && token === state.searchToken) renderResults(query);
	});
}

// --- open / close ------------------------------------------------------------------------------
// A key typed inside Help (the window already keeps it from ComfyUI and closes on Escape): the default shortcut closes it too, since
// ComfyUI never sees that keystroke.
function onKey(event) {
	const isShortcut =
		typeof event.key === "string" && event.key.toLowerCase() === SHORTCUT.key &&
		event.altKey === SHORTCUT.alt && event.shiftKey === SHORTCUT.shift && !event.ctrlKey && !event.metaKey;
	if (isShortcut) {
		event.preventDefault();
		closeNexusToolsHelp();
	}
}

function createViewer(anchor) {
	const win = createHelpWindow({ anchor, onClose: closeNexusToolsHelp, onKey });
	state.locale = pickLocale(preferences.locale()); // before anything is labelled

	// the toolbar row: Back / Forward, search, Home
	const back = el("button", "nxh-nav", "‹");
	const forward = el("button", "nxh-nav", "›");
	for (const [button, delta] of [[back, -1], [forward, 1]]) {
		button.type = "button";
		button.addEventListener("click", () => step(delta));
	}
	const searchBox = el("div", "nxh-search");
	const search = el("input");
	search.type = "search";
	search.autocomplete = "off";
	search.addEventListener("input", onSearchInput);
	searchBox.appendChild(search);
	const homeButton = el("button", "nxh-btn2");
	homeButton.type = "button";
	homeButton.addEventListener("click", goHome);
	win.bar.append(back, forward, searchBox, homeButton);

	// the sidebar: Home and the groups (search results are shown in the page area)
	const home = el("button", "nxh-item nxh-home");
	home.type = "button";
	home.addEventListener("click", goHome);
	const list = el("div", "nxh-list");
	const sidePad = el("div", "nxh-sidepad"); // what the text size scales (the sidebar itself keeps its width)
	sidePad.append(home, list);
	win.side.appendChild(sidePad);
	list.addEventListener("click", (event) => {
		const button = event.target instanceof Element ? event.target.closest("[data-doc]") : null;
		if (button) navigate(button.dataset.doc);
	});
	buildNavigation(list);

	// the page: CATEGORY / TITLE, a note when it is the English page of an untranslated one, then the document
	const pad = el("div", "nxh-pad");
	const crumb = el("div", "nxh-crumb");
	const note = el("div", "nxh-fallback");
	note.hidden = true;
	const content = el("article", "nxh-content");
	content.addEventListener("click", (event) => {
		const link = event.target instanceof Element ? event.target.closest("a") : null;
		if (!link) return;
		if (link.dataset.helpDoc) {
			event.preventDefault();
			navigate(link.dataset.helpDoc, { section: link.dataset.helpSection });
		} else if (link.dataset.helpAnchor) {
			event.preventDefault();
			scrollToSection(link.dataset.helpAnchor);
		} else if (!link.getAttribute("href")) {
			event.preventDefault();
		}
	});
	pad.append(crumb, note, content);
	win.main.appendChild(pad);

	const font = buildFooter(win);
	win.foot.querySelector("select").value = state.locale;
	const view = { win, back, forward, search, list, home, homeButton, crumb, note, content, main: win.main, font };
	applyUiText(view);

	const active = document.activeElement;
	state.previousFocus = active && active !== document.body ? active : null;
	search.focus({ preventScroll: true });
	return view;
}

// The window's own texts in the language shown: when it opens and at each language change (the list is built again with them).
function applyUiText(view) {
	const t = ui();
	for (const [button, label] of [[view.back, t.back], [view.forward, t.forward]]) {
		button.title = label;
		button.setAttribute("aria-label", label);
	}
	view.search.placeholder = t.searchPlaceholder;
	view.search.setAttribute("aria-label", t.searchLabel);
	view.homeButton.textContent = t.home;
	view.home.textContent = `🏠  ${t.home}`;
	view.note.textContent = t.notTranslated;
	const root = view.win.el;
	const close = root.querySelector(".nxh-wbtn");
	close.title = t.close;
	close.setAttribute("aria-label", t.closeLabel);
	root.querySelector(".nxh-side").setAttribute("aria-label", t.pagesLabel);
	root.querySelector(".nxh-sidegrip").title = t.resizeList;
	const [smaller, larger] = root.querySelectorAll(".nxh-fbtn");
	for (const [button, label] of [[smaller, t.smaller], [larger, t.larger]]) {
		button.title = label;
		button.setAttribute("aria-label", label);
	}
	root.querySelector(".nxh-lang").title = t.language;
	root.querySelector(".nxh-lang select").setAttribute("aria-label", t.language);
}

// --- the footer: the version (left), the text size (centre), the language (right) -------------------------------------------------------
function buildFooter(win) {
	// the version, spelled out; a click copies the whole version line (frontend, renderer, platform), as Pixaroma's
	const version = el("button", "nxh-ver");
	version.type = "button";
	const number = document.createTextNode("");
	version.append(el("span", "nxh-vername", "NexusTools"), number);
	version.addEventListener("pointerenter", () => (version.title = `${versionLine()}  ·  ${ui().clickToCopy}`));
	version.addEventListener("click", async () => {
		toast(win.el, (await copyText(versionLine())) ? ui().versionCopied : ui().noClipboard);
	});
	helpInfo().then(({ version: v }) => {
		state.version = v;
		number.textContent = v ? ` ${v}` : "";
	});

	// the text size: what the page area and the list are drawn at (90 to 150 %), kept like the window's rectangle
	const font = el("div", "nxh-font");
	const smaller = el("button", "nxh-fbtn", "A−");
	const label = el("span", "nxh-flabel");
	const larger = el("button", "nxh-fbtn", "A+");
	for (const [button, delta] of [[smaller, -1], [larger, 1]]) {
		button.type = "button";
		button.addEventListener("click", () => setFontScale(FONT_SCALES[FONT_SCALES.indexOf(fontScale()) + delta]));
	}
	font.append(smaller, label, larger);
	const showFont = (scale) => {
		win.el.style.setProperty("--nxh-zoom", String(scale / 100));
		label.textContent = `${scale}%`;
		smaller.disabled = scale === FONT_SCALES[0];
		larger.disabled = scale === FONT_SCALES.at(-1);
	};
	showFont(fontScale());

	// the language, each one named in itself; a change keeps the page, the history and the place read
	const language = el("label", "nxh-lang");
	const select = el("select");
	for (const locale of SUPPORTED_LOCALES) select.add(new Option(LOCALE_NAMES[locale], locale));
	select.addEventListener("change", () => setLocale(select.value));
	language.append(el("span", "nxh-globe", "🌐"), select);

	win.foot.append(version, font, language);
	return { show: showFont };
}

function fontScale() {
	let saved = null;
	try {
		saved = app.ui?.settings?.getSettingValue?.(FONT_SETTING);
	} catch {
		// unreadable: 100 %
	}
	return FONT_SCALES.includes(saved) ? saved : 100;
}

function setFontScale(scale) {
	if (!state.view || !FONT_SCALES.includes(scale)) return;
	state.view.font.show(scale); // at once: nothing is loaded again
	app.ui?.settings?.setSettingValueAsync?.(FONT_SETTING, scale)?.catch?.(() => {});
}

// The section being read: the last heading at or above the top of the page area, and how far below it the reader is.
function readingPlace() {
	const view = state.view;
	const top = view.main.getBoundingClientRect().top;
	let place = null;
	for (const heading of view.content.querySelectorAll("[data-slug]")) {
		const y = heading.getBoundingClientRect().top;
		if (y > top + 12) break;
		place = { slug: heading.dataset.slug, offset: top - y };
	}
	return place;
}

// Shows Help in `locale` and makes it the Default Help Language: the same page (or Home, or the results of the search typed), at the same
// section when the translation has it -- found by its stable id -- with the history as it was.
async function setLocale(locale) {
	const view = state.view;
	if (!view || !SUPPORTED_LOCALES.includes(locale) || locale === state.locale) return;
	const place = readingPlace();
	state.locale = locale;
	applyUiText(view);
	buildNavigation(view.list);
	markCurrent();
	Promise.resolve(app.extensionManager?.setting?.set?.(SETTING_IDS.helpLanguage, locale)).catch(() => {});
	state.bodies.clear(); // the search reads the pages of the language shown
	state.bodiesPromise = null;
	state.overview = null;
	if (view.search.value.trim()) return onSearchInput();
	const entry = state.history[state.at];
	if (entry === undefined) return;
	const shown = await navigate(entry, { push: false });
	if (shown && place && state.view === view && scrollToSection(place.slug)) view.main.scrollTop += place.offset + 8;
}

function goHome() {
	const view = state.view;
	if (!view) return;
	view.search.value = "";
	state.searchToken++; // a search still loading page texts must not show its results over Home
	navigate(HOME);
}

export function closeNexusToolsHelp() {
	const view = state.view;
	if (!view) return;
	state.view = null;
	state.navToken++;
	state.searchToken++;
	state.texts.clear(); // the next opening reads the files again, so an edited page shows up
	state.bodies.clear();
	state.bodiesPromise = null;
	state.overview = null;
	state.info = null; // the next opening asks again: a translation added meanwhile shows up
	view.win.remove();
	const previous = state.previousFocus;
	state.previousFocus = null;
	if (previous && previous.isConnected && typeof previous.focus === "function") previous.focus({ preventScroll: true });
}

// Opens the Help window (or, when it is open, navigates it). `document` is a registered document id such
// as "models/sortformer_v2_1" (default: the page Help was left on -- in this page session, else the one remembered -- or Home); `section` an optional heading slug; `locale` an
// optional locale (default: the Help language, falling back to en_US); `anchor` an optional node client rect
// ({ left, top, right, bottom }) to open -- or move the open window -- beside. Resolves to true when the page is shown. It never
// throws: an unknown page opens Help with a message instead.
export async function openNexusToolsHelp(options) {
	const opts = options && typeof options === "object" ? options : {};
	if (!state.view) state.view = createViewer(opts.anchor);
	else {
		if (opts.anchor) state.view.win.placeBeside(opts.anchor);
		state.view.win.toFront();
		state.view.search.focus({ preventScroll: true }); // as when it opens: Escape and the keys are Help's
	}
	const { document: id, section, locale } = opts;
	if (id === undefined) return state.at >= 0 ? navigate(state.history[state.at], { push: false, locale }) : navigate(lastPage(), { locale });
	if (!DOCUMENT_ID.test(String(id)) || !findDocument(id)) return showDocument(id); // its message; the history is not touched
	return navigate(id, { section, locale });
}

// Open in front: closes. Closed, or open behind another window: shows it in front.
export function toggleNexusToolsHelp() {
	if (state.view?.win.inFront) closeNexusToolsHelp();
	else openNexusToolsHelp();
}

app.registerExtension({
	name: "NexusTools.Help",
	commands: [
		{
			id: COMMAND_ID,
			label: "NexusTools Help",
			icon: "pi pi-question-circle",
			tooltip: "Open or close the NexusTools Help",
			function: toggleNexusToolsHelp,
		},
	],
	// Registered through the extension API so ComfyUI owns the binding (the user can rebind it).
	keybindings: [{ combo: SHORTCUT, commandId: COMMAND_ID }],
});
