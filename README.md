# Job Hunter & Application Tracker — Public Demo Edition

An interactive, single-command AI-assisted Job Hunter & Senior PM Application Workstation preloaded with **synthetic sample data** (`Alex Rivera`, fictional companies `PayGrid` and `FinCore Systems`).

> **Privacy Note:** This repository is a **public demo** containing zero personal data, zero real credentials, and zero real application history. All external IMAP/Calendar integration tests are disabled when `DEMO_MODE=1` is set.

## Features
- **Live Portal Scraper & Ranker:** Searches public job boards and scores postings against the sample candidate profile.
- **5-Persona JD Scrutiny Panel:** Evaluates JDs for level alignment, domain gaps, prompt-injection hygiene, and interview prep angles.
- **Tailored Application Packs:** Generates JD-tailored resumes (`.md` & `.docx`), cover notes, outreach messages, and STAR answers.
- **Kanban Tracker & Target Watchlist:** Tracks sample applications across `saved`, `shortlisted`, `applied`, and `interviewing`.
- **Skill Brain & Upskill Planner:** Maps JD requirements to skill gaps and learning plans.

## Run Locally
```bash
pip install -r requirements.txt
set DEMO_MODE=1
python server.py 8080
```
Open `http://localhost:8080`.

## Deploy to Render (Free Tier)
1. Push this `job-hunter-demo` folder to a **new public GitHub repository** (e.g., `job-hunter-demo`).
2. In [Render](https://render.com), click **New → Blueprint** (uses `render.yaml` automatically with `DEMO_MODE=1`) or **New → Web Service**:
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `python server.py`
   - **Environment Variable:** `DEMO_MODE = 1`
3. Share the resulting `https://<your-demo>.onrender.com` URL on your CV, portfolio, and LinkedIn.
