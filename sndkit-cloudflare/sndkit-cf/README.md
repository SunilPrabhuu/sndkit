# SNDKIT — Cloudflare Pages Deployment

## Deploy in 5 minutes

### Step 1 — Create a Cloudflare account
Go to https://pages.cloudflare.com and sign up (free).

### Step 2 — Upload this folder
1. Click "Create a project" → "Direct Upload"
2. Name your project (e.g. "sndkit")
3. Drag the entire `sndkit-cf` folder onto the upload area
4. Click "Deploy site"

Your site goes live at `https://sndkit.pages.dev` (or similar)

### Step 3 — Add your Anthropic API key
1. Go to your project → Settings → Environment Variables
2. Click "Add variable"
3. Name: `ANTHROPIC_API_KEY`
4. Value: your `sk-ant-...` key from console.anthropic.com
5. Click Save
6. Redeploy (Settings → Deployments → Retry deployment)

### Step 4 — Add your API keys in the app
Open your live site → click ⚙ Settings → paste your Freesound and Gemini keys → Save

## Free tier limits
- 100,000 function requests per DAY (vs Netlify's 125,000 per MONTH)
- 500 builds per month
- Unlimited bandwidth

## Folder structure
```
sndkit-cf/
  index.html          ← main app
  functions/
    freesound.js      ← Freesound search proxy
    gemini.js         ← Gemini vision proxy
    claude-sound.js   ← Claude sound logic proxy
```
