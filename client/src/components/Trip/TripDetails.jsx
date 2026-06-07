import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { tripAPI } from '../../services/api';
import ExpenseForm from '../Expense/ExpenseForm';
import ExpenseList from '../Expense/ExpenseList';
import Settlement from '../Expense/Settlement';

export default function TripDetails() {
  const { tripId } = useParams();
  const [trip, setTrip] = useState(null);
  const [activeTab, setActiveTab] = useState('expenses');

  useEffect(() => {
    fetchTripDetails();
  }, [tripId]);

  const fetchTripDetails = async () => {
    try {
      const { data } = await tripAPI.getTripById(tripId);
      setTrip(data);
    } catch (error) {
      console.error('Error fetching trip:', error);
    }
  };

  if (!trip) return <div className="text-center py-12 text-xl">Loading...</div>;

  return (
    <div className="container mx-auto p-6">
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">{trip.name}</h1>
        <p className="text-gray-600 mb-3">{trip.description || 'No description'}</p>
        <p className="text-sm text-gray-500">👥 Members: {trip.members.map(m => m.name).join(', ')}</p>
      </div>

      <div className="flex gap-4 mb-6 border-b bg-gray-50 p-2 rounded-t-lg">
        <button
          onClick={() => setActiveTab('expenses')}
          className={`px-6 py-3 font-bold transition ${activeTab === 'expenses' ? 'border-b-4 border-blue-600 text-blue-600' : 'text-gray-600'}`}
        >
          💸 Expenses
        </button>
        <button
          onClick={() => setActiveTab('settlement')}
          className={`px-6 py-3 font-bold transition ${activeTab === 'settlement' ? 'border-b-4 border-blue-600 text-blue-600' : 'text-gray-600'}`}
        >
          🤝 Settlement
        </button>
      </div>

      {activeTab === 'expenses' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div><ExpenseForm tripId={tripId} members={trip.members} /></div>
          <div className="lg:col-span-2"><ExpenseList tripId={tripId} /></div>
        </div>
      )}

      {activeTab === 'settlement' && (
        <Settlement tripId={tripId} trip={trip} />
      )}
    </div>
  );
}