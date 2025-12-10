"""
Flask backend server for Aliguli Mane game
Provides authentication and game tracking with SQLite database
"""
from flask import Flask, request, jsonify, session, send_from_directory
from flask_cors import CORS
from models import User, Game, init_db
import os
from datetime import timedelta

app = Flask(__name__, static_folder='static', template_folder='templates')
app.secret_key = os.urandom(24)  # Generate random secret key for sessions
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['PERMANENT_SESSION_LIFETIME'] = timedelta(days=7)

# Enable CORS for API endpoints
CORS(app, supports_credentials=True)

# Initialize database on first run
init_db()

# ===== ROUTES FOR SERVING STATIC FILES =====

@app.route('/')
def index():
    """Serve the index page"""
    return send_from_directory('templates', 'index.html')

@app.route('/<path:path>')
def serve_file(path):
    """Serve static files and templates"""
    # Try templates first
    if path.endswith('.html'):
        return send_from_directory('templates', path)
    # Then static files
    return send_from_directory('.', path)

# ===== AUTHENTICATION API ENDPOINTS =====

@app.route('/api/register', methods=['POST'])
def register():
    """Register a new user"""
    data = request.get_json()
    
    username = data.get('username', '').strip()
    email = data.get('email', '').strip()
    password = data.get('password', '')
    
    # Validation
    if not username or not email or not password:
        return jsonify({'error': 'All fields are required'}), 400
    
    if len(username) < 3:
        return jsonify({'error': 'Username must be at least 3 characters'}), 400
    
    if len(password) < 4:
        return jsonify({'error': 'Password must be at least 4 characters'}), 400
    
    # Create user
    user_id = User.create(username, email, password)
    
    if user_id is None:
        return jsonify({'error': 'Username or email already exists'}), 409
    
    # Return success without creating session (user will login separately)
    return jsonify({
        'message': 'Registration successful',
        'user': {
            'id': user_id,
            'username': username,
            'email': email
        }
    }), 201

@app.route('/api/login', methods=['POST'])
def login():
    """Login user"""
    data = request.get_json()
    
    email = data.get('email', '').strip()
    password = data.get('password', '')
    
    if not email or not password:
        return jsonify({'error': 'Email and password are required'}), 400
    
    # Get user by email
    user = User.get_by_email(email)
    
    if not user:
        return jsonify({'error': 'Invalid email or password'}), 401
    
    # Verify password
    from werkzeug.security import check_password_hash
    if not check_password_hash(user['password_hash'], password):
        return jsonify({'error': 'Invalid email or password'}), 401
    
    # Create session
    session.permanent = True
    session['user_id'] = user['id']
    session['username'] = user['username']
    
    return jsonify({
        'message': 'Login successful',
        'user': {
            'id': user['id'],
            'username': user['username'],
            'email': user['email']
        }
    }), 200

@app.route('/api/logout', methods=['POST'])
def logout():
    """Logout user"""
    session.clear()
    return jsonify({'message': 'Logout successful'}), 200

@app.route('/api/check-session', methods=['GET'])
def check_session():
    """Check if user is logged in"""
    if 'user_id' in session:
        user = User.get_by_id(session['user_id'])
        if user:
            return jsonify({
                'logged_in': True,
                'user': {
                    'id': user['id'],
                    'username': user['username'],
                    'email': user['email']
                }
            }), 200
    
    return jsonify({'logged_in': False}), 200

# ===== GAME API ENDPOINTS =====

@app.route('/api/games/save', methods=['POST'])
def save_game():
    """Save a game result"""
    if 'user_id' not in session:
        return jsonify({'error': 'Not authenticated'}), 401
    
    data = request.get_json()
    
    player1_username = data.get('player1')
    player2_username = data.get('player2')
    winner_username = data.get('winner')
    player1_score = data.get('player1_score')
    player2_score = data.get('player2_score')
    game_mode = data.get('game_mode', 'pvp')
    
    # Get player IDs
    player1 = User.get_by_username(player1_username)
    if not player1:
        return jsonify({'error': 'Player 1 not found'}), 404
    
    player2_id = None
    if player2_username and player2_username != 'Computer':
        player2 = User.get_by_username(player2_username)
        if player2:
            player2_id = player2['id']
    
    # Determine winner ID
    winner_id = None
    if winner_username == player1_username:
        winner_id = player1['id']
    elif winner_username == player2_username and player2_id:
        winner_id = player2_id
    
    # Save game
    game_id = Game.create(
        player1['id'],
        player2_id,
        winner_id,
        player1_score,
        player2_score,
        game_mode
    )
    
    return jsonify({
        'message': 'Game saved successfully',
        'game_id': game_id
    }), 201

@app.route('/api/stats/<username>', methods=['GET'])
def get_stats(username):
    """Get player statistics"""
    user = User.get_by_username(username)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    stats = Game.get_user_stats(user['id'])
    recent_games = Game.get_user_games(user['id'], limit=5)
    
    return jsonify({
        'username': username,
        'stats': stats,
        'recent_games': recent_games
    }), 200

@app.route('/api/games/recent', methods=['GET'])
def get_recent_games():
    """Get recent games for logged-in user"""
    if 'user_id' not in session:
        return jsonify({'error': 'Not authenticated'}), 401
    
    limit = request.args.get('limit', 10, type=int)
    games = Game.get_user_games(session['user_id'], limit=limit)
    
    return jsonify({'games': games}), 200

if __name__ == '__main__':
    print("=" * 50)
    print("Aliguli Mane Game Server")
    print("=" * 50)
    print("Server starting on http://localhost:5001")
    print("Press Ctrl+C to stop the server")
    print("=" * 50)
    app.run(debug=True, host='0.0.0.0', port=5001)
