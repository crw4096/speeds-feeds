# Speeds & feeds — offline iPhone web app

The app is six files, with no build step and no dependencies:

| File | What it is |
|---|---|
| `index.html` | The whole app: data tables, math and UI |
| `sw.js` | Service worker that caches everything for offline use |
| `manifest.webmanifest` | Name, icon and full-screen launch settings |
| `icon-180.png`, `icon-192.png`, `icon-512.png` | Home Screen icons |

## Put it on your iPhone (GitHub Pages, free)

1. Create a new public repo on GitHub, e.g. `speeds`.
2. Upload the six files to the repo root (Add file → Upload files).
3. Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`. Save.
4. After a minute it's live at `https://<your-username>.github.io/speeds/`.
5. On the iPhone, open that address in Safari → Share → **Add to Home Screen**.
6. Launch it once from the Home Screen icon while you have signal. That installs the offline cache.

From then on it opens and runs with no network. Settings (last material, diameters, your machines' max RPM) are remembered on the phone.

Any static HTTPS host works the same way (Netlify Drop, Cloudflare Pages). The service worker needs HTTPS; it won't install from a plain `http://` address or from a file opened in the Files app.

## Updating

Edit and re-upload the files. The app serves its cached copy first and refreshes the cache in the background whenever it has signal, so changes show up on the second launch after you upload. To force a clean refresh, change `CACHE = 'sfm-calc-v1'` in `sw.js` to `v2`.

## Changing the numbers

All data lives at the top of the `<script>` in `index.html`:

- `MATS` — one line per material. `mill`, `drill` and `turn` are `[HSS low, HSS high, carbide low, carbide high]` in SFM. "Typical" is the midpoint, rounded to 5. `c` picks the chip-load class.
- `MILL` — end mill chip load per tooth by diameter for each class (`al`, `br`, `st`, `hd`), as `[diameter, low, high]`, interpolated between rows.
- `DRILL` and `DF` — drill feed per rev for mild steel by diameter, and the multiplier per class.
- `LATHE` — roughing and finishing feed-per-rev ranges shown for turning.
- `CHIPS` — the quick-pick diameter buttons for each operation.

## Math

- RPM = SFM × 12 ÷ (π × D), D in inches (cutter or drill on a mill, work diameter on a lathe)
- End mill feed IPM = RPM × flutes × chip load per tooth (× 0.75 for a full-width slot)
- Drill feed IPM = RPM × feed per rev
- When the wanted RPM is above the machine max you enter, RPM is capped and the feed is figured at the capped RPM.

The ranges are starting points in line with typical published HSS and carbide charts; your tooling maker's data takes priority.
