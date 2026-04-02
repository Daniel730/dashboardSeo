import { aggregateTrafficData } from '@/services/traffic';
import { MetricsGrid } from '@/components/dashboard/metrics';
import { AlertsList } from '@/components/dashboard/alerts-list';
import { getDemoUserId } from '@/lib/demo';
import { Title, Text, Callout } from '@tremor/react';
import { AlertTriangle } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const userId = await getDemoUserId();

  if (!userId) {
    return (
      <div className="space-y-6">
        <div>
          <Title>Dashboard SEO</Title>
          <Text className="mt-1 text-gray-500">Visão geral da sua performance nas lojas</Text>
        </div>
        <Callout title="Setup necessário" icon={AlertTriangle} color="yellow">
          Base de dados não inicializada. Execute <code className="font-mono text-sm">npm run db:seed</code> para criar os dados de demonstração.
        </Callout>
      </div>
    );
  }

  let data;
  try {
    data = await aggregateTrafficData(userId);
  } catch {
    return (
      <div className="space-y-6">
        <div>
          <Title>Dashboard SEO</Title>
          <Text className="mt-1 text-gray-500">Visão geral da sua performance nas lojas</Text>
        </div>
        <Callout title="Sem ligação à base de dados" icon={AlertTriangle} color="red">
          Não foi possível carregar os dados. Verifique se a base de dados está em execução.
        </Callout>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Title>Dashboard SEO</Title>
        <Text className="mt-1 text-gray-500">Visão geral da sua performance nas lojas</Text>
      </div>

      <MetricsGrid
        visits={data.traffic.visits}
        impressions={data.traffic.impressions}
        conversionRate={data.traffic.conversionRate}
      />

      <AlertsList alerts={data.alerts} />
    </div>
  );
}
