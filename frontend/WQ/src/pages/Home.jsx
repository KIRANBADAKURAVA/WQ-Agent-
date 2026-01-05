import { useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { startSession, endSession, setSessionStatus, setMessage, setBiometricUrl } from '../store/slices/sessionSlice'
import '../App.css'

// Configure axios to point to our backend
axios.defaults.baseURL = 'http://localhost:5001'

function Home() {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const { sessionId, sessionStatus, biometricUrl, message } = useSelector((state) => state.session)
    const [isPolling, setIsPolling] = useState(false)
    const [pollingInterval, setPollingInterval] = useState(null)

    useEffect(() => {
        return () => {
            if (pollingInterval) {
                clearInterval(pollingInterval)
            }
        }
    }, [pollingInterval])

    // Effect to start polling if biometric is pending and we aren't already polling
    useEffect(() => {
        if (sessionStatus === 'biometric_pending' && sessionId && !isPolling) {
            startPolling(sessionId)
        }
    }, [sessionStatus, sessionId])

    const handleStartSession = () => {
        dispatch(startSession())
    }

    const startPolling = (sid) => {
        setIsPolling(true)
        const interval = setInterval(async () => {
            try {
                const response = await axios.get(`/api/session/check-biometric/${sid}`)
                if (response.data.success) {
                    if (response.data.status === 'authenticated') {
                        dispatch(setSessionStatus('authenticated'))
                        dispatch(setMessage('Biometric authentication completed!'))
                        dispatch(setBiometricUrl(null))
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

    const handleEndSession = async () => {
        if (!sessionId) return
        dispatch(endSession(sessionId))
        // Stop polling if active
        if (pollingInterval) {
            clearInterval(pollingInterval)
            setPollingInterval(null)
            setIsPolling(false)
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
                        onClick={handleStartSession}
                        disabled={sessionStatus === 'connecting' || sessionStatus === 'biometric_pending'}
                    >
                        Start Session
                    </button>

                    <button
                        className="btn btn-danger"
                        onClick={handleEndSession}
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
                        <div className="actions-section" style={{ marginTop: '20px' }}>
                            <button
                                className="btn btn-primary"
                                onClick={() => navigate('/chatbot')}
                                style={{ backgroundColor: '#007bff' }}
                            >
                                💬 Go to Chatbot
                            </button>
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

export default Home
