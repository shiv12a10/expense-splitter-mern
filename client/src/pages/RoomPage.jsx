import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { roomAPI, expenseAPI } from '../../services/api';
import ExpenseForm from '../Expense/ExpenseForm';
import ExpenseList from '../Expense/ExpenseList';
import Settlement from '../Expense/Settlement';

export default function RoomPage() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [activeTab, setActiveTab] = useState('expenses');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchRoomDetails();
    const interval = setInterval(fetchRoomDetails, 3000);
    return () => clearInterval(interval);
  }, [roomId]);

  const fetchRoomDetails = async () => {
    try {
      const { data } = await roomAPI.getRoomById(roomId);
      setRoom(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching room:', error);
      if (error.response?.status === 403) {
        navigate('/');
      }
      setLoading(false);
    }
  };

  const copyRoomId = () => {
    navigator.clipboard.writeText(room.roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLeaveRoom = async () => {
    if (window.confirm('Are you sure you want to leave this room?')) {
      try {
        await roomAPI.leaveRoom(roomId);
        navigate('/');
      } catch (error) {
        console.error('Error leaving room:', error);
      }
    }
  };

  if (loading) return <div className="text-center py-12 text-xl">Loading room...</div>;
  if (!room) return <div className="text-center py-12 text-xl">Room not found</div>;

  return (
    <div className="container mx-auto p-6">
      {/* Room Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 rounded-lg shadow-md mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold mb-2">{room.name}</h1>
            <p className="text-blue-100 mb-4">{room.description || 'Shared expense tracker'}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-blue-100 mb-2">Room ID:</p>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold tracking-wider bg-white/20 px-4 py-2 rounded">{room.roomId}</span>
              <button
                onClick={copyRoomId}
                className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded font-bold transition"
              >
                {copied ? '✓ Copied' : '📋 Copy'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Members and Actions */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6 flex justify-between items-center">
        <div>
          <p className="text-gray-600 mb-2">👥 Members ({room.members.length})</p>
          <div className="flex gap-2 flex-wrap">
            {room.members.map(member => (
              <span key={member.userId._id} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                {member.userId.name}
              </span>
            ))}
          </div>
        </div>
        <button
          onClick={handleLeaveRoom}
          className="bg-red-500 text-white px-6 py-2 rounded hover:bg-red-600 font-bold"
        >
          Leave Room
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b bg-gray-50 p-2 rounded-t-lg">
        <button
          onClick={() => setActiveTab('expenses')}
          className={`px-6 py-3 font-bold transition ${
            activeTab === 'expenses' ? 'border-b-4 border-blue-600 text-blue-600' : 'text-gray-600'
          }`}
        >
          💳 Expenses
        </button>
        <button
          onClick={() => setActiveTab('settlement')}
          className={`px-6 py-3 font-bold transition ${
            activeTab === 'settlement' ? 'border-b-4 border-blue-600 text-blue-600' : 'text-gray-600'
          }`}
        >
          🤝 Settlement
        </button>
      </div>

      {/* Content */}
      {activeTab === 'expenses' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div>
            <ExpenseForm roomId={roomId} members={room.members.map(m => m.userId)} onExpenseAdded={fetchRoomDetails} />
          </div>
          <div className="lg:col-span-2">
            <ExpenseList roomId={roomId} />
          </div>
        </div>
      )}

      {activeTab === 'settlement' && (
        <Settlement roomId={roomId} members={room.members.map(m => m.userId)} />
      )}
    </div>
  );
}