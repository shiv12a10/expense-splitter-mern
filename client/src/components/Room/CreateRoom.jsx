import React, { useState } from 'react';
import { roomAPI } from '../../services/api';

export default function CreateRoom({ onClose, onRoomCreated }) {
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      if (!formData.name.trim()) {
        setError('Room name is required');
        return;
      }

      setLoading(true);
      const { data } = await roomAPI.createRoom(formData);
      onRoomCreated(data.room);
    } catch (error) {
      setError(error.response?.data?.message || 'Error creating room');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-lg shadow-xl w-96">
        <h2 className="text-2xl font-bold mb-6">🏠 Create New Room</h2>
        {error && <div className="text-red-500 mb-4 text-sm bg-red-50 p-3 rounded">{error}</div>}
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Room Name (e.g., Goa Trip)"
            value={formData.name}
            onChange={handleChange}
            className="w-full border p-3 mb-4 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
            required
          />
          <textarea
            name="description"
            placeholder="Description (optional)"
            value={formData.description}
            onChange={handleChange}
            className="w-full border p-3 mb-4 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
            rows="4"
          />
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-3 rounded hover:bg-blue-700 font-bold disabled:bg-gray-400"
            >
              {loading ? 'Creating...' : 'Create Room'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-500 text-white py-3 rounded hover:bg-gray-600 font-bold"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}