import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { checkSessionStatus } from './store/slices/sessionSlice'
import Home from './pages/Home'
import Chatbot from './pages/Chatbot'
import './App.css'

function App() {
  const dispatch = useDispatch()
  const { sessionId } = useSelector((state) => state.session)

  useEffect(() => {
    if (sessionId) {
      dispatch(checkSessionStatus(sessionId))
    }
  }, [dispatch, sessionId])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/chatbot" element={<Chatbot />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App