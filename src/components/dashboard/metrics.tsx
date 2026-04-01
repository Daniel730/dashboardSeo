import styles from '@/styles/dashboard.module.css';

interface MetricsGridProps {
  visits: number;
  impressions: number;
  conversionRate: number;
}

export function MetricsGrid({ visits, impressions, conversionRate }: MetricsGridProps) {
  return (
    <div className={styles.grid}>
      <div className={styles.card}>
        <h3>Visitas</h3>
        <p>{visits}</p>
      </div>
      <div className={styles.card}>
        <h3>Impressões</h3>
        <p>{impressions}</p>
      </div>
      <div className={styles.card}>
        <h3>Taxa de Conversão</h3>
        <p>{(conversionRate * 100).toFixed(0)}%</p>
      </div>
    </div>
  );
}
