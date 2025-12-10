# ಆಳಿಗುಳಿಯ ಮನೆ - Aliguli Mane

A traditional Indian mancala-style board game built with Flask backend, SQLite database, and modern web technologies.

## 🎮 About the Game

Aliguli Mane is a traditional board game played across India. Two players compete to capture the most seeds by strategically sowing and capturing from pits on the board.

**New Features:**
- ✅ User authentication with secure password hashing
- ✅ SQLite database for game history and statistics
- ✅ Player statistics tracking
- ✅ Sound effects (movement, capture, winning)
- ✅ Winning card with confetti animation
- ✅ AI opponents (Beginner, Moderate, Advanced)

## 📁 Project Structure

```
aliguli/
├── app.py                    # Flask backend server
├── models.py                 # Database models
├── init_db.py                # Database initialization
├── requirements.txt          # Python dependencies
├── game.db                   # SQLite database (created on init)
├── SETUP.md                  # Detailed setup guide
├── static/
│   ├── css/
│   │   ├── auth.css         # Authentication styles
│   │   ├── home.css         # Home page styles
│   │   └── play.css         # Game board styles
│   └── js/
│       ├── game.js          # Game logic + DB integration
│       ├── sounds.js        # Sound effects system
│       └── ai-*.js          # AI opponents
├── styles/
│   └── styles.css           # Shared navbar styles
└── templates/
    ├── index.html           # Landing page
    ├── home.html            # Rules page
    ├── login.html           # Login page
    ├── signup.html          # Signup page
    └── play.html            # Game page
```

## 🚀 Quick Start

### Prerequisites
- Python 3.8 or higher
- Web browser (Chrome, Firefox, Safari, or Edge)

### Installation

1. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

2. **Initialize database**
   ```bash
   python init_db.py
   ```

3. **Start the server**
   ```bash
   python app.py
   ```

4. **Open in browser**
   ```
   http://localhost:5001
   ```

5. **Sign up and play!**

📖 **For detailed setup instructions, database commands, and API documentation, see [SETUP.md](SETUP.md)**

## 🎯 Game Rules

### Setup
- **Board**: 14 pits arranged in 2 rows of 7
- **Player 1**: Controls pits 1-7 (bottom row)
- **Player 2**: Controls pits 8-14 (top row)
- **Starting Seeds**: 5 seeds in each pit

### How to Play

1. **Sowing**: Pick up all seeds from one of your pits and sow them **clockwise** (one seed per pit)

2. **Continue or Stop**:
   - After dropping the last seed, check the **next pit**
   - If the next pit **has seeds** → Pick them up and continue sowing
   - If the next pit **is empty** → Your turn ends (check for capture)

3. **Capture Rule** (Two Steps Ahead):
   - When your turn ends (next pit is empty), you capture from the pit **2 steps ahead**
   - You capture seeds from that pit AND its opposite pit
   - Captured seeds go to your score

4. **Special Rule - 4-Seed Capture** ⭐:
   - If any of your pits has **exactly 4 seeds**, you can tap it to capture those seeds
   - This can be done **anytime** - even when it's not your turn!
   - No visual indicator - you must spot it yourself

5. **Game End**:
   - The game ends when one player has no seeds left in their pits
   - The other player captures all remaining seeds on their side
   - The player with the most seeds wins!

## 🎨 Features

### Game Features
- ✅ Beautiful gradient UI with Kannada typography
- ✅ Smooth marble animations with sound effects
- ✅ Clockwise sowing mechanics
- ✅ Two steps ahead capture rule
- ✅ 4-seed manual capture (anytime during game)
- ✅ Winning card with confetti animation
- ✅ AI opponents (Beginner, Moderate, Advanced)
- ✅ Responsive design for mobile and desktop

### Backend Features
- ✅ User authentication (register/login)
- ✅ Secure password hashing
- ✅ SQLite database for data persistence
- ✅ Game history tracking
- ✅ Player statistics (wins, losses, total points, win rate)
- ✅ RESTful API endpoints
- ✅ Session management

