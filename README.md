# URL Shortener

A full-stack URL shortener application built with React TypeScript frontend and Node.js TypeScript backend.

## Features

✅ **Core Requirements**
- React TypeScript frontend for URL input
- Shortened URL generation with unique slugs
- Database storage (SQLite)
- URL redirection functionality
- 404 page for invalid slugs
- List of all shortened URLs

✅ **Extra Features**
- URL validation
- Copy to clipboard functionality
- Visit tracking
- Responsive design
- Beautiful UI with gradient backgrounds
- Error handling

## Tech Stack

- **Frontend**: React with TypeScript, Axios for API calls
- **Backend**: Node.js with TypeScript, Express.js
- **Database**: SQLite with manual SQL queries
- **Styling**: Custom CSS with responsive design

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── index.ts          # Main server file
│   │   ├── database.ts       # Database setup and types
│   │   └── routes/
│   │       └── urls.ts       # URL API endpoints
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── App.tsx           # Main React component
│   │   ├── types.ts          # TypeScript interfaces
│   │   └── components/
│   │       ├── UrlForm.tsx   # URL shortening form
│   │       └── UrlList.tsx   # List of all URLs
│   ├── package.json
│   └── tsconfig.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm

### Installation & Setup

1. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Install Frontend Dependencies**
   ```bash
   cd frontend
   npm install
   ```

### Running the Application

1. **Start the Backend Server** (Terminal 1)
   ```bash
   cd backend
   npm run dev
   ```
   Server will run on `http://localhost:3001`

2. **Start the Frontend Development Server** (Terminal 2)
   ```bash
   cd frontend
   npm start
   ```
   Frontend will run on `http://localhost:3000`

### Building for Production

1. **Build Backend**
   ```bash
   cd backend
   npm run build
   npm start
   ```

2. **Build Frontend**
   ```bash
   cd frontend
   npm run build
   ```

## API Endpoints

### Base URL: `http://localhost:3001`

#### URL Management APIs
- `POST /api/urls` - Create a shortened URL
  ```json
  {
    "url": "https://example.com/very/long/url"
  }
  ```

- `GET /api/urls` - Get all shortened URLs
- `GET /api/urls/:slug` - Get specific URL by slug

#### URL Redirection
- `GET /:slug` - Redirect to original URL (or show 404)

## Database Schema

```sql
CREATE TABLE urls (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  original_url TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  visits INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_visited DATETIME
);
```

## How It Works

1. **URL Shortening**: User enters a long URL, system generates a unique 8-character slug
2. **Storage**: URL and slug are stored in SQLite database
3. **Redirection**: When someone visits the short URL, they're redirected to the original URL
4. **Tracking**: Each visit increments the visit counter and updates last_visited timestamp
5. **Validation**: URLs are validated to ensure they're properly formatted

## Environment Variables

### Backend
- `PORT` - Server port (default: 3001)

### Frontend
- `REACT_APP_API_BASE_URL` - Backend API URL (default: http://localhost:3001/api)

## Features Explained

### URL Validation
- Validates that URLs start with `http://` or `https://`
- Shows error messages for invalid URLs

### Unique Slug Generation
- Uses crypto.randomBytes() to generate unique 8-character hexadecimal slugs
- Checks database for uniqueness and regenerates if needed

### Copy to Clipboard
- Click the copy button to copy shortened URLs to clipboard
- Works in modern browsers with navigator.clipboard API

### Responsive Design
- Mobile-friendly interface
- Adapts to different screen sizes
- Touch-friendly buttons and inputs

### Visit Tracking
- Tracks number of visits for each shortened URL
- Records last visited timestamp
- Displays stats in the URL list

## Development

### Backend Scripts
- `npm run dev` - Start development server with nodemon
- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Run compiled JavaScript

### Frontend Scripts
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests

## License

This project was created as a technical assessment and is for educational purposes.