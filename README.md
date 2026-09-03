# React + Vite Web Application

A modern frontend application built with React 19 and Vite, featuring multi-language support (i18n), authentication, and a dashboard interface.

## Tech Stack

- **Framework**: React 19.2.8
- **Build Tool**: Vite 8.2.0 with @vitejs/plugin-react (using Oxc)
- **Styling**: SCSS/Sass
- **Routing**: React Router DOM 7.18.2
- **Internationalization**: i18next with react-i18next
- **UI Components**: Lucide React icons
- **Charts**: Recharts
- **Linting**: Oxlint

## Project Structure

```
src/
├── components/     # Reusable UI components
│   ├── AnalyticsView.jsx
│   ├── DashboardHome.jsx
│   ├── LanguageSelector.jsx
│   ├── SettingsView.jsx
│   └── TargetsView.jsx
├── context/        # React context providers
│   └── AuthContext.jsx
├── pages/          # Page-level components
│   ├── Landing.jsx
│   ├── Dashboard.jsx
│   ├── Login.jsx
│   └── Register.jsx
├── services/       # API/service layer
│   ├── authService.js
│   └── scrapingDataService.js
├── i18n.js         # Internationalization configuration
├── App.jsx         # Main app component
└── main.jsx        # Application entry point
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run lint` | Run Oxlint |
| `npm run preview` | Preview production build |

## Key Features

1. **Multi-language support** - Browser language detection with i18next
2. **Authentication system** - Login/Register with AuthContext
3. **Dashboard** - Multiple views (Analytics, Settings, Targets)
4. **Landing page** - Welcome page for users
5. **Data visualization** - Interactive charts using Recharts

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## License

MIT
