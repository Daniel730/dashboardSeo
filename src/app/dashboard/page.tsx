import { aggregateTrafficData } from '@/services/traffic';
import { MetricsGrid } from '@/components/dashboard/metrics';
import { AlertsList } from '@/components/dashboard/alerts-list';
import styles from '@/styles/dashboard.module.css';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const userId = 'placeholder-user-id';
  const data = await aggregateTrafficData(userId);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Dashboard SEO</h1>
        <p>Visão geral da sua loja</p>
      </header>

      <main className={styles.content}>
        <MetricsGrid 
          visits={data.traffic.visits} 
          impressions={data.traffic.impressions} 
          conversionRate={data.traffic.conversionRate} 
        />

        <AlertsList alerts={data.alerts} />
      </main>
    </div>
  );
}
