from flask import Flask
from flask_cors import CORS
import os
import logging

from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.DEBUG,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S'
)

# Import controllers
from controllers.session_controller import session_bp
from controllers.ace_controller import ace_bp
from controllers.health_controller import health_bp
from controllers.chatbot_controller import chatbot_bp

# Initialize Flask app
app = Flask(__name__)
app.secret_key = os.environ.get('FLASK_SECRET_KEY', 'dev-secret-key-change-in-production')

# Configure CORS
CORS(app, origins=[
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174"
])

# Register blueprints
app.register_blueprint(session_bp)
app.register_blueprint(ace_bp)
app.register_blueprint(health_bp)
app.register_blueprint(chatbot_bp)


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5001)