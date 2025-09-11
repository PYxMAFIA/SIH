<div align="center">
	<h1>Hello Gov – Civic Issue Monitoring Dashboard</h1>
	<p><strong>Single‑page React + Vite application for tracking citizen complaints, visualizing status, and managing departments.</strong></p>
	<p>
		<img src="public/vite.svg" alt="Vite" width="42" />
	</p>
</div>

## ✨ Features

* Dashboard with KPI cards, charts (Bar + Pie) and mini issue map.
* Interactive full map (Leaflet) with urgency color legend & filters.
* Reports list (filtering) + individual Report Detail with:
	* Status badge, urgency tag
	* Progress timeline (computed steps)
	* Assignment widget (local state)
	* Comments / updates log (in‑memory)
	* Photo area (placeholder)
	* Location mini‑map
* Departments overview page (search + sort + metrics tiles).
* Settings page (localStorage persistence for map center etc.).
* Consistent “gov style” green progress bar & simple branding.
* Client‑side routing via React Router (SPA friendly rewrite included in `vercel.json`).

## 🛠 Tech Stack

| Layer | Tools |
|-------|-------|
| Build | Vite |
| UI | React 18, Tailwind CSS |
| Charts | Chart.js + react-chartjs-2 |
| Maps | Leaflet + react-leaflet (DivIcons) |
| Routing | react-router-dom |
| Icons | lucide-react, react-icons |

## 📂 Project Structure (key paths)

```
src/
	components/        Reusable UI (Navbar, Sidebar, IssueMap)
	pages/             Route pages (Dashboard, Reports, Map, Departments, Settings, ReportDetail)
	data/reports.js    Mock dataset (Jharkhand localized)
	App.jsx / main.jsx Router + app bootstrap
vercel.json          SPA rewrite for Vercel
```

## 🚀 Getting Started (Local)

```bash
git clone <repo-url>
cd vite-project
npm install
npm run dev
```
Open: http://localhost:5173

## 🧪 Production Build

```bash
npm run build
npm run preview   # serve dist locally
```
Output directory: `dist`

## ☁️ Deploy to Vercel

Automatic settings:
* Framework: Vite
* Build Command: `npm run build`
* Install Command: (leave blank or `npm install`)
* Output: `dist`

Manual CLI deploy:
```bash
npx vercel        # first time (interactive)
npx vercel --prod # production
```

Routing rewrite (already present):
```json
{
	"rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

## 🔧 Configuration

| Area | How |
|------|-----|
| Mock Data | Edit `src/data/reports.js` |
| Default Map Center | Settings page (stored in `localStorage`) |
| Styling | Tailwind utilities in components/pages |

## 🗺 Leaflet Notes
* Uses DivIcons (inline HTML) so no image asset path issues.
* Urgency -> color mapping: High (red), Medium (amber), Low (green).

## ⚠ Limitations (Demo State)
* No backend; all updates live only in memory (refresh resets comments/assignment).
* Authentication not implemented.
* File uploads/photo handling mocked (no persistence).

## 🛤 Future Enhancements
* Persist comments & status (API layer / database).
* Role-based access (admin vs department user vs public view).
* Export analytics (CSV / PDF).
* Hindi/English bilingual labels.
* Accessibility pass & keyboard nav improvements.

## 📎 Scripts
```jsonc
{
	"dev": "vite",
	"build": "vite build",
	"preview": "vite preview",
	"lint": "eslint ."
}
```

## 🧹 Linting
Run: `npm run lint`

## 📜 License
Internal / evaluation (add a license file if distributing).

---
Have questions or want a backend scaffold next? Open an issue or extend this README.
