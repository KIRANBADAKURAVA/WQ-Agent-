import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

// Configure axios to point to our backend
axios.defaults.baseURL = 'http://localhost:5001'

function App() {
  const [sessionId, setSessionId] = useState(null)
  const [sessionStatus, setSessionStatus] = useState('disconnected')
  const [biometricUrl, setBiometricUrl] = useState(null)
  const [message, setMessage] = useState('Ready to start session')
  const [isPolling, setIsPolling] = useState(false)
  const [pollingInterval, setPollingInterval] = useState(null)

  useEffect(() => {
    return () => {
      if (pollingInterval) {
        clearInterval(pollingInterval)
      }
    }
  }, [pollingInterval])

  const startSession = async () => {
    setMessage('Starting session...')
    setSessionStatus('connecting')

    try {
      const response = await axios.post('/api/session/start')

      if (response.data.success) {
        const { session_id, status, biometric_url } = response.data
        setSessionId(session_id)

        if (status === 'biometric_required') {
          setSessionStatus('biometric_pending')
          setBiometricUrl(biometric_url)
          setMessage('Biometric authentication required. Click the link below.')
          startPolling(session_id)
        } else if (status === 'authenticated') {
          setSessionStatus('authenticated')
          setMessage('Session started successfully!')
        }
      } else {
        setSessionStatus('error')
        setMessage('Error: ' + response.data.error)
      }
    } catch (error) {
      setSessionStatus('error')
      setMessage('Network error: ' + error.message)
    }
  }

  const startPolling = (sessionId) => {
    setIsPolling(true)
    const interval = setInterval(async () => {
      try {
        const response = await axios.get(`/api/session/check-biometric/${sessionId}`)
        if (response.data.success) {
          if (response.data.status === 'authenticated') {
            setSessionStatus('authenticated')
            setMessage('Biometric authentication completed!')
            setBiometricUrl(null)
            setIsPolling(false)
            clearInterval(interval)
          }
        }
      } catch (error) {
        console.error('Polling error:', error)
      }
    }, 2000) // Poll every 2 seconds

    setPollingInterval(interval)
  }

  const endSession = async () => {
    if (!sessionId) return

    try {
      await axios.post(`/api/session/end/${sessionId}`)
      setSessionId(null)
      setSessionStatus('disconnected')
      setBiometricUrl(null)
      setMessage('Session ended successfully')
      setIsPolling(false)
      if (pollingInterval) {
        clearInterval(pollingInterval)
        setPollingInterval(null)
      }
    } catch (error) {
      setMessage('Error ending session: ' + error.message)
    }
  }

  const openBiometricLink = () => {
    if (biometricUrl) {
      window.open(biometricUrl, '_blank', 'noopener,noreferrer')
    }
  }

  const getStatusColor = () => {
    switch (sessionStatus) {
      case 'authenticated': return '#28a745'
      case 'biometric_pending': return '#ffc107'
      case 'connecting': return '#17a2b8'
      case 'error': return '#dc3545'
      default: return '#6c757d'
    }
  }

  return (
    <div className="app">
      <div className="container">
        <header>
          <h1>ACE Session Manager</h1>
          <p>WorldQuant Brain API Session Management</p>
        </header>

        <div className="status-section">
          <div className="status-indicator" style={{ backgroundColor: getStatusColor() }}>
            Status: {sessionStatus.replace('_', ' ').toUpperCase()}
          </div>
          <p className="message">{message}</p>
          {isPolling && <p className="polling">🔄 Checking authentication status...</p>}
        </div>

        <div className="actions-section">
          <button
            className="btn btn-primary"
            onClick={startSession}
            disabled={sessionStatus === 'connecting' || sessionStatus === 'biometric_pending'}
          >
            Start Session
          </button>

          <button
            className="btn btn-danger"
            onClick={endSession}
            disabled={!sessionId || sessionStatus === 'connecting'}
          >
            End Session
          </button>
        </div>

        {biometricUrl && (
          <div className="biometric-section">
            <h3>🔐 Biometric Authentication Required</h3>
            <p>Please complete biometric verification:</p>
            <button className="btn btn-secondary" onClick={openBiometricLink}>
              🔗 Open Biometric Verification
            </button>
            <p className="help-text">
              After completing biometric verification in the new tab, this page will automatically detect success.
            </p>
          </div>
        )}

        {sessionId && sessionStatus === 'authenticated' && (
          <div className="session-info">
            <h3>✅ Session Active</h3>
            <div className="session-details">
              <p><strong>Session ID:</strong> {sessionId}</p>
              <p><strong>Status:</strong> Authenticated</p>
            </div>
          </div>
        )}

        <footer>
          <p>Make sure your backend is running on http://localhost:5001</p>
        </footer>
      </div>
    </div>
  )
}

export default App