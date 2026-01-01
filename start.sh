#!/bin/bash

echo "🚀 Starting WQ Agent..."

# Check if Python virtual environment exists
if [ ! -d "venv" ]; then
    echo "❌ Python virtual environment not found!"
    echo "Please run the backend setup first."
    exit 1
fi

# Activate virtual environment
source venv/bin/activate

# Check if required environment variables are set
if [ -z "$WQ_EMAIL" ] || [ -z "$WQ_PASSWORD" ]; then
    echo "❌ Environment variables not set!"
    echo "Please set WQ_EMAIL and WQ_PASSWORD environment variables."
    echo "Example:"
    echo "export WQ_EMAIL='your-email@example.com'"
    echo "export WQ_PASSWORD='your-password'"
    exit 1
fi

# Set Flask secret key if not set
if [ -z "$FLASK_SECRET_KEY" ]; then
    export FLASK_SECRET_KEY="dev-secret-key-change-in-production"
fi

echo "✅ Environment configured"
echo "📧 Email: $WQ_EMAIL"
echo "🔑 Password: [HIDDEN]"
echo ""

# Start backend in background
echo "🔧 Starting backend server on http://localhost:5000..."
python backend/app.py &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Check if backend is running
if kill -0 $BACKEND_PID 2>/dev/null; then
    echo "✅ Backend started successfully (PID: $BACKEND_PID)"
else
    echo "❌ Backend failed to start"
    exit 1
fi

# Start frontend (if node_modules exists)
if [ -d "frontend/WQ/node_modules" ]; then
    echo "🔧 Starting frontend server..."
    cd frontend/WQ
    npm run dev &
    FRONTEND_PID=$!
    cd ../..

    echo "✅ Frontend started (PID: $FRONTEND_PID)"
    echo ""
    echo "🎉 Both servers are running!"
    echo "📱 Frontend: http://localhost:5173"
    echo "🔧 Backend: http://localhost:5000"
    echo ""
    echo "Press Ctrl+C to stop all servers"
else
    echo "⚠️  Frontend dependencies not installed"
    echo "Run 'cd frontend/WQ && npm install' to install them"
    echo ""
    echo "🔧 Backend running on http://localhost:5000"
    echo "Press Ctrl+C to stop"
fi

# Wait for user interrupt
trap "echo '🛑 Stopping servers...'; kill $BACKEND_PID 2>/dev/null; kill $FRONTEND_PID 2>/dev/null; exit" INT
wait
