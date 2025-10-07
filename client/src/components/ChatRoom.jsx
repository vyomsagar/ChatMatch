import React, { useState, useEffect, useRef } from 'react'

export default function ChatRoom({ socket, roomInfo, myName }) {
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const messagesRef = useRef(null)

  useEffect(() => {
    if (!socket) return
    socket.on('new_message', (msg) => setMessages(m => [...m, msg]))
    return () => socket.off('new_message')
  }, [socket])

  useEffect(() => {
    if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight
  }, [messages])

  function send() {
    if (!text.trim()) return
    socket.emit('send_message', { roomId: roomInfo.roomId, text })
    setText('')
  }

  return (
    <div className="chat-room bg-gray-400 h-[60%] w-[500px] rounded-lg flex flex-col shadow-md">
      <div className="chat-header p-4 border-b border-gray-300">
        Chatting as <b>{myName}</b>
      </div>
      <div className="chat-messages overflow-y-auto flex-1" ref={messagesRef}>
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.from === socket.id ? 'me' : 'them'}`}>
            <div className="meta">{m.username}</div>
            <div className="font-bold text-md">{m.text}</div>
          </div>
        ))}
      </div>

      <div className="chat-input p-4 border-t border-gray-300 flex gap-2">
        <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder="Type a message" className="flex-1 p-2 rounded-md border" />
        <button onClick={send} className="bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 transition">Send</button>
      </div>
    </div>
  )
}
