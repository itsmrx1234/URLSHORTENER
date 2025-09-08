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
   Create a `.env` file in the root directory with your evaluation token:
   ```
   EVALUATION_API_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiIyazIyLmNzY3lzLjIyMTEwODBAZ21haWwuY29tIiwiZXhwIjoxNzU3MzE4Njc1LCJpYXQiOjE3NTczMTc3NzUsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiJhYmRjN2ZmZS1lOTExLTQxMjMtOTlkNS00OWVlN2Y5ZTJiZTMiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJ2YWliaGF2IGpoYSIsInN1YiI6IjFjOWEwNjhlLTY2NWEtNDZlMS1iYTc1LWM2Zjc2YzVmZDZmOSJ9LCJlbWFpbCI6IjJrMjIuY3NjeXMuMjIxMTA4MEBnbWFpbC5jb20iLCJuYW1lIjoidmFpYmhhdiBqaGEiLCJyb2xsTm8iOiIyMjAxNjQxNzIwMTEyIiwiYWNjZXNzQ29kZSI6InNBV1R1UiIsImNsaWVudElEIjoiMWM5YTA2OGUtNjY1YS00NmUxLWJhNzUtYzZmNzZjNWZkNmY5IiwiY2xpZW50U2VjcmV0IjoiS1pDck5nU0FBSkticVBXZiJ9.bWePI7IYKzlIYmojXHK-ns8-kwOIMGbA7YYi6FaMG70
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