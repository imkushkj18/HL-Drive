# HL Drive Prototypes

Two clickable prototypes for the HL Drive home loan takeover product:

- **Customer journey** — lead capture, OTP, document upload, bank matching, and the full outcome flow (approved / needs docs / rejected).
- **Ops dashboard** — lead queue, customer detail, categorisation overrides, bank policy management, outreach/SLA tracking, commissions, and analytics.

## Run locally

```bash
npm install
npm run dev
```

Then open the URL it prints (usually http://localhost:5173).

## Deploy to Vercel

1. Push this repo to GitHub (if you haven't already):
   ```bash
   git add .
   git commit -m "Add HL Drive prototypes"
   git push
   ```
2. Go to [vercel.com](https://vercel.com) and sign in with your GitHub account.
3. Click **Add New... → Project**.
4. Select this repo and click **Import**.
5. Vercel auto-detects Vite — leave the default build settings as-is.
6. Click **Deploy**.

That's it. You'll get a live `.vercel.app` URL, and every future `git push` to this repo will automatically redeploy it.
