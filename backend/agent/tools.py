from services.session_service import get_session, create_session, update_session, delete_session, get_active_sessions_count, cleanup_expired_session, active_sessions, session_lock
from langchain_openai import ChatOpenAI
from langchain.agents import create_agent
from langchain.tools import tool, ToolRuntime

import ace_lib as ace

logger = logging.getLogger(__name__)
@tool
def get_datasets_tool(session_id: str)-> any:

    session = get_session(session_id)
    if session is None:
        return "Session not found"
    
    datasets = ace.get_datasets(session)
    logger.debug(f"Datasets: {datasets}")
    return datasets

export = {
    get_datasets_tool
}