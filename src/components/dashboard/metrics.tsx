import { Card, Metric, Text, Flex, Grid } from '@tremor/react';
import { Eye, MousePointer, TrendingUp } from 'lucide-react';

interface MetricsGridProps {
  visits: number;
  impressions: number;
  conversionRate: number;
}

export function MetricsGrid({ visits, impressions, conversionRate }: MetricsGridProps) {
  const metrics = [
    {
      label: 'Visitas',
      value: visits.toLocaleString('pt-PT'),
      icon: MousePointer,
      color: 'text-blue-500',
      decoration: 'blue' as const,
    },
    {
      label: 'Impressões',
      value: impressions.toLocaleString('pt-PT'),
      icon: Eye,
      color: 'text-indigo-500',
      decoration: 'indigo' as const,
    },
    {
      label: 'Taxa de Conversão',
      value: `${(conversionRate * 100).toFixed(1)}%`,
      icon: TrendingUp,
      color: 'text-emerald-500',
      decoration: 'emerald' as const,
    },
  ];

  return (
    <Grid numItemsMd={3} className="gap-4">
      {metrics.map(({ label, value, icon: Icon, color, decoration }) => (
        <Card key={label} decoration="top" decorationColor={decoration}>
          <Flex justifyContent="between" alignItems="start">
            <div>
              <Text>{label}</Text>
              <Metric className="mt-1">{value}</Metric>
            </div>
            <Icon className={`h-6 w-6 ${color}`} />
          </Flex>
        </Card>
      ))}
    </Grid>
  );
}
