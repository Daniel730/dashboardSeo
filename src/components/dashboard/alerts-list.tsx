import {
  Card,
  Title,
  Text,
  Badge,
  Table,
  TableHead,
  TableHeaderCell,
  TableBody,
  TableRow,
  TableCell,
} from '@tremor/react';

interface Alert {
  id: string;
  message: string;
  severity: string;
  sentAt: string;
}

type TremorColor = 'red' | 'yellow' | 'blue' | 'gray';

function severityColor(severity: string): TremorColor {
  if (severity === 'CRITICAL') return 'red';
  if (severity === 'MEDIUM') return 'yellow';
  return 'blue';
}

export function AlertsList({ alerts }: { alerts: Alert[] }) {
  return (
    <Card>
      <Title>Alertas Recentes</Title>
      {alerts.length === 0 ? (
        <Text className="mt-4 text-gray-400">Nenhum alerta no momento.</Text>
      ) : (
        <Table className="mt-4">
          <TableHead>
            <TableRow>
              <TableHeaderCell>Severidade</TableHeaderCell>
              <TableHeaderCell>Mensagem</TableHeaderCell>
              <TableHeaderCell>Data</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {alerts.map((alert) => (
              <TableRow key={alert.id}>
                <TableCell>
                  <Badge color={severityColor(alert.severity)}>{alert.severity}</Badge>
                </TableCell>
                <TableCell>{alert.message}</TableCell>
                <TableCell className="text-gray-500 text-sm">
                  {new Date(alert.sentAt).toLocaleDateString('pt-PT')}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}
