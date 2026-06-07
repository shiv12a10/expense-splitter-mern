import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { tripAPI } from '../../services/api';
import CreateTrip from './CreateTrip';

export default function TripList() {
  const [trips, setTrips] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      const { data } = await tripAPI.getAllTrips();
      setTrips(data);
    } catch (error) {
      console.error('Error fetching trips:', error);
    }
  };

  const handleTripCreated = (newTrip) => {
    setTrips([...trips, newTrip]);
    setShowCreateModal(false);
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800">My Trips</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 font-bold"
        >
          + New Trip
        </button>
      </div>

      {showCreateModal && (
        <CreateTrip onClose={() => setShowCreateModal(false)} onTripCreated={handleTripCreated} />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {trips.map(trip => (
          <Link key={trip._id} to={`/trip/${trip._id}`}>
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl cursor-pointer transition">
              <h3 className="text-xl font-bold mb-2 text-gray-800">{trip.name}</h3>
              <p className="text-gray-600 mb-4 line-clamp-2">{trip.description || 'No description'}</p>
              <p className="text-sm text-gray-500">👥 {trip.members.length} Members</p>
            </div>
          </Link>
        ))}
      </div>

      {trips.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg mb-4">No trips yet. Create one to get started!</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Create Your First Trip
          </button>
        </div>
      )}
    </div>
  );
}