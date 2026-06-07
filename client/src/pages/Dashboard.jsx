import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { roomAPI } from '../../services/api';
import CreateRoom from '../Room/CreateRoom';

export default function Dashboard() {
  const [rooms, setRooms] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const { data } = await roomAPI.getAllRooms();
      setRooms(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching rooms:', error);
      setLoading(false);
    }
  };

  const handleRoomCreated = (newRoom) => {
    setRooms([newRoom, ...rooms]);
    setShowCreateModal(false);
  };

  if (loading) return <div className="text-center py-12">Loading...</div>;

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800">💰 My Expense Rooms</h1>
        <div className="flex gap-3">
          <Link
            to="/join-room"
            className="bg-purple-500 text-white px-6 py-3 rounded-lg hover:bg-purple-600 font-bold"
          >
            🚪 Join Room
          </Link>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 font-bold"
          >
            + Create Room
          </button>
        </div>
      </div>

      {showCreateModal && (
        <CreateRoom onClose={() => setShowCreateModal(false)} onRoomCreated={handleRoomCreated} />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms.map(room => (
          <Link key={room._id} to={`/room/${room.roomId}`}>
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl cursor-pointer transition border-l-4 border-blue-600">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-bold text-gray-800">{room.name}</h3>
                <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-bold">
                  {room.roomId}
                </span>
              </div>
              <p className="text-gray-600 mb-4 line-clamp-2">{room.description || 'No description'}</p>
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-500">👥 {room.members.length} Members</p>
                <p className="text-sm text-gray-500">💳 {room.expenses?.length || 0} Expenses</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {rooms.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg mb-4">No rooms yet. Create or join one to get started!</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-bold"
          >
            Create Your First Room
          </button>
        </div>
      )}
    </div>
  );
}