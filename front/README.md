# Kaspi Merchant Tracker - Frontend

Vue 3 admin panel for managing and analyzing Kaspi merchant data.

## Features

- 📦 Product Management - Add, view, and refresh product data
- 🏪 Merchant Analysis - View top 10 or all merchants
- 📊 Price Analysis - Basic and AI-powered price positioning
- 🤖 AI Insights - Strategic recommendations and market analysis
- ⏰ Scheduled Reports - View automated analysis reports
- 📁 Analysis History - Browse and download past analyses

## Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Development

The app runs on `http://localhost:8080` and proxies API requests to backend at `http://localhost:3000`.

## Admin Panel Structure

### Products Tab
- Add new products by Kaspi URL
- View all tracked products
- Refresh individual products
- View merchants for each product

### Merchants Tab
- Select product to view merchants
- Toggle between Top 10 (PostgreSQL) and All (Redis)
- Run basic price analysis
- Run AI-powered analysis with recommendations

### Analyses Tab
- Filter analyses by product and type
- View analysis details in JSON format
- Download analysis files
- Track analysis history

### Scheduled Tab
- View automated scheduled analyses
- See AI insights for all products
- Monitor market trends and alerts
- Download complete reports

## Components

- `AdminPanel.vue` - Main admin interface with tabs
- `ProductsTab.vue` - Product management
- `MerchantsTab.vue` - Merchant data and analysis
- `AnalysesTab.vue` - Analysis file browser
- `ScheduledTab.vue` - Scheduled analysis viewer
- `AnalysisResults.vue` - Analysis result display
- `ScheduledAnalysisView.vue` - Scheduled report viewer

## API Integration

All API calls go through `services/api.js` which proxies to:

- `/api/products` - Product management
- `/api/merchants` - Merchant data
- `/api/analyses` - Analysis files
- `/api/admin` - Admin operations

## Usage

1. **Add Product**: Enter Kaspi URL in Products tab
2. **View Merchants**: Click "View Merchants" on any product
3. **Analyze Price**: Enter your price and run analysis
4. **AI Analysis**: Get strategic recommendations
5. **Schedule Analysis**: Click "Run Full Analysis" to process all products
6. **View Reports**: Check Scheduled tab for automated reports

## Tech Stack

- Vue 3 (Composition API)
- Vue Router
- Axios
- Vite
