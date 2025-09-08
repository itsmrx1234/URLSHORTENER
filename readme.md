# URL Shortener - Local Setup

## Prerequisites

- Node.js (version 18 or higher)
- npm or yarn package manager

## Installation & Setup

1. **Clone/Download the project files to your local machine**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Setup:**
   Rename the provided .env.example file to .env:
   ```bash
      mv .env.example .env
   ```

## Running the Application

**Start the development server:**
```bash
npm run dev
```

This will:
- Start the Express backend server on port 5000
- Start the Vite frontend development server
- Serve the complete application at `http://localhost:5000`

## Application Features

✅ **URL Shortening**: Create short URLs with custom or auto-generated codes  
✅ **Expiry Management**: Set validity periods from 1 minute to 7 days  
✅ **Click Analytics**: Track clicks with source, user agent, and location data  
✅ **Statistics Dashboard**: View detailed analytics and geographic distribution  
✅ **Material Design UI**: Clean, responsive interface with mobile support  
✅ **5 URL Limit**: Maximum 5 concurrent active URLs per session  
✅ **Comprehensive Logging**: All actions logged to evaluation service  

## Usage

1. **Create Short URLs**: Enter a long URL, optionally set a custom shortcode and expiry time
2. **View Statistics**: Navigate to the Statistics page to see all URLs and analytics
3. **Access Short URLs**: Use the format `http://localhost:5000/s/{shortCode}`
4. **Copy Links**: Click the copy button to copy short URLs to clipboard

## Project Structure

```
├── client/src/           # React frontend
├── server/              # Express backend
├── shared/              # Shared types and schemas
└── package.json         # Dependencies and scripts
```

The application uses in-memory storage, so data will reset when the server restarts.
