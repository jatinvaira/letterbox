# Whisper — Private Scroll-Reveal Website

A minimalist, atmospheric, dark-themed single-page website ready for one-click deployment on **Vercel**.

## 🌟 Highlights & Features

- **Initial Load**: Minimalist dark interface with a clean `"hello."` greeting and secure password input.
- **Server-Side Security**:
  - The password is read from environment variables on the server and is **never** pushed or exposed to the client bundle.
  - The secret lines and ending word are stored on the server and are only delivered over HTTPS after authentication.
- **Strict Rate Limiting**:
  - Enforces a strict limit of **10 password attempts per minute** per client IP.
  - Exceeding the limit returns an HTTP 429 response with a live countdown timer in the UI.
- **Scroll Reveal UX**:
  - Unlocking reveals a glowing animated **"Scroll up"** indicator.
  - As the user scrolls (or swipes up on mobile), each scroll reveals exactly **one line of text**.
  - Previously revealed lines remain visible with subtle dimming to build an intimate, cascading letter/poem.
  - Supports mobile touch gestures (swipe up), trackpad/mouse wheel, keyboard navigation (Space, ArrowDown, Enter), and tactile mobile tap helpers.
  - Tactile haptic feedback (`navigator.vibrate`) on supported mobile devices with each revealed line.
- **Good Font Ending Word**:
  - Concludes with the ending word defined in your environment, styled in a display font (*Cinzel Decorative* / *Cormorant Garamond*) with radiant metallic gradients and subtle celebratory particles.
- **Mobile-First & Pure Dark Theme**:
  - Designed for phones and all screen sizes (`100dvh`, 16px input to prevent iOS auto-zoom, touch-action optimization).
  - Pure obsidian dark theme (`#09090b`) with subtle ambient violet and rose glows.

---

## 🛠️ Environment Variables

Configure these in your `.env.local` file locally or under **Project Settings → Environment Variables** on Vercel:

| Variable | Description | Example |
| :--- | :--- | :--- |
| `APP_PASSWORD` | The access password (never exposed to frontend) | `yourSecretPassword123` |
| `SECRET_LINES` | The lines revealed one by one on each scroll | `["Line 1", "Line 2", "Line 3"]` *(or newline-separated)* |
| `ENDING_WORD` | The final ending word displayed in the special font | `Forever` |

### Setting `SECRET_LINES`

You can format `SECRET_LINES` in two convenient ways:

#### Option A: JSON Array (Recommended)
```env
SECRET_LINES=["It started with a single hello.","Every moment since then has been a story.","Some words are hard to say out loud.","So I let the silence speak for a while.","Thank you for being here with me.","Through every quiet night and morning light.","No matter what comes next, remember this."]
```

#### Option B: Multiline Text
```env
SECRET_LINES="First line of the story
Second line appears on next scroll
Third line reveals itself"
```

---

## 🚀 Deploying to Vercel

### Method 1: Deploy with Vercel CLI
```bash
npm i -g vercel
vercel
```
During setup, add your environment variables (`APP_PASSWORD`, `SECRET_LINES`, `ENDING_WORD`).

### Method 2: Git Repository to Vercel Dashboard
1. Push this repository to GitHub / GitLab / Bitbucket.
2. In the [Vercel Dashboard](https://vercel.com/new), click **Import Project**.
3. Under **Environment Variables**, add:
   - `APP_PASSWORD`: e.g. `secret123`
   - `SECRET_LINES`: e.g. `["Line 1","Line 2","Line 3"]`
   - `ENDING_WORD`: e.g. `Forever`
4. Click **Deploy**. Vercel will automatically detect Next.js and build it with zero configuration!

---

## 💻 Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy environment template:
   ```bash
   cp .env.example .env.local
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

5. Test production build:
   ```bash
   npm run build
   npm run start
   ```
