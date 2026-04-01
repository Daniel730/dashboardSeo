import styles from '@/styles/dashboard.module.css';

interface StatusBannerProps {
  lastSyncedAt: Date | null;
  isSyncing?: boolean;
}

export function StatusBanner({ lastSyncedAt, isSyncing }: StatusBannerProps) {
  if (isSyncing) {
    return <div className={styles.bannerInfo}>Sincronizando dados agora...</div>;
  }

  if (!lastSyncedAt) {
    return <div className={styles.bannerWarning}>Nenhum dado sincronizado ainda.</div>;
  }

  const hoursSinceSync = (new Date().getTime() - lastSyncedAt.getTime()) / (1000 * 60 * 60);

  if (hoursSinceSync > 24) {
    return (
      <div className={styles.bannerWarning}>
        <strong>Dados Desatualizados:</strong> Última sincronização foi há mais de 24 horas. 
        Tentando reconectar...
      </div>
    );
  }

  return null;
}
