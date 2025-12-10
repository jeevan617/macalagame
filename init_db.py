"""
Database initialization script for Aliguli Mane game
Run this script to create the database and tables
"""
from models import init_db

if __name__ == '__main__':
    print("Initializing database...")
    init_db()
    print("Database setup complete!")
    print("\nYou can now run the application with: python app.py")
    print("\nTo inspect the database, use:")
    print("  sqlite3 game.db")
    print("  sqlite3 game.db 'SELECT * FROM users;'")
    print("  sqlite3 game.db 'SELECT * FROM games;'")
