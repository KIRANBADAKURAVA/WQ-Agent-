#!/bin/bash
export FLASK_APP=app.py
export FLASK_ENV=development
# Credentials should be set in .env or as environment variables
# export WQ_EMAIL="your_email"
# export WQ_PASSWORD="your_password"
# export FLASK_SECRET_KEY="your-secure-secret-key-here"
# export OPENAI_API_KEY="your-openai-api-key"
# export GROQ_API_KEY="your-groq-api-key"

flask run --host=0.0.0.0 --port=5001
