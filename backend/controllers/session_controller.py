from flask import Blueprint, jsonify
from urllib.parse import urljoin
import uuid
import time
from ace_lib import SingleSession
from services.session_service import (
    get_session,
    create_session,
    update_session,
    delete_session
)
from utils.credentials import get_credentials

session_bp = Blueprint('session', __name__, url_prefix='/api/session')


@session_bp.route('/start', methods=['POST'])
def start_session_endpoint():
    """Start a new ACE session, handling biometric authentication if needed"""
    try:
        session_id = str(uuid.uuid4())
        
        # Create ACE session
        ace_session = SingleSession()
        ace_session.auth = get_credentials()
        
        # Attempt authentication
        brain_api_url = "https://api.worldquantbrain.com"
        auth_response = ace_session.post(brain_api_url + "/authentication")
        
        if auth_response.status_code == 401 and auth_response.headers.get("WWW-Authenticate") == "persona":
            # Biometric authentication required
            biometric_path = auth_response.headers.get("Location", "")
            full_biometric_url = urljoin(brain_api_url, biometric_path)
            
            # Store session state
            session_data = {
                'ace_session': ace_session,
                'biometric_url': full_biometric_url,
                'auth_response': auth_response,
                'brain_api_url': brain_api_url,
                'status': 'pending_biometric'
            }
            create_session(session_id, session_data)
            
            return jsonify({
                'success': True,
                'session_id': session_id,
                'status': 'biometric_required',
                'biometric_url': full_biometric_url,
                'message': 'Biometric authentication required'
            })
        
        elif auth_response.status_code == 200:
            # Direct authentication successful
            session_data = {
                'ace_session': ace_session,
                'status': 'authenticated',
                'brain_api_url': brain_api_url
            }
            create_session(session_id, session_data)
            
            return jsonify({
                'success': True,
                'session_id': session_id,
                'status': 'authenticated',
                'message': 'Session created successfully'
            })
        else:
            return jsonify({
                'success': False,
                'error': f'Authentication failed with status {auth_response.status_code}'
            }), 401
            
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Session creation failed: {str(e)}'
        }), 500


@session_bp.route('/check-biometric/<session_id>', methods=['GET'])
def check_biometric_status(session_id):
    """Check if biometric authentication is complete"""
    session_data = get_session(session_id)
    
    if not session_data or session_data['status'] != 'pending_biometric':
        return jsonify({
            'success': False,
            'error': 'Invalid session or session not awaiting biometric'
        }), 404
    
    try:
        ace_session = session_data['ace_session']
        check_response = ace_session.post(session_data['biometric_url'])
        
        if check_response.status_code == 201:
            # Biometric completed successfully
            update_session(session_id, {'status': 'authenticated'})
            
            return jsonify({
                'success': True,
                'status': 'authenticated',
                'message': 'Biometric authentication completed'
            })
        else:
            # Still pending
            return jsonify({
                'success': True,
                'status': 'pending',
                'message': 'Biometric authentication still in progress'
            })
            
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Status check failed: {str(e)}'
        }), 500


@session_bp.route('/status/<session_id>', methods=['GET'])
def get_session_status(session_id):
    """Get current session status"""
    session_data = get_session(session_id)
    
    if not session_data:
        return jsonify({
            'success': False,
            'error': 'Session not found'
        }), 404
    
    return jsonify({
        'success': True,
        'session_id': session_id,
        'status': session_data['status'],
        'created_at': session_data.get('created_at')
    })


@session_bp.route('/end/<session_id>', methods=['POST'])
def end_session(session_id):
    """End a session and clean up resources"""
    delete_session(session_id)
    
    return jsonify({
        'success': True,
        'message': 'Session ended successfully'
    })
