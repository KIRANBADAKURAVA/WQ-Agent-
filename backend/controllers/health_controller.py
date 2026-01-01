from flask import Blueprint, jsonify
from services.session_service import get_active_sessions_count

health_bp = Blueprint('health', __name__)


@health_bp.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'active_sessions': get_active_sessions_count()
    })
