# UGC Express

A powerful AI-powered content generation and workflow automation platform for creating marketing content at scale.

![UGC Express](https://img.shields.io/badge/version-1.0.0-blue)
![React](https://img.shields.io/badge/React-18+-61DAFB)
![Supabase](https://img.shields.io/badge/Supabase-Enabled-3FCF8E)

## 🚀 Features

### Core Capabilities
- **Workflow Builder** - Visual drag-and-drop workflow editor for content generation
- **AI Illustration Generator** - Upload base images and generate style variations
- **Content Gallery** - View and manage all generated assets
- **Tool Management** - AI tool marketplace with registry

### Supported Content Types
- AI-generated images
- Video generation
- Photo automation
- Text/copy generation
- Multi-format content output

### Integrations
- Airtable
- Slack
- Google Sheets
- Email
- Webhooks

## 🛠 Tech Stack

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Backend**: Supabase (Edge Functions, Database, Auth, Storage)
- **Database**: PostgreSQL
- **Authentication**: Supabase Auth

## 📋 Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- Supabase account

## 🔧 Installation

```bash
# Clone the repository
git clone https://github.com/dashon1/UGC-Express.git
cd UGC-Express

# Install dependencies
cd workflow-engine
pnpm install

# Start development server
pnpm dev
```

## 📁 Project Structure

```
UGC-Express/
├── workflow-engine/          # React frontend application
│   ├── src/
│   │   ├── components/      # UI components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom React hooks
│   │   └── lib/             # Utilities
│   └── dist/                # Built files
├── supabase/
│   └── functions/           # Supabase edge functions
└── docs/                    # Documentation
```

## 🚀 Deployment

### Frontend
Deploy the `workflow-engine/dist` folder to any static hosting service (Vercel, Netlify, etc.)

### Backend
Deploy Supabase edge functions:
```bash
cd supabase/functions
supabase functions deploy
```

## 🔐 Environment Variables

Create a `.env` file in `workflow-engine/`:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

## 📖 Documentation

See the `/docs` folder for detailed guides:
- [Getting Started](docs/beginner_guide_ugc_express.md)
- [Integration Setup](docs/UGC_Express_Integration_Setup_Report.md)
- [API Reference](docs/copy_paste_scenarios.md)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing-feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is proprietary software. All rights reserved.

## 🔗 Links

- **Live Demo**: [https://bomdq4jcrw52.space.minimax.io](https://bomdq4jcrw52.space.minimax.io)
- **Backend**: [https://qomenpnbsmauhnedkydg.supabase.co](https://qomenpnbsmauhnedkydg.supabase.co)

---

Built with ❤️ by MiniMax Agent
