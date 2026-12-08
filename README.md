# job-feed-starter

Cleans `data/jobs.json` into a fresher job feed. It has a JSON API and a web page.

## Run (open a terminal in this folder)
```
pip install -r requirements.txt
python -m pytest -q
python app.py                  # API: http://127.0.0.1:5000/jobs?city=Pune&q=analyst
python -m http.server 8000     # web page: http://localhost:8000
```
Do not double-click `index.html`: browsers block `fetch` on `file://`, so serve the folder as above.
On Mac/Linux use `python3` if `python` is not found.

## API
`GET /jobs?city=Pune&q=analyst` returns JSON, newest first. `city` and `q` ignore case.

## Files
- `jobfeed/feed.py` – all the logic, including `search()`
- `app.py` – the `/jobs` endpoint
- `index.html`, `style.css`, `app.js` – the page (reads `data/jobs.json`)
- `tests/` – `test_feed.py` is the original, untouched
- `NOTES.md` – what broke, what changed, what was thrown away
