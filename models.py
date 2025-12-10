"""
Database models for Aliguli Mane game
"""
import sqlite3
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

DATABASE_NAME = 'game.db'

def get_db_connection():
    """Create and return a database connection"""
    conn = sqlite3.connect(DATABASE_NAME)
    conn.row_factory = sqlite3.Row  # Return rows as dictionaries
    return conn

def init_db():
    """Initialize the database with tables"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Create users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create games table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS games (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            player1_id INTEGER NOT NULL,
            player2_id INTEGER,
            winner_id INTEGER,
            player1_score INTEGER NOT NULL,
            player2_score INTEGER NOT NULL,
            game_mode TEXT NOT NULL,
            played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (player1_id) REFERENCES users (id),
            FOREIGN KEY (player2_id) REFERENCES users (id),
            FOREIGN KEY (winner_id) REFERENCES users (id)
        )
    ''')
    
    # Create indexes for better performance
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_username ON users(username)')
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_email ON users(email)')
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_player1 ON games(player1_id)')
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_player2 ON games(player2_id)')
    
    conn.commit()
    conn.close()
    print("Database initialized successfully!")

class User:
    """User model"""
    
    @staticmethod
    def create(username, email, password):
        """Create a new user"""
        conn = get_db_connection()
        cursor = conn.cursor()
        
        password_hash = generate_password_hash(password)
        
        try:
            cursor.execute(
                'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
                (username, email, password_hash)
            )
            conn.commit()
            user_id = cursor.lastrowid
            conn.close()
            return user_id
        except sqlite3.IntegrityError:
            conn.close()
            return None
    
    @staticmethod
    def get_by_username(username):
        """Get user by username"""
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM users WHERE username = ?', (username,))
        user = cursor.fetchone()
        conn.close()
        return dict(user) if user else None
    
    @staticmethod
    def get_by_email(email):
        """Get user by email"""
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM users WHERE email = ?', (email,))
        user = cursor.fetchone()
        conn.close()
        return dict(user) if user else None
    
    @staticmethod
    def get_by_id(user_id):
        """Get user by ID"""
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM users WHERE id = ?', (user_id,))
        user = cursor.fetchone()
        conn.close()
        return dict(user) if user else None
    
    @staticmethod
    def verify_password(username, password):
        """Verify user password"""
        user = User.get_by_username(username)
        if user and check_password_hash(user['password_hash'], password):
            return user
        return None

class Game:
    """Game model"""
    
    @staticmethod
    def create(player1_id, player2_id, winner_id, player1_score, player2_score, game_mode):
        """Create a new game record"""
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO games (player1_id, player2_id, winner_id, player1_score, player2_score, game_mode)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (player1_id, player2_id, winner_id, player1_score, player2_score, game_mode))
        
        conn.commit()
        game_id = cursor.lastrowid
        conn.close()
        return game_id
    
    @staticmethod
    def get_user_games(user_id, limit=10):
        """Get recent games for a user"""
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT g.*, 
                   u1.username as player1_name,
                   u2.username as player2_name,
                   w.username as winner_name
            FROM games g
            LEFT JOIN users u1 ON g.player1_id = u1.id
            LEFT JOIN users u2 ON g.player2_id = u2.id
            LEFT JOIN users w ON g.winner_id = w.id
            WHERE g.player1_id = ? OR g.player2_id = ?
            ORDER BY g.played_at DESC
            LIMIT ?
        ''', (user_id, user_id, limit))
        
        games = cursor.fetchall()
        conn.close()
        return [dict(game) for game in games]
    
    @staticmethod
    def get_user_stats(user_id):
        """Get statistics for a user"""
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Total games played
        cursor.execute('''
            SELECT COUNT(*) as total_games
            FROM games
            WHERE player1_id = ? OR player2_id = ?
        ''', (user_id, user_id))
        total_games = cursor.fetchone()['total_games']
        
        # Games won
        cursor.execute('''
            SELECT COUNT(*) as games_won
            FROM games
            WHERE winner_id = ?
        ''', (user_id,))
        games_won = cursor.fetchone()['games_won']
        
        # Total points scored
        cursor.execute('''
            SELECT 
                SUM(CASE WHEN player1_id = ? THEN player1_score ELSE player2_score END) as total_points
            FROM games
            WHERE player1_id = ? OR player2_id = ?
        ''', (user_id, user_id, user_id))
        total_points = cursor.fetchone()['total_points'] or 0
        
        conn.close()
        
        return {
            'total_games': total_games,
            'games_won': games_won,
            'games_lost': total_games - games_won,
            'total_points': total_points,
            'win_rate': round((games_won / total_games * 100), 1) if total_games > 0 else 0
        }
