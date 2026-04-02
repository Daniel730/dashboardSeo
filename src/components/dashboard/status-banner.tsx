import { Callout } from '@tremor/react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface StatusBannerProps {
  lastSyncedAt: Date | null;
  isSyncing?: boolean;
}

export function StatusBanner({ lastSyncedAt, isSyncing }: StatusBannerProps) {
  if (isSyncing) {
    return (
      <Callout title="Sincronização em curso" icon={RefreshCw} color="blue">
        A sincronizar dados com o marketplace...
      </Callout>
    );
  }

  if (!lastSyncedAt) {
    return (
      <Callout title="Sem dados sincronizados" icon={AlertTriangle} color="yellow">
        Nenhum dado sincronizado ainda. Configure a sua loja para começar.
      </Callout>
    );
  }

  const hoursSinceSync =
    (Date.now() - new Date(lastSyncedAt).getTime()) / (1000 * 60 * 60);

  if (hoursSinceSync > 24) {
    return (
      <Callout title="Dados Desatualizados" icon={AlertTriangle} color="red">
        Última sincronização há mais de 24 horas. A tentar reconectar...
      </Callout>
    );
  }

  return null;
}
