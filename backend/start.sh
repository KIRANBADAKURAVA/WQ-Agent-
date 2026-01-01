#!/bin/bash
export FLASK_APP=app.py
export FLASK_ENV=development
export WQ_EMAIL="your-email@example.com"
export WQ_PASSWORD="your-password"
export FLASK_SECRET_KEY="your-secure-secret-key-here"

flask run --host=0.0.0.0 --port=5000
