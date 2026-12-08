# NOTES
**What broke:** `min_years` read the LAST number ("0-2 yrs" -> 2, "1-3 years" -> 3), so those freshers were hidden. `normalize_city` looked the alias up in its original case, so "Bangalore", "Delhi", "Gurgaon" never matched. `dedupe` compared exact text, so "DATA ANALYST"/"pune" copies survived (325 posts -> 249 unique).
**What I changed:** `nums[0]` in `min_years`; `c.lower()` in the alias lookup; dedupe key = company + title + city, trimmed and lower-cased. Three small edits, tests untouched.
**What I added:** `search(jobs, city, role_contains, fresher_only=True)` (newest first); Flask `GET /jobs?city=Pune&q=analyst`; a mobile-first page (index.html, style.css, app.js) with a city filter and a search box; `tests/test_search.py`.
**What I threw away:** merging city spellings inside dedupe (Gurgaon = Gurugram), a JS framework, pagination, extra API options.
**Limits:** the JS repeats the Python cleaning rules (two copies to keep in sync); `q` matches job titles only; 17 "Senior" roles marked "Fresher" still show; dedupe runs before the fresher filter, so 11 fresher copies hide behind a non-fresher first copy; not deployed.
