# WQ Agent - WorldQuant Brain API Integration

A complete backend-frontend solution for managing WorldQuant Brain API sessions with biometric authentication support.

## 🏗️ Architecture Overview

```
┌─────────────────┐    HTTP Requests    ┌─────────────────┐
│   React Frontend│◄──────────────────►│ Flask Backend   │
│   (Port 5173)   │                     │   (Port 5001)   │
└─────────────────┘                     └─────────────────┘
                                               │
                                               ▼
                                       ┌─────────────────┐
                                       │ WorldQuant Brain│
                                       │     API         │
                                       └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- WorldQuant Brain account with biometric authentication enabled

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Set environment variables
export WQ_EMAIL="your-email@example.com"
export WQ_PASSWORD="your-password"
export FLASK_SECRET_KEY="your-secure-random-key-here"

# Start the backend server
python app.py
```

The backend will be available at `http://localhost:5001`

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend/WQ

# Install Node.js dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be available at `http://localhost:5173`

## 🔐 Environment Variables

Create a `.env` file in the backend directory:

```bash
WQ_EMAIL=your-email@example.com
WQ_PASSWORD=your-password
FLASK_SECRET_KEY=your-secure-random-key-here
```

## 📡 API Endpoints

### Session Management
- `POST /api/session/start` - Initialize new ACE session
- `GET /api/session/check-biometric/<session_id>` - Check biometric auth status
- `GET /api/session/status/<session_id>` - Get session status
- `POST /api/session/end/<session_id>` - End session

### ACE Operations
- `POST /api/ace/simulate` - Run alpha simulation

### Health Check
- `GET /health` - Server health status

## 🔄 Authentication Flow

1. **User clicks "Start Session"** in frontend
2. **Backend creates ACE session** and attempts authentication
3. **If biometric required**, backend returns biometric URL
4. **Frontend opens biometric link** in new tab
5. **User completes biometric auth** in WQ Brain portal
6. **Frontend polls backend** for authentication status
7. **Session becomes active** when biometric auth completes

## 🛠️ Development

### Backend Development
```bash
cd backend
python app.py  # Runs with debug=True
```

### Frontend Development
```bash
cd frontend/WQ
npm run dev    # Hot reload enabled
npm run build  # Production build
npm run lint   # Code linting
```

## 🔧 Configuration

### CORS Settings
The backend is configured to accept requests from:
- `http://localhost:3000` (React dev server default)
- `http://127.0.0.1:3000`
- `http://localhost:5173` (Vite dev server)

Modify `CORS` in `backend/app.py` to add your production domains.

### Session Timeout
Sessions are managed in-memory. For production, consider:
- Redis for session storage
- Database persistence
- Session cleanup policies

## 🧪 Testing

### Backend Tests
```bash
cd backend
python -c "import app; print('Backend imports successfully')"
```

### Frontend Tests
```bash
cd frontend/WQ
npm run lint
```

## 🚀 Deployment

### Backend (Flask)
```bash
# Production deployment
export FLASK_ENV=production
export FLASK_DEBUG=False
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Frontend (React)
```bash
npm run build
# Serve the dist/ folder with any static server
```

## 🐛 Troubleshooting

### Common Issues

1. **"WQ_EMAIL and WQ_PASSWORD environment variables must be set"**
   - Make sure environment variables are exported before running the backend

2. **CORS errors**
   - Check that the frontend is running on an allowed origin
   - Modify CORS settings in `backend/app.py`

3. **Biometric authentication not working**
   - Ensure your WQ Brain account has biometric authentication enabled
   - Check that you're opening the biometric URL in a new tab/window

4. **Session not becoming authenticated**
   - Check backend logs for authentication errors
   - Verify that biometric verification was completed successfully

### Logs
- Backend logs are printed to console when running in development mode
- Check browser console for frontend errors

## 📝 License

This project is for educational and development purposes. Ensure compliance with WorldQuant's terms of service.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For issues related to WorldQuant Brain API, refer to the official documentation.
