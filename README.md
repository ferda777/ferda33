# FERDA — Premium Creator Hub

A premium one-page mobile-first personal portfolio / link-in-bio website for **FERDA** — Streamer • Content Creator • Entertainer.

## 🚀 Deploy to Vercel

### One-Click Deploy
1. Go to [vercel.com](https://vercel.com) and log in
2. Click **"Add New… → Project"**
3. Import this folder (drag & drop or connect GitHub)
4. Vercel will auto-detect it as a **Static Site** — no build command needed
5. Click **Deploy** ✅

### Via Vercel CLI
```bash
npm i -g vercel
vercel --prod
```

## 📁 Project Structure

```
/
├── index.html        # Main one-page website
├── style.css         # Premium styles (dark + light themes)
├── app.js            # Theme, canvas background, music player, animations
├── vercel.json       # Vercel deployment config
├── music/
│   └── music.mp3     # ← Place your music file here
└── assets/           # Optional additional assets
```

## 🎵 Music Setup

Place your music file at:
```
music/music.mp3
```

The player supports autoplay where browser policy allows, with an elegant tap-to-play fallback.

## ✨ Features

- 🌙 Dark / Light theme with localStorage persistence
- 🎵 Custom premium music player (play/pause, seek, volume, equalizer)
- 🎨 Animated aurora canvas background
- 📱 Mobile-first responsive design
- 🔗 Social cards: Kick, YouTube, Instagram, TikTok, Facebook
- 📧 Email contact card
- ✦ Glassmorphism UI + iOS-inspired design
- 🎭 Scroll reveal & entrance animations
- ⚡ Performance optimized — no heavy libraries

## 🛠 Tech Stack

- Pure HTML5 / CSS3 / Vanilla JS
- Google Fonts (Inter + Space Grotesk)
- Canvas API for animated background
- IntersectionObserver for scroll reveals
- Web Audio API via `<audio>` element

## 📝 License

© 2026 FERDA. All rights reserved.
