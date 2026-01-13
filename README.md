# Research Radio

A digital journal and ambient radio platform — researchradio.co.za

## Tech Stack

- **Framework**: [Astro](https://astro.build/)
- **State**: Nanostores
- **Visuals**: p5.js for generative graphics

## Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── components/   # UI components (LiveClock, SignalMonitor, etc.)
├── content/      # Journal entries (Markdown)
├── layouts/      # Page layouts (Main, Admin)
├── pages/        # Routes (index, about, radio, journal, admin)
├── stores/       # Nanostores state (playerStore)
└── styles/       # Global CSS
```

## Features

- **Journal**: Markdown-based articles with slugs
- **Radio**: Ambient streaming player
- **Admin**: Article management interface

## License

© Research Radio. All rights reserved.