## 🛠️ Technical Details

### Technologies Used
- **Backend**: Python Flask with SQLite database
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Authentication**: Flask sessions with password hashing
- **Database**: SQLite with indexed queries
- **Audio**: Web Audio API for sound generation

## 📊 Database

The application uses SQLite with two main tables:

### Users Table
- id, username, email, password_hash, created_at

### Games Table
- id, player1_id, player2_id, winner_id, scores, game_mode, played_at

**Database Commands:**
```bash
# View all users
sqlite3 game.db "SELECT * FROM users;"

# View all games
sqlite3 game.db "SELECT * FROM games;"

# View player stats
sqlite3 game.db "SELECT username, COUNT(*) as games FROM users JOIN games ON users.id IN (games.player1_id, games.player2_id) GROUP BY username;"
```

See [SETUP.md](SETUP.md) for complete database documentation.

### File Organization

Each page has dedicated CSS and JS files:

| Page | CSS Files | JS Files |
|------|-----------|----------|
| **index.html** | `styles.css` | - |
| **home.html** | `styles.css` + `home.css` | - |
| **play.html** | `styles.css` + `play.css` | `game.js` |

### Key Components

- **game.js**: Complete game logic (~400 lines)
  - Game state management
  - Sowing mechanics
  - Capture logic
  - Animations
  - Debug utilities

- **play.css**: Game board styling
  - Board layout
  - Pit and marble designs
  - Animations
  - Responsive breakpoints

- **styles.css**: Shared components
  - Navbar
  - Typography
  - Buttons
  - Rule cards

## 🎮 Controls

- **Click a pit** on your side to pick up seeds and start sowing
- **Click a pit with 4 seeds** (yours) to capture them immediately
- **New Game button** to reset and start over
- **Force End Turn** (debug) to manually end a stuck turn

## 🐛 Debug Panel

The game includes a debug panel showing:
- **CP**: Current Player (1 or 2)
- **Anim**: Animation status (true/false)
- **Force End Turn**: Button to manually resolve stuck states

## 📱 Responsive Design

The game is fully responsive and works on:
- ✅ Desktop browsers
- ✅ Tablets
- ✅ Mobile devices

## 🔧 Development

### To modify the game:

- **Home page layout**: Edit `static/css/home.css`
- **Game board design**: Edit `static/css/play.css`
- **Game logic**: Edit `static/js/game.js`
- **Navbar/shared styles**: Edit `styles/styles.css`
- **Page content**: Edit respective HTML in `templates/`

### Adding new features:

1. Add game logic to `static/js/game.js`
2. Add styles to `static/css/play.css`
3. Update HTML in `templates/play.html` if needed

## 📝 Game Logic Highlights

### Sowing Direction
```javascript
// Clockwise: 0 → 1 → 2 → ... → 13 → 0
function getNextIndex(current) {
  return (current + 1) % 14;
}
```

### Continue Condition
```javascript
// Check next pit after landing
if (pits[nextPit] === 0) {
  // Turn ends - check capture
} else {
  // Continue - pick up from next pit
}
```

### 4-Seed Capture
```javascript
// Can be triggered anytime
if (seedCount === 4) {
  // Capture immediately
}
```

## 🎨 Color Scheme

- **Primary**: Golden/Orange (`#f59e0b`, `#fbbf24`)
- **Background**: Dark blue gradient (`#0f172a`, `#1e293b`)
- **Board**: Brown tones (`#78350f`, `#92400e`)
- **Marbles**: Blue (`#0ea5e9`) and Orange (`#f59e0b`)

## 📄 License

This is a traditional game implementation. Feel free to use and modify!

## 🙏 Credits

Traditional Indian board game - Aliguli Mane
Built with ❤️ using vanilla web technologies

---

**Enjoy playing Aliguli Mane!** 🎮✨
