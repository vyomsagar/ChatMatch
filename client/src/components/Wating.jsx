import React from 'react'

export default function Waiting({ socket, myName }) {
  function cancel() {
    if (socket) socket.disconnect()
    window.location.reload()
  }

  return (
    <div className="bg-gray-400 h-[30%] w-[400px] rounded-lg flex flex-col items-center justify-center gap-4 text-xl shadow-md p-4">
      <p>Hi <b>{myName}</b> — waiting for someone to connect...</p>
      <button className='mt-4 bg-red-600 text-white p-2 rounded-md hover:bg-red-700 transition' onClick={cancel}>Cancel</button>
    </div>
  )
}
