# SafeHer - Women Safety Portal
# College Minor Project | Node.js + Express + SQLite

## Project Structure
safeher/
  server.js        <- Express backend (all API routes)
  database.js      <- SQLite setup (creates tables automatically)
  package.json     <- Project config & dependencies
  safeher.db       <- Auto-created when you run the server
  public/
    index.html     <- Your frontend (unchanged)
    style.css      <- Your CSS (unchanged)
    script.js      <- JS updated to call the backend API

## Tech Stack
- Frontend:  HTML, CSS, JavaScript
- Backend:   Node.js + Express.js
- Database:  SQLite (via better-sqlite3)

## HOW TO RUN (Step by Step)

STEP 1 - Install Node.js
  Go to https://nodejs.org
  Download the LTS version (e.g. v20)
  Install it (click Next → Next → Finish)
  Verify: open any terminal and type: node -v

STEP 2 - Open the project in VS Code
  Open VS Code
  Go to File → Open Folder
  Select the safeher folder you extracted from the ZIP

STEP 3 - Open the Terminal in VS Code
  Press Ctrl + ` (backtick, below Esc key)
  OR go to Terminal → New Terminal

STEP 4 - Install Dependencies
  npm install
  (Wait for it to finish)

STEP 5 - Start the Server
  node server.js
  You should see:
    Database ready - safeher.db
    SafeHer running at http://localhost:3000

STEP 6 - Open the Website
  Go to http://localhost:3000 in your browser

## API Endpoints
GET  /api/voices    - Fetch all anonymous stories
POST /api/voices    - Submit a new story
POST /api/contacts  - Save a trusted contact
GET  /api/contacts  - Get all saved contacts
POST /api/location  - Log a location share event
POST /api/sos       - Log an SOS trigger with GPS
GET  /api/sos       - View all SOS logs

## Database Tables
voices           - id, category, story, created_at
trusted_contacts - id, name, contact_info, created_at
location_shares  - id, contact_name, contact_info, message, lat, lng, shared_at
sos_logs         - id, latitude, longitude, triggered_at

## Tips
- Stop the server: Ctrl + C in the terminal
- Auto-restart on changes: npm run dev (uses nodemon)
- View database: Install "SQLite Viewer" extension in VS Code, open safeher.db

## Troubleshooting
- node not recognized        → Re-install Node.js and restart VS Code
- npm install fails          → Check internet connection
- Port 3000 already in use   → Change PORT to 3001 in server.js
- Stories not loading        → Make sure node server.js is running
- Location not working       → Allow location permission in browser
