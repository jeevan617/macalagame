#!/bin/bash
# Database Inspection Commands for Aliguli Mane Game
# Run these commands to check the database contents

echo "======================================"
echo "Aliguli Mane - Database Inspection"
echo "======================================"
echo ""

# Check if database exists
if [ ! -f "game.db" ]; then
    echo "❌ Error: game.db not found!"
    echo "Please run 'python init_db.py' first"
    exit 1
fi

echo "✅ Database found: game.db"
echo ""

# 1. Show all tables
echo "📋 Tables in database:"
echo "--------------------------------------"
sqlite3 game.db ".tables"
echo ""

# 2. Show users table schema
echo "👥 Users Table Schema:"
echo "--------------------------------------"
sqlite3 game.db ".schema users"
echo ""

# 3. Show games table schema
echo "🎮 Games Table Schema:"
echo "--------------------------------------"
sqlite3 game.db ".schema games"
echo ""

# 4. Count users
echo "📊 Statistics:"
echo "--------------------------------------"
USER_COUNT=$(sqlite3 game.db "SELECT COUNT(*) FROM users;")
GAME_COUNT=$(sqlite3 game.db "SELECT COUNT(*) FROM games;")
echo "Total Users: $USER_COUNT"
echo "Total Games: $GAME_COUNT"
echo ""

# 5. Show all users (formatted)
echo "👥 All Users:"
echo "--------------------------------------"
sqlite3 -header -column game.db "SELECT id, username, email, created_at FROM users;"
echo ""

# 6. Show all games (formatted with player names)
if [ "$GAME_COUNT" -gt 0 ]; then
    echo "🎮 All Games:"
    echo "--------------------------------------"
    sqlite3 -header -column game.db "SELECT 
        g.id,
        u1.username as player1,
        COALESCE(u2.username, 'Computer') as player2,
        COALESCE(w.username, 'Tie') as winner,
        g.player1_score as p1_score,
        g.player2_score as p2_score,
        g.game_mode as mode,
        g.played_at
    FROM games g
    LEFT JOIN users u1 ON g.player1_id = u1.id
    LEFT JOIN users u2 ON g.player2_id = u2.id
    LEFT JOIN users w ON g.winner_id = w.id
    ORDER BY g.played_at DESC;"
    echo ""
else
    echo "🎮 No games played yet"
    echo ""
fi

# 7. Show player statistics
if [ "$USER_COUNT" -gt 0 ]; then
    echo "📈 Player Statistics:"
    echo "--------------------------------------"
    sqlite3 -header -column game.db "SELECT 
        u.username,
        COUNT(g.id) as total_games,
        SUM(CASE WHEN g.winner_id = u.id THEN 1 ELSE 0 END) as wins,
        SUM(CASE WHEN g.winner_id != u.id AND g.winner_id IS NOT NULL THEN 1 ELSE 0 END) as losses,
        ROUND(CAST(SUM(CASE WHEN g.winner_id = u.id THEN 1 ELSE 0 END) AS FLOAT) / NULLIF(COUNT(g.id), 0) * 100, 1) as win_rate
    FROM users u
    LEFT JOIN games g ON u.id IN (g.player1_id, g.player2_id)
    GROUP BY u.id
    ORDER BY wins DESC;"
    echo ""
fi

echo "======================================"
echo "✅ Database inspection complete!"
echo "======================================"
echo ""
echo "💡 Tip: To open interactive SQLite shell, run:"
echo "   sqlite3 game.db"
echo ""
