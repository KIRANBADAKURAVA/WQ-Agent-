import logging
from services.session_service import get_session, create_session, update_session, delete_session, get_active_sessions_count, cleanup_expired_sessions, active_sessions, session_lock
from langchain_openai import ChatOpenAI
from langchain.agents import create_agent
from langchain.tools import tool, ToolRuntime

import ace_lib as ace

logger = logging.getLogger(__name__)



@tool
def get_datasets_tool() -> any:
    """Retrieve available datasets for the current ACE session."""
    
    session_id =  get_session_id()
    session_data = get_session(session_id)
    if session_data is None:
        return "Session not found"
    
    # Extract the actual ACE session object
    ace_session = session_data.get('ace_session')
    if not ace_session:
        return "Invalid session data"

    try:
        datasets = ace.get_datasets(ace_session)
        logger.debug(f"Datasets: {datasets}")
        return datasets
    except Exception as e:
        logger.error(f"Error fetching datasets: {e}")
        return f"Error fetching datasets: {e}"

@tool
def get_datafields_tool(dataset_id: str= "news18", data_type: str = "vector" )-> any:
    """Retrieve available datafields for the current ACE session."""
    
    session_id =  get_session_id()
    session_data = get_session(session_id)
    if session_data is None:
        return "Session not found"
    
    # Extract the actual ACE session object
    ace_session = session_data.get('ace_session')
    if not ace_session:
        return "Invalid session data"

    try:
        datafields = ace.get_datafields(ace_session, dataset_id, data_type)
        logger.debug(f"Datafield tool has been called Datafields: {datafields}")
        return datafields
    except Exception as e:
        logger.error(f"Error fetching datafields: {e}")
        return f"Error fetching datafields: {e}"    

export = [
    get_datasets_tool,
    get_datafields_tool
]