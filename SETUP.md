# Aliguli Mane - Setup Guide

Complete setup instructions for the Aliguli Mane game with SQLite database backend.

## Prerequisites

- **Python 3.8 or higher** - [Download Python](https://www.python.org/downloads/)
- **Web Browser** - Chrome, Firefox, Safari, or Edge
- **Terminal/Command Prompt** - For running commands

## Installation Steps

### 1. Download/Clone the Project

```bash
cd /path/to/aliguli
```

### 2. Install Python Dependencies

```bash
pip install -r requirements.txt
```

This will install:
- Flask (web server)
- Flask-CORS (cross-origin support)

### 3. Initialize the Database

```bash
python init_db.py
```

This creates:
- `game.db` - SQLite database file
- `users` table - For user accounts
- `games` table - For game history

**Expected Output:**
```
Initializing database...
Database initialized successfully!
Database setup complete!

You can now run the application with: python app.py
```

### 4. Start the Server

```bash
python app.py
```

**Expected Output:**
```
==================================================
Aliguli Mane Game Server
==================================================
Server starting on http://localhost:5001
Press Ctrl+C to stop the server
==================================================
 * Running on http://0.0.0.0:5001
```

### 5. Access the Application

Open your web browser and navigate to:
```
http://localhost:5001
```

## Using the Application

### First Time Setup

1. **Sign Up**: Create a new account
   - Click "Sign Up" on the home page
   - Enter username (min 3 characters)
   - Enter email address
   - Enter password (min 4 characters)
   - Confirm password
   - Click "Sign Up"

2. **Login**: Access your account
   - Enter your username and password
   - Click "Login"

3. **Play**: Start a game
   - Select game mode (Player vs Player or Player vs Computer)
   - If PvC, select difficulty level
   - Play and enjoy!

### Game Features

- ✅ User authentication with secure password hashing
- ✅ Game history tracking
- ✅ Player statistics
- ✅ Sound effects
- ✅ Winning card with confetti animation
- ✅ AI opponents (Beginner, Moderate, Advanced)

## Database Commands

### Viewing Database Content

#### View All Users
```bash
sqlite3 game.db "SELECT id, username, email, created_at FROM users;"
```

#### View All Games
```bash
sqlite3 game.db "SELECT * FROM games;"
```

#### View Recent Games (Last 10)
```bash
sqlite3 game.db "SELECT g.id, u1.username as player1, u2.username as player2, w.username as winner, g.player1_score, g.player2_score, g.game_mode, g.played_at FROM games g LEFT JOIN users u1 ON g.player1_id = u1.id LEFT JOIN users u2 ON g.player2_id = u2.id LEFT JOIN users w ON g.winner_id = w.id ORDER BY g.played_at DESC LIMIT 10;"
```

#### View Player Statistics
```bash
# Replace 'username' with actual username
sqlite3 game.db "SELECT u.username, COUNT(g.id) as total_games, SUM(CASE WHEN g.winner_id = u.id THEN 1 ELSE 0 END) as wins FROM users u LEFT JOIN games g ON u.id IN (g.player1_id, g.player2_id) WHERE u.username = 'username' GROUP BY u.id;"
```

#### View Database Schema
```bash
sqlite3 game.db ".schema"
```

#### View All Tables
```bash
sqlite3 game.db ".tables"
```

### Interactive Database Shell

Open an interactive SQLite shell:
```bash
sqlite3 game.db
```

Common commands in the shell:
```sql
-- List all tables
.tables

-- View table structure
.schema users
.schema games

-- Count users
SELECT COUNT(*) FROM users;

-- Count games
SELECT COUNT(*) FROM games;

-- View user with most wins
SELECT u.username, COUNT(g.id) as wins 
FROM users u 
JOIN games g ON u.id = g.winner_id 
GROUP BY u.id 
ORDER BY wins DESC 
LIMIT 5;

-- Exit shell
.quit
```

### Exporting Data

#### Export to CSV
```bash
sqlite3 -header -csv game.db "SELECT * FROM users;" > users.csv
sqlite3 -header -csv game.db "SELECT * FROM games;" > games.csv
```

#### Backup Database
```bash
cp game.db game_backup.db
```

## API Endpoints

The backend provides the following REST API endpoints:

### Authentication

#### POST `/api/register`
Register a new user.

**Request:**
```json
{
  "username": "player1",
  "email": "player1@example.com",
  "password": "password123"
}
```

**Response (201):**
```json
{
  "message": "Registration successful",
  "user": {
    "id": 1,
    "username": "player1",
    "email": "player1@example.com"
  }
}
```

#### POST `/api/login`
Login user.

**Request:**
```json
{
  "username": "player1",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "user": {
    "id": 1,
    "username": "player1",
    "email": "player1@example.com"
  }
}
```

#### POST `/api/logout`
Logout current user.

**Response (200):**
```json
{
  "message": "Logout successful"
}
```

#### GET `/api/check-session`
Check if user is logged in.

**Response (200):**
```json
{
  "logged_in": true,
  "user": {
    "id": 1,
    "username": "player1",
    "email": "player1@example.com"
  }
}
```

### Game Tracking

#### POST `/api/games/save`
Save a game result (requires authentication).

**Request:**
```json
{
  "player1": "player1",
  "player2": "Computer",
  "winner": "player1",
  "player1_score": 45,
  "player2_score": 25,
  "game_mode": "pvc"
}
```

**Response (201):**
```json
{
  "message": "Game saved successfully",
  "game_id": 1
}
```

#### GET `/api/stats/<username>`
Get player statistics.

**Response (200):**
```json
{
  "username": "player1",
  "stats": {
    "total_games": 10,
    "games_won": 7,
    "games_lost": 3,
    "total_points": 450,
    "win_rate": 70.0
  },
  "recent_games": [...]
}
```

#### GET `/api/games/recent?limit=10`
Get recent games for logged-in user.

**Response (200):**
```json
{
  "games": [
    {
      "id": 1,
      "player1_name": "player1",
      "player2_name": "Computer",
      "winner_name": "player1",
      "player1_score": 45,
      "player2_score": 25,
      "game_mode": "pvc",
      "played_at": "2025-12-10 15:30:00"
    }
  ]
}
```

## Troubleshooting

### Server Won't Start

**Error:** `ModuleNotFoundError: No module named 'flask'`
**Solution:** Install dependencies: `pip install -r requirements.txt`

**Error:** `Address already in use`
**Solution:** Port 5000 is busy. Kill the process or change port in `app.py`

### Database Errors

**Error:** `no such table: users`
**Solution:** Run `python init_db.py` to create tables

**Error:** `database is locked`
**Solution:** Close any open SQLite connections and restart server

### Login Issues

**Error:** "Connection error. Please make sure the server is running."
**Solution:** Ensure Flask server is running on `http://localhost:5000`

**Error:** "Invalid username or password"
**Solution:** Check credentials or create a new account

## Development

### Project Structure

```
aliguli/
├── app.py                    # Flask backend server
├── models.py                 # Database models (User, Game)
├── init_db.py                # Database initialization script
├── requirements.txt          # Python dependencies
├── game.db                   # SQLite database (created after init)
├── README.md                 # Project overview
├── SETUP.md                  # This file
├── static/
│   ├── css/
│   │   ├── auth.css         # Authentication page styles
│   │   ├── home.css         # Home page styles
│   │   └── play.css         # Game board styles
│   └── js/
│       ├── game.js          # Game logic + DB integration
│       ├── sounds.js        # Sound effects
│       ├── ai-beginner.js   # Beginner AI
│       ├── ai-moderate.js   # Moderate AI
│       └── ai-advanced.js   # Advanced AI
├── styles/
│   └── styles.css           # Shared navbar styles
└── templates/
    ├── index.html           # Landing page
    ├── home.html            # Rules page
    ├── login.html           # Login page (no demo button)
    ├── signup.html          # Signup page
    ├── mode-selection.html  # Game mode selection
    ├── difficulty-selection.html  # AI difficulty selection
    └── play.html            # Game page
```

### Running in Production

For production deployment:

1. Set `debug=False` in `app.py`
2. Use a production WSGI server (e.g., Gunicorn)
3. Set a secure secret key
4. Use HTTPS
5. Configure proper CORS settings

## Support

For issues or questions:
1. Check this setup guide
2. Review the main README.md
3. Check database with SQLite commands
4. Verify server is running

---

**Enjoy playing Aliguli Mane!** 🎮✨
