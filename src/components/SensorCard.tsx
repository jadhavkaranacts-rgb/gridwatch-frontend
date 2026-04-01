import { useNavigate } from 'react-router-dom';
import { Sensor } from '../utils/types';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

interface SensorCardProps {
  sensor: Sensor;
   viewMode?: 'grid' | 'list'; 
}

export function SensorCard({ sensor }: SensorCardProps) {
  const navigate = useNavigate();

  const statusColors = {
    healthy: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    critical: 'bg-red-100 text-red-800',
    silent: 'bg-gray-100 text-gray-800',
  };

  const statusIndicators = {
    healthy: '🟢',
    warning: '🟡',
    critical: '🔴',
    silent: '⚫',
  };

  return (
    <Card
      className="p-4 cursor-pointer hover:shadow-lg transition-shadow"
      onClick={() => navigate(`/sensors/${sensor.id}`)}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-lg">{sensor.name}</h3>
          <p className="text-sm text-gray-500">ID: {sensor.id}</p>
        </div>
        <span className="text-2xl">{statusIndicators[sensor.status]}</span>
      </div>

      <div className="space-y-2">
        <Badge className={statusColors[sensor.status]}>
          {/* {sensor.status.charAt(0).toUpperCase() + sensor.status.slice(1)} */}
        </Badge>

        {sensor.last_reading_time && (
          <p className="text-xs text-gray-600">
            Last reading: {new Date(sensor.last_reading_time).toLocaleTimeString()}
          </p>
        )}
      </div>
    </Card>
  );
}