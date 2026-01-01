"""
In-memory session service (no database required)
Sessions are stored in memory only - fast and simple
"""
import threading
import time
import logging
from typing import Optional, Dict, Any

logger = logging.getLogger(__name__)

# In-memory session store
active_sessions = {}
session_lock = threading.Lock()


def get_session(session_id: str) -> Optional[Dict[str, Any]]:
    """Get session data by ID from memory"""
    with session_lock:
        session_data = active_sessions.get(session_id)
        if session_data:
            logger.debug(f"Getting session {session_id}: status={session_data.get('status')}")
            logger.debug(f"Session type: {type(session_data.get('ace_session'))}")
        return session_data


def create_session(session_id: str, session_data: Dict[str, Any]):
    """Create a new session in memory"""
    with session_lock:
        session_data['created_at'] = time.time()
        active_sessions[session_id] = session_data
        logger.info(f"Session {session_id} created in memory")


def update_session(session_id: str, updates: Dict[str, Any]):
    """Update session data in memory"""
    with session_lock:
        if session_id in active_sessions:
            active_sessions[session_id].update(updates)
            logger.debug(f"Session {session_id} updated in memory")


def delete_session(session_id: str):
    """Delete a session from memory"""
    with session_lock:
        if session_id in active_sessions:
            del active_sessions[session_id]
            logger.info(f"Session {session_id} deleted from memory")


def get_active_sessions_count() -> int:
    """Get count of active sessions"""
    with session_lock:
        return len([s for s in active_sessions.values() if s.get('status') == 'authenticated'])


def cleanup_expired_sessions():
    """Clean up expired sessions (placeholder for in-memory)"""
    # In-memory sessions don't persist, so cleanup happens automatically on restart
    logger.debug("In-memory storage: cleanup not needed")