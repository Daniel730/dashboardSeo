import styles from '@/styles/dashboard.module.css';

interface Alert {
  id: string;
  message: string;
  severity: string;
  sentAt: string;
}

interface AlertsListProps {
  alerts: Alert[];
}

export function AlertsList({ alerts }: AlertsListProps) {
  if (alerts.length === 0) {
    return (
      <div className={styles.card}>
        <h3>Alertas Recentes</h3>
        <p style={{ fontSize: '1rem', color: '#666' }}>Nenhum alerta no momento.</p>
      </div>
    );
  }

  return (
    <div className={styles.card}>
      <h3>Alertas Recentes</h3>
      <ul className={styles.alertsList}>
        {alerts.map((alert) => (
          <li key={alert.id} className={styles.alertItem} data-severity={alert.severity}>
            <strong>[{alert.severity}]</strong> {alert.message}
            <span className={styles.alertDate}>
              {new Date(alert.sentAt).toLocaleDateString()}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
