"use strict";

/* ---------- 1. Same cleaning rules as jobfeed/feed.py ---------- */

const CITY_ALIASES = new Map([
  ["bangalore", "Bengaluru"], ["gurgaon", "Gurugram"], ["delhi", "New Delhi"], ["navi mumbai", "Mumbai"],
]);

// Python's str.title(): capitalise every letter that follows a non-letter
const titleCase = (text) => text.toLowerCase().replace(/(^|[^a-z])([a-z])/g, (m, before, ch) => before + ch.toUpperCase());

function normalizeCity(city) {
  const c = city.trim();
  return CITY_ALIASES.get(c.toLowerCase()) ?? titleCase(c);
}

// Smallest number of years a post accepts: "0-2 yrs" -> 0, "Fresher" -> 0, "5+ years" -> 5
function minYears(experience) {
  const e = experience.toLowerCase();
  if (e.includes("fresher") || e.includes("intern")) return 0;
  const first = e.match(/\d+/);
  return first ? Number(first[0]) : null;
}

function isFresher(job) {
  const years = minYears(job.experience);
  return years !== null && years <= 1;
}

// remove repeated posts, keep freshers, tidy the city, newest first
function buildFeed(rawJobs) {
  const seen = new Set();
  const feed = [];
  for (const job of rawJobs) {
    const key = [job.company, job.title, job.city].map((s) => s.trim().toLowerCase()).join("|");
    if (seen.has(key)) continue; // same post again: the first copy wins
    seen.add(key);
    if (isFresher(job)) feed.push({ ...job, city: normalizeCity(job.city) });
  }
  return feed.sort((a, b) => b.posted_on.localeCompare(a.posted_on));
}

/* ---------- 2. The page ---------- */

const els = {
  q: document.getElementById("q"),
  city: document.getElementById("city"),
  count: document.getElementById("count"),
  list: document.getElementById("list"),
  empty: document.getElementById("empty"),
};
let feed = [];

// Job text is plain text, so escape it before putting it inside HTML.
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
const fmtDate = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

function row(job) {
  return `<li class="job">
    <div>
      <h2>${esc(job.title)}</h2>
      <p class="company">${esc(job.company)}</p>
      <p class="meta">${esc(job.city)} \u00b7 ${esc(job.experience)} \u00b7 ${fmtDate(job.posted_on)}</p>
    </div>
    <a class="open" href="${esc(job.url)}" target="_blank" rel="noopener noreferrer">View job \u2192</a>
  </li>`;
}

function render() {
  const city = els.city.value;
  const needle = els.q.value.trim().toLowerCase();
  const jobs = feed.filter((j) => (!city || j.city === city) && (!needle || j.title.toLowerCase().includes(needle)));

  els.list.innerHTML = jobs.map(row).join("");
  els.empty.hidden = jobs.length > 0;
  els.count.textContent = `Showing ${jobs.length} of ${feed.length} jobs`;
}

async function init() {
  try {
    const res = await fetch("data/jobs.json");
    if (!res.ok) throw new Error("HTTP " + res.status);
    feed = buildFeed(await res.json());
  } catch (err) {
    els.count.textContent = "Could not load data/jobs.json. Serve this folder with a web server (see README).";
    return;
  }

  for (const c of [...new Set(feed.map((j) => j.city))].sort()) els.city.add(new Option(c, c));
  els.q.addEventListener("input", render);
  els.city.addEventListener("change", render);
  render();
}

init();
