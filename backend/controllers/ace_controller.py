from flask import Blueprint, jsonify, request
from services.session_service import get_session

ace_bp = Blueprint('ace', __name__, url_prefix='/api/ace')


@ace_bp.route('/simulate', methods=['POST'])
def simulate_alpha():
    """Example endpoint to simulate an alpha using the session"""
    data = request.json
    session_id = data.get('session_id')
    alpha_data = data.get('alpha_data')
    
    if not session_id or not alpha_data:
        return jsonify({
            'success': False,
            'error': 'session_id and alpha_data are required'
        }), 400
    
    session_data = get_session(session_id)
    
    if not session_data or session_data['status'] != 'authenticated':
        return jsonify({
            'success': False,
            'error': 'Invalid or unauthenticated session'
        }), 401
    
    try:
        ace_session = session_data['ace_session']
        brain_api_url = session_data.get('brain_api_url', 'https://api.worldquantbrain.com')
        simulate_url = brain_api_url + "/simulations"
        result = ace_session.post(simulate_url, json=alpha_data)
        
        return jsonify({
            'success': True,
            'data': result.json(),
            'status_code': result.status_code
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Simulation failed: {str(e)}'
        }), 500
