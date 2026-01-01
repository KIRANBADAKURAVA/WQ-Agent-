from langchain_openai import ChatOpenAI
from langchain.agents import create_agent
from langchain.tools import tool, ToolRuntime
import ace_lib as ace
from tools import get_datasets_tool


model = ChatOpenAI(model="gpt-4o-mini", temperature=0)

tools = [get_datasets_tool]

agent = create_agent(model, tools)

agent.run("Get the datasets for the session")