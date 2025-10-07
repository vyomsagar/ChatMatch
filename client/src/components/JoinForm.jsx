import React, { useState } from 'react'

export default function JoinForm({ socket }) {
  const [username, setUsername] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('') // empty by default

  function handleSubmit(e) {
    e.preventDefault()
    if (!socket) return alert('Connecting to server...')
    if (!age || !gender) return alert('Please fill out all fields')
    socket.emit('join_queue', { username, age, gender })
  }

  return (
    <div className='h-[60%] w-[500px] bg-gray-400 rounded-lg flex items-center justify-center text-xl shadow-md'>
      <form className="flex flex-col gap-4 p-6 w-full" onSubmit={handleSubmit}>
        
        <label className="flex flex-col gap-1">
          Nickname
          <input
            className='p-2 rounded-md border w-full'
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="Enter Your Name...."
            required
          />
        </label>

        <label className="flex flex-col gap-1">
          Your Age
          <input
            type="number"
            min={13}
            max={120}
            className='p-2 rounded-md border w-full'
            value={age}
            onChange={e => setAge(e.target.value)}
            placeholder="Enter Your Age..."
            required
          />
        </label>

        <label className="flex flex-col gap-1">
          Gender
          <select
            className='p-2 rounded-md border w-full bg-gray-400'
            value={gender}
            onChange={e => setGender(e.target.value)}
            required
          >
            <option value="" disabled>Select Your Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </label>

        <button
          type="submit"
          className='bg-green-600 text-white p-3 rounded-md mt-6 hover:bg-green-700 transition w-full'
        >
          Start Chat
        </button>
      </form>
    </div>
  )
}
