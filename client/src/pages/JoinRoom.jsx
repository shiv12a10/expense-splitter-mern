import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { roomAPI } from '../../services/api';

export default function JoinRoom() {
  const [roomId, setRoomId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      if (!roomId.trim()) {
        setError('Room ID is required');
        return;
      }

      setLoading(true);
      await roomAPI.joinRoom(roomId.toUpperCase());
      navigate(`/room/${roomId.toUpperCase()}`);
    } catch (error) {
      setError(error.response?.data?.message || 'Error joining room');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="bg-white p-8 rounded-lg shadow-xl w-96">
        <h2 className="text-3xl font-bold mb-2 text-center">🚪 Join Expense Room</h2>
        <p className="text-center text-gray-600 mb-6">Enter the room ID shared by the creator</p>
        
        {error && <div className="text-red-500 mb-4 text-sm bg-red-50 p-3 rounded text-center">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Enter Room ID (e.g., ABC123)"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value.toUpperCase())}
            className="w-full border-2 p-4 mb-6 rounded focus:outline-none focus:ring-2 focus:ring-blue-600 text-center text-2xl tracking-widest font-bold uppercase"
            required
            maxLength="6"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700 font-bold disabled:bg-gray-400"
          >
            {loading ? 'Joining...' : 'Join Room'}
          </button>
        </form>

        <p className="text-center text-gray-500 text-sm mt-6">
          Don't have a room ID? Ask the creator to share it with you.
        </p>
      </div>
    </div>
  );
}