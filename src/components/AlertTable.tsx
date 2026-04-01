import { Alert as AlertType } from '../utils/types';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { useAlertStore } from '../store/alertStore';

export function AlertTable() {
  const alerts = useAlertStore((state) => state.alerts);
  const updateAlertStatus = useAlertStore((state) => state.updateAlertStatus);

  // COMPLETE ✅
const getSeverityColor = (severity: string) => {
  switch (severity) {
    case 'critical': return 'bg-red-100 text-red-800';
    case 'warning': return 'bg-yellow-100 text-yellow-800';
    case 'suppressed': return 'bg-gray-100 text-gray-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-blue-100 text-blue-800';
      case 'acknowledged':
        return 'bg-purple-100 text-purple-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleStatusChange = async (alertId: number, currentStatus: string) => {
    try {
      if (currentStatus === 'open') {
        await updateAlertStatus(alertId, 'acknowledged');
      } else if (currentStatus === 'acknowledged') {
        await updateAlertStatus(alertId, 'resolved');
      }
    } catch (error) {
      console.error('Failed to update alert status:', error);
    }
  };

  return (
    <div className="w-full">
      <h2 className="text-lg font-semibold mb-4">Open Alerts</h2>
      
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Sensor</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {alerts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-gray-500 py-4">
                  No alerts
                </TableCell>
              </TableRow>
            ) : (
              alerts.map((alert) => (
                <TableRow key={alert.id}>
                  <TableCell className="font-mono text-sm">{alert.id}</TableCell>
                  <TableCell>Sensor {alert.sensor_id}</TableCell>
                  <TableCell>
                    <Badge className={getSeverityColor(alert.is_suppressed ? 'warning' : alert.severity)}>
                      {alert.is_suppressed ? 'Suppressed' : alert.severity}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(alert.status)}>
                      {alert.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {new Date(alert.created_at).toLocaleTimeString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {alert.status === 'open' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusChange(alert.id, alert.status)}
                        >
                          Acknowledge
                        </Button>
                      )}
                      {alert.status === 'acknowledged' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusChange(alert.id, alert.status)}
                        >
                          Resolve
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}