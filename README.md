# Trimivi Travel — Deploy ke Vercel

## Cara Deploy

### Opsi 1: Vercel CLI
```bash
# Install Vercel CLI
npm i -g vercel

# Masuk ke folder project
cd trimivi-travel

# Deploy
vercel

# Deploy ke production
vercel --prod
```

### Opsi 2: GitHub + Vercel Dashboard
1. Push folder ini ke GitHub repository
2. Buka https://vercel.com
3. Klik "New Project"
4. Import dari GitHub
5. Framework Preset: **Other**
6. Root Directory: **trimivi-travel** (kalau di subfolder)
7. Klik **Deploy**

## Struktur File
```
trimivi-travel/
├── index.html          ← Homepage
├── about.html
├── destinations.html
├── tours.html
├── gallery.html
├── contact.html
├── faq.html
├── vercel.json         ← Vercel config
├── manifest.json       ← PWA manifest
├── sw.js               ← Service worker
├── locales/
│   ├── en.json         ← English
│   ├── id.json         ← Indonesian
│   └── zh.json         ← Chinese
└── assets/
    ├── css/
    │   └── main.css    ← All styles
    └── js/
        └── app.js      ← All logic
```

## Environment
- Framework: Static (HTML/CSS/JS)
- Build Command: (none)
- Output Directory: ./
- Install Command: (none)

## Foto
Semua foto dari picsum.photos — gratis, tidak perlu API key, CDN global, 100% reliable.

## Features
- 3 bahasa (EN/ID/ZH) + dark mode
- PWA ready (installable)
- Responsive mobile app friendly
- SEO + OpenGraph + JSON-LD
- AOS + GSAP animations
- Swiper testimonial carousel
- Lightbox gallery
- WhatsApp + Instagram float
- FAQ accordion
- Animated counters
- Service worker caching
