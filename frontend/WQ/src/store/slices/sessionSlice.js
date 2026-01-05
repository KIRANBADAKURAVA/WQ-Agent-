import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

const initialState = {
    sessionId: null,
    sessionStatus: 'disconnected', // disconnected, connecting, biometric_pending, authenticated, error
    biometricUrl: null,
    message: 'Ready to start session',
    error: null,
}

export const startSession = createAsyncThunk(
    'session/startSession',
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.post('/api/session/start')
            if (response.data.success) {
                return response.data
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
            return sessionId
        } catch (error) {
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
            return initialState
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
                    state.sessionStatus = 'biometric_pending'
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
                // Even if API fails, we might want to clear local state or show error
                state.message = 'Error ending session: ' + action.payload
            })
    },
})

export const { setSessionId, setSessionStatus, setBiometricUrl, setMessage, resetSession } = sessionSlice.actions

export default sessionSlice.reducer
