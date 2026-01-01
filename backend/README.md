# WQ Agent Backend

A Flask-based backend for managing WorldQuant Brain API sessions and retrieving datasets.

## Features

- ✅ **Session Management**: Create and manage ACE sessions with biometric authentication
- ✅ **In-Memory Storage**: Fast, simple session storage (no database required)
- ✅ **Dataset Retrieval**: Get datasets, datafields, and operators
- ✅ **RESTful API**: Clean, well-organized endpoints

## Quick Start

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Set Environment Variables

```bash
export WQ_EMAIL="your-email@example.com"
export WQ_PASSWORD="your-password"
export FLASK_SECRET_KEY="your-secure-random-key"
```

### 3. Start the Server

```bash
python app.py
```

Server will run on `http://localhost:5001`

## API Endpoints

### Session Management

- `POST /api/session/start` - Start a new session
- `GET /api/session/check-biometric/<session_id>` - Check biometric status
- `GET /api/session/status/<session_id>` - Get session status
- `POST /api/session/end/<session_id>` - End a session

### Datasets

- `POST /api/datasets/list` - Get available datasets
- `POST /api/datasets/datafields` - Get datafields
- `POST /api/datasets/operators` - Get operators

### ACE Operations

- `POST /api/ace/simulate` - Simulate an alpha

### Health

- `GET /health` - Health check

## Architecture

```
backend/
├── app.py                      # Flask application entry point
├── controllers/                # Route handlers
│   ├── session_controller.py  # Session management
│   ├── dataset_controller.py  # Dataset operations
│   ├── ace_controller.py       # ACE operations
│   └── health_controller.py    # Health check
├── services/                   # Business logic
│   └── session_service.py     # In-memory session storage
├── utils/                      # Utilities
│   └── credentials.py         # Credential management
└── ace_lib.py                  # ACE library
```

## Session Storage

Sessions are stored **in-memory only** - fast, simple, and perfect for active use. Sessions are lost on server restart, which is fine since they can be recreated quickly.

## Example Usage

### 1. Start a Session

```bash
curl -X POST http://localhost:5001/api/session/start
```

Response:
```json
{
  "success": true,
  "session_id": "abc-123-def",
  "status": "authenticated"
}
```

### 2. Get Datasets

```bash
curl -X POST http://localhost:5001/api/datasets/list \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "abc-123-def",
    "region": "USA",
    "universe": "TOP3000"
  }'
```

## Development

The codebase is organized with:
- **Controllers**: Handle HTTP requests/responses
- **Services**: Business logic and data management
- **Utils**: Helper functions

All sessions are stored in memory for fast access. No database setup required!
