from flask import Blueprint, request, jsonify
from groq import Groq
import os
import json
import logging
from services.session_service import get_session, update_session
import ace_lib as ace

# Setup logging
logger = logging.getLogger(__name__)

chatbot_bp = Blueprint('chatbot', __name__)

# Initialize Groq client
# Ensure GROQ_API_KEY is available in environment variables
client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

logger.error(os.environ.get("GROQ_API_KEY"))

def get_datasets_func(session_id):
    """Retrieve available datasets for the current ACE session."""
    session_data = get_session(session_id)
    if not session_data:
        return "Session not found"
        
    ace_session = session_data.get('ace_session')
    if not ace_session:
        return "Invalid session data: No ACE session found"

    try:
        datasets = ace.get_datasets(ace_session)
        logger.debug(f"Datasets: {datasets}")
        # Return as string for the LLM
        return json.dumps(datasets, default=str)
    except Exception as e:
        logger.error(f"Error fetching datasets: {e}")
        return f"Error fetching datasets: {str(e)}"

def get_datafields_func(session_id, dataset_id="", data_type="MATRIX"):
    """Retrieve available datafields for a specific dataset in the current ACE session."""
    session_data = get_session(session_id)
    if not session_data:
        return "Session not found"
        
    ace_session = session_data.get('ace_session')
    if not ace_session:
        return "Invalid session data: No ACE session found"

    try:
        # get_datafields(s, instrument_type="EQUITY", region="USA", delay=1, universe="TOP3000", theme="false", dataset_id="", data_type="MATRIX", search="")
        datafields = ace.get_datafields(ace_session, dataset_id=dataset_id, data_type=data_type)
        logger.debug(f"Datafields for {dataset_id}: {datafields}")
        return json.dumps(datafields, default=str)
    except Exception as e:
        logger.error(f"Error fetching datafields: {e}")
        return f"Error fetching datafields: {str(e)}"

# Tool definitions
tools = [
    {
        "type": "function",
        "function": {
            "name": "get_datasets",
            "description": "Get a list of available datasets currently loaded in the session.",
            "parameters": {
                "type": "object",
                "properties": {},
                "required": []
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "get_datafields",
            "description": "Get a list of available datafields for a specific dataset.",
            "parameters": {
                "type": "object",
                "properties": {
                    "dataset_id": {
                        "type": "string",
                        "description": "ID of the dataset to retrieve datafields for (e.g., 'news18')"
                    },
                    "data_type": {
                        "type": "string",
                        "description": "Type of data (e.g., 'MATRIX', 'VECTOR'). Defaults to 'MATRIX'",
                        "enum": ["MATRIX", "VECTOR"]
                    }
                },
                "required": ["dataset_id"]
            }
        }
    }
]

@chatbot_bp.route('/chat', methods=['POST'])
def chat():
    try:
        # Replicating approach: 'const { userQuery } = req.body;'
        data = request.json
        user_query = data.get('message')
        # Replicating approach: 'const accessToken = req.accessToken;' 
        # Here we use session_id to identify the session/context
        session_id = data.get('session_id') or data.get('sessionId')
        
        logger.info(f"Chat request for session {session_id}")
        print(f"Chat request for session {session_id}")

        if not session_id:
            return jsonify({"error": "Session ID is required"}), 400
        
        if not user_query:
            return jsonify({"error": "Message is required"}), 400
        
        # Tool map implementation
        tool_map = {
            "get_datasets": lambda **kwargs: get_datasets_func(session_id),
            "get_datafields": lambda **kwargs: get_datafields_func(session_id, **kwargs)
        }

        # Retrieve session
        session_data = get_session(session_id)
        # Handle "req.session" availability
        if not session_data:
            return jsonify({"error": "Session not found"}), 404

        # Initialize messages if not present
        if 'messages' not in session_data:
            session_data['messages'] = [
                {
                    "role": "system",
                    "content": "You are a smart data analysis assistant using the ACE environment. Help the user analyze their datasets. You have access to tools to list datasets and datafields. Use them when necessary. When calling tools, ensure you use the exact function name and provide the required arguments in JSON format."
                }
            ]
        
        messages = session_data['messages']
        messages.append({"role": "user", "content": user_query})

        # First LLM Call
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=messages,
            tools=tools,
            tool_choice="auto"
        )

        response_message = response.choices[0].message
        
        # Check for tool calls
        if response_message.tool_calls:
            # Append assistant's message with tool calls to history
            messages.append(response_message) 

            # Process tool calls
            for tool_call in response_message.tool_calls:
                function_name = tool_call.function.name
                args = json.loads(tool_call.function.arguments)
                
                # callToolByName equivalent
                if function_name in tool_map:
                    tool_result = tool_map[function_name](**args)
                else:
                    tool_result = json.dumps({"error": f"Unknown tool: {function_name}"})

                messages.append({
                    "tool_call_id": tool_call.id,
                    "role": "tool",
                    "name": function_name,
                    "content": tool_result, # Already stringified in get_datasets_func or default
                })
            
            # Second LLM Call
            second_response = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=messages
            )
            
            final_msg_content = second_response.choices[0].message.content
            messages.append({"role": "assistant", "content": final_msg_content})
             # Optional: Truncate memory to last 20 interactions
            if len(messages) > 20: 
                 # messages.splice(1, messages.length - 20); // keep system + last 19
                 # System is at 0. We want to remove from 1 up to (length - 19)
                 # Python slice assignment: messages[1 : len(messages)-19] = [] ?
                 # Cleaner: [messages[0]] + messages[-(20-1):]
                 messages[:] = [messages[0]] + messages[-19:]
            
            # Update session - relying on 'messages' reference might not be enough if list was replaced
            update_session(session_id, {"messages": messages})
            
            return jsonify({"message": final_msg_content})
            
        else:
            # No tool calls
            final_msg_content = response_message.content
            messages.append({"role": "assistant", "content": final_msg_content})

            # Optional: Truncate memory
            if len(messages) > 20: 
                 messages[:] = [messages[0]] + messages[-19:]
            
            update_session(session_id, {"messages": messages})

            return jsonify({"message": final_msg_content})

    except Exception as e:
        logger.error(f"Error in chat endpoint: {e}", exc_info=True)
        return jsonify({"error": str(e)}), 500