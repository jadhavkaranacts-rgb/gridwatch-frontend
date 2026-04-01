import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { sensorsAPI } from '../services/api';
import { Sensor, Reading, Anomaly, Alert } from '../utils/types';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

export default function SensorDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [sensor, setSensor] = useState<Sensor | null>(null);
  const [readings, setReadings] = useState<Reading[]>([]);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const sensorId = parseInt(id || '0');
        
        const [sensorData, readingsData, anomaliesData] = await Promise.all([
          sensorsAPI.getSensor(sensorId),
          sensorsAPI.getSensorReadings(sensorId),
          sensorsAPI.getSensorAnomalies(sensorId),
        ]);

        setSensor(sensorData);
        setReadings(readingsData);
        setAnomalies(anomaliesData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 py-8">
          <p className="text-gray-600">Loading sensor details...</p>
        </main>
      </div>
    );
  }

  if (error || !sensor) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 py-8">
          <p className="text-red-600">Error: {error || 'Sensor not found'}</p>
          <Button onClick={() => navigate('/dashboard')} className="mt-4">
            Back to Dashboard
          </Button>
        </main>
      </div>
    );
  }

  const statusColors = {
    healthy: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    critical: 'bg-red-100 text-red-800',
    silent: 'bg-gray-100 text-gray-800',
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button onClick={() => navigate('/dashboard')} variant="outline" className="mb-4">
            ← Back
          </Button>
          
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold">{sensor.name}</h2>
              <p className="text-gray-600">Sensor ID: {sensor.id}</p>
            </div>
            
            <Badge className={statusColors[sensor.status]}>
              {sensor.status.toUpperCase()}
            </Badge>
          </div>
        </div>

        {/* Readings Section */}
        <Card className="mb-8 p-6">
          <h3 className="text-xl font-semibold mb-4">Recent Readings</h3>
          
          {readings.length === 0 ? (
            <p className="text-gray-600">No readings available</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b">
                  <tr>
                    <th className="text-left py-2">Timestamp</th>
                    <th className="text-left py-2">Voltage</th>
                    <th className="text-left py-2">Current</th>
                    <th className="text-left py-2">Temperature</th>
                  </tr>
                </thead>
                <tbody>
                  {readings.slice(0, 10).map((reading) => (
                    <tr key={reading.id} className="border-b">
                      <td className="py-2">{new Date(reading.timestamp).toLocaleTimeString()}</td>
                      <td className="py-2">{reading.voltage.toFixed(2)}V</td>
                      <td className="py-2">{reading.current.toFixed(2)}A</td>
                      <td className="py-2">{reading.temperature.toFixed(2)}°C</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Anomalies Section */}
        <Card className="p-6">
          <h3 className="text-xl font-semibold mb-4">Triggered Anomalies</h3>
          
          {anomalies.length === 0 ? (
            <p className="text-gray-600">No anomalies detected</p>
          ) : (
            <div className="space-y-3">
              {anomalies.map((anomaly) => (
                <div key={anomaly.id} className="border rounded p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Rule {anomaly.rule_type}</p>
                      <p className="text-sm text-gray-600">{anomaly.message}</p>
                    </div>
                    <Badge className={anomaly.severity === 'critical' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}>
                      {anomaly.severity}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {new Date(anomaly.created_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}