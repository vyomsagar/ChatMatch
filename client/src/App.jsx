import React, { useState, useEffect } from 'react'
import io from 'socket.io-client'
import JoinForm from './components/JoinForm.jsx'
import Waiting from './components/Wating.jsx'
import ChatRoom from './components/ChatRoom.jsx'

const SERVER = import.meta.env.VITE_SERVER_URL || 'https://chatmatch.onrender.com'


export default function App() {
  const [socket, setSocket] = useState(null)
  const [state, setState] = useState('join')
  const [roomInfo, setRoomInfo] = useState(null)
  const [myName, setMyName] = useState('')

  useEffect(() => {
    const s = io(SERVER)
    setSocket(s)
    return () => s.disconnect()
  }, [])

  useEffect(() => {
    if (!socket) return
    socket.on('status', (st) => { if (st.state === 'waiting') setState('waiting') })
    socket.on('assigned_name', (n) => setMyName(n))
    socket.on('matched', (data) => { setRoomInfo(data); setState('chat') })
    socket.on('partner_left', () => { alert('Partner left the chat'); setState('join'); setRoomInfo(null) })

    return () => {
      socket.off('status')
      socket.off('matched')
      socket.off('partner_left')
      socket.off('assigned_name')
    }
  }, [socket])

  return (
    <div className="w-full h-screen flex flex-col items-center justify-center gap-4 bg-gray-100 text-white p-4">
      <h1 className='text-black text-2xl font-bold'>ChatMatch</h1>
      {state === 'join' && <JoinForm socket={socket} />}
      {state === 'waiting' && <Waiting socket={socket} myName={myName} />}
      {state === 'chat' && <ChatRoom socket={socket} roomInfo={roomInfo} myName={myName} />}
    </div>
  )
}
