import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useSelector } from 'react-redux'

function Chatbot() {
  const navigate = useNavigate()
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello! I'm your AI assistant. How can I help you today?", sender: 'bot' }
  ])
  const [inputValue, setInputValue] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)
  const { sessionId } = useSelector((state) => state.session)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!inputValue.trim()) return

    // Add user message
    const userMessage = {
      id: messages.length + 1,
      text: inputValue,
      sender: 'user'
    }
    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsTyping(true)

    // Simulate bot response
    // setTimeout(() => {
    //   const botMessage = {
    //     id: messages.length + 2,
    //     text: "I'm a demo chatbot. I received your message: " + inputValue,
    //     sender: 'bot'
    //   }
    //   setMessages(prev => [...prev, botMessage])
    //   setIsTyping(false)
    // }, 1000)

    try {
      const response = await axios.post('/chat', {
        message: inputValue,
        sessionId

      })
      console.log(response.data)
      const botMessage = {
        id: messages.length + 2,
        text: response.data.message,
        sender: 'bot'
      }
      setMessages(prev => [...prev, botMessage])
      setIsTyping(false)
    } catch (error) {
      console.error('Error fetching response:', error)
      setIsTyping(false)
      if (error.response && error.response.status === 404) {
        alert("Session expired. Please start a new session.")
        navigate('/')
      }
    }

  }

  return (
    <div className="app">
      <div className="chat-wrapper">
        <div className="chat-container">
          <header className="chat-header">
            <h2>🤖 AI Assistant</h2>
            <button className="btn btn-secondary" onClick={() => navigate('/')} style={{ padding: '8px 16px', minWidth: 'auto' }}>
              Exit
            </button>
          </header>

          <div className="chat-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`message-bubble ${msg.sender === 'user' ? 'user-message' : 'bot-message'}`}>
                {msg.text}
              </div>
            ))}
            {isTyping && (
              <div className="message-bubble bot-message" style={{ fontStyle: 'italic', color: '#888' }}>
                Typing...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form className="input-area" onSubmit={handleSendMessage}>
            <input
              type="text"
              className="chat-input"
              placeholder="Type your message..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <button type="submit" className="send-btn" disabled={!inputValue.trim()}>
              ➤
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Chatbot
