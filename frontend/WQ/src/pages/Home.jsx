import { useEffect } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { startSession, endSession, verifyBiometric } from '../store/slices/sessionSlice'
import '../App.css'

// Configure axios to point to our backend
axios.defaults.baseURL = 'http://localhost:5001'

function Home() {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const { sessionId, sessionStatus, biometricUrl, message } = useSelector((state) => state.session)

    const handleStartSession = () => {
        dispatch(startSession())
    }

    const handleBiometricDone = () => {
        if (sessionId) {
            dispatch(verifyBiometric(sessionId))
        }
    }

    const handleEndSession = async () => {
        if (!sessionId) return
        dispatch(endSession(sessionId))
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
                </div>

                <div className="actions-section">
                    <button
                        className="btn btn-primary"
                        onClick={handleStartSession}
                        disabled={sessionStatus === 'connecting' || sessionStatus === 'pending_biometric' || sessionStatus === 'authenticated'}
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

                    {sessionStatus === 'pending_biometric' && (
                        <button
                            className="btn btn-success"
                            onClick={handleBiometricDone}
                            style={{ marginLeft: '10px' }}
                        >
                            ✅ Done with Biometric
                        </button>
                    )}
                </div>

                {biometricUrl && (
                    <div className="biometric-section">
                        <h3>🔐 Biometric Authentication Required</h3>
                        <p>1. Click the button below to complete biometric verification in a new tab.</p>
                        <button className="btn btn-secondary" onClick={openBiometricLink}>
                            🔗 Open Biometric Verification
                        </button>
                        <p>2. After completing verification, come back here and click "Done with Biometric" above.</p>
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
