import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import { useAlertStore } from '../store/alertStore';
import { sensorsAPI } from '../services/api';
import { Sensor } from '../utils/types';
import { Navbar } from '../components/Navbar';
import { SensorCard } from '../components/SensorCard';
import { AlertTable } from '../components/AlertTable';
import { Button } from '../components/ui/button';

export default function Dashboard() {
  const user = useAuthStore((state) => state.user);
  const fetchAlerts = useAlertStore((state) => state.fetchAlerts);

  const [sensors, setSensors] = useState<Sensor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [socket, setSocket] = useState<Socket | null>(null);

  // 1️⃣ Load initial sensors and alerts
  useEffect(() => {
    const loadData = async () => {
      try {
        const sensorsData = await sensorsAPI.getSensors(
          user?.role === 'operator' ? user?.zone_id ?? undefined : undefined
        );
        setSensors(sensorsData);

        await fetchAlerts();
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user]);

  // 2️⃣ Setup Socket.IO for live sensor updates
  useEffect(() => {
    if (!user) return;

    // Connect to Socket.IO server
    const newSocket = io('http://localhost:3000', {
      query: { zone_id: user.zone_id, role: user.role },
    });
    setSocket(newSocket);

    // Listen for live sensor updates
    newSocket.on('sensor_updated', (updatedSensor: Sensor) => {
      setSensors((prevSensors) =>
        prevSensors.map((s) =>
          s.id === updatedSensor.id ? { ...s, ...updatedSensor } : s
        )
      );
    });

    // Cleanup on unmount
    return () => {
      newSocket.disconnect();
      setSocket(null);
    };
  }, [user]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Sensors</h2>
          <p className="text-gray-600">
            {user?.role === 'supervisor'
              ? 'Viewing all zones'
              : `Zone ${user?.zone_id}`}
          </p>
        </div>

        {/* Controls */}
        <div className="mb-6 flex gap-2">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            onClick={() => setViewMode('grid')}
          >
            Grid View
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            onClick={() => setViewMode('list')}
          >
            List View
          </Button>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading sensors...</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sensors.map((sensor) => (
              <SensorCard key={sensor.id} sensor={sensor} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {sensors.map((sensor) => (
              <SensorCard key={sensor.id} sensor={sensor} viewMode="list" />
            ))}
          </div>
        )}

        {/* Alerts Section */}
        <div className="mt-12 bg-white p-6 rounded-lg shadow">
          <AlertTable />
        </div>
      </main>
    </div>
  );
}