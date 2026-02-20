import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

const initialState = {
    sessionId: localStorage.getItem('sessionId') || null,
    sessionStatus: localStorage.getItem('sessionId') ? 'connecting' : 'disconnected', // disconnected, connecting, biometric_pending, authenticated, error
    biometricUrl: null,
    message: localStorage.getItem('sessionId') ? 'Restoring session...' : 'Ready to start session',
    error: null,
}

export const startSession = createAsyncThunk(
    'session/startSession',
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.post('/api/session/start')
            if (response.data.success) {
                localStorage.setItem('sessionId', response.data.session_id)
                return response.data
            } else {
                return rejectWithValue(response.data.error)
            }
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const checkSessionStatus = createAsyncThunk(
    'session/checkSessionStatus',
    async (sessionId, { rejectWithValue }) => {
        try {
            // First check if the session even exists in the backend
            const response = await axios.get(`/api/session/status/${sessionId}`)
            if (response.data.success) {
                return response.data
            } else {
                return rejectWithValue('Session invalid')
            }
        } catch (error) {
            return rejectWithValue(error.response?.data?.error || error.message)
        }
    }
)

export const verifyBiometric = createAsyncThunk(
    'session/verifyBiometric',
    async (sessionId, { rejectWithValue }) => {
        try {
            const response = await axios.get(`/api/session/check-biometric/${sessionId}`)
            if (response.data.success) {
                if (response.data.status === 'authenticated') {
                    return response.data
                } else {
                    return rejectWithValue('Biometric verification not complete yet')
                }
            } else {
                return rejectWithValue(response.data.error)
            }
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const endSession = createAsyncThunk(
    'session/endSession',
    async (sessionId, { rejectWithValue }) => {
        try {
            await axios.post(`/api/session/end/${sessionId}`)
            localStorage.removeItem('sessionId')
            return sessionId
        } catch (error) {
            localStorage.removeItem('sessionId') // Force logout even if backend fails
            return rejectWithValue(error.message)
        }
    }
)

const sessionSlice = createSlice({
    name: 'session',
    initialState,
    reducers: {
        setSessionId: (state, action) => {
            state.sessionId = action.payload
            if (action.payload) {
                localStorage.setItem('sessionId', action.payload)
            } else {
                localStorage.removeItem('sessionId')
            }
        },
        setSessionStatus: (state, action) => {
            state.sessionStatus = action.payload
        },
        setBiometricUrl: (state, action) => {
            state.biometricUrl = action.payload
        },
        setMessage: (state, action) => {
            state.message = action.payload
        },
        resetSession: (state) => {
            localStorage.removeItem('sessionId')
            return { ...initialState, sessionId: null, sessionStatus: 'disconnected', message: 'Ready to start session' }
        },
    },
    extraReducers: (builder) => {
        builder
            // Start Session
            .addCase(startSession.pending, (state) => {
                state.sessionStatus = 'connecting'
                state.message = 'Starting session...'
                state.error = null
            })
            .addCase(startSession.fulfilled, (state, action) => {
                const { session_id, status, biometric_url } = action.payload
                state.sessionId = session_id

                if (status === 'biometric_required') {
                    state.sessionStatus = 'pending_biometric'
                    state.biometricUrl = biometric_url
                    state.message = 'Biometric authentication required. Click the link below.'
                } else if (status === 'authenticated') {
                    state.sessionStatus = 'authenticated'
                    state.message = 'Session started successfully!'
                }
            })
            .addCase(startSession.rejected, (state, action) => {
                state.sessionStatus = 'error'
                state.message = 'Error: ' + action.payload
                state.error = action.payload
                localStorage.removeItem('sessionId')
            })
            // Check Session Status
            .addCase(checkSessionStatus.pending, (state) => {
                state.sessionStatus = 'connecting'
            })
            .addCase(checkSessionStatus.fulfilled, (state, action) => {
                state.sessionId = action.payload.session_id
                state.sessionStatus = action.payload.status
                if (action.payload.status === 'authenticated') {
                    state.message = 'Session restored successfully'
                } else if (action.payload.status === 'pending_biometric') {
                    // We might need to ask user to restart authentication if URL is lost
                    state.message = 'Session pending biometric. Please restart if needed.'
                }
            })
            .addCase(checkSessionStatus.rejected, (state, action) => {
                state.sessionId = null
                state.sessionStatus = 'disconnected'
                state.message = 'Session expired or invalid'
                localStorage.removeItem('sessionId')
            })
            // Verify Biometric
            .addCase(verifyBiometric.pending, (state) => {
                state.message = 'Verifying biometric status...'
                state.error = null
            })
            .addCase(verifyBiometric.fulfilled, (state, action) => {
                state.sessionStatus = 'authenticated'
                state.message = 'Biometric authentication verified! Session active.'
                state.biometricUrl = null
            })
            .addCase(verifyBiometric.rejected, (state, action) => {
                state.message = 'Verification failed: ' + action.payload
                state.error = action.payload
            })
            // End Session
            .addCase(endSession.fulfilled, (state) => {
                state.sessionId = null
                state.sessionStatus = 'disconnected'
                state.biometricUrl = null
                state.message = 'Session ended successfully'
                state.error = null
            })
            .addCase(endSession.rejected, (state, action) => {
                state.sessionId = null
                state.sessionStatus = 'disconnected'
                state.message = 'Session ended (forced)'
            })
    },
})

export const { setSessionId, setSessionStatus, setBiometricUrl, setMessage, resetSession } = sessionSlice.actions

export default sessionSlice.reducer
