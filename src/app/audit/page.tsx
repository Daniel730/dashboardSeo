'use client';

import { useState } from 'react';
import { Card, Title, Text } from '@tremor/react';
import { AuditForm } from '@/components/audit/audit-form';
import { AuditResult } from '@/components/audit/audit-result';

type AuditStatus = 'PENDING' | 'COMPLETED' | 'FAILED';

interface AuditData {
  status: AuditStatus;
  cotReasoning?: string;
  result?: { tags?: string[]; description?: string };
}

// Placeholder product — in production this comes from the user's connected marketplace
const DEMO_PRODUCT_ID = 'demo-product-id';

export default function AuditPage() {
  const [audit, setAudit] = useState<AuditData | null>(null);

  const handleAuditStarted = (auditId: string) => {
    setAudit({ status: 'PENDING' });

    const poll = async () => {
      try {
        const res = await fetch(`/api/audit?auditId=${auditId}`);
        if (!res.ok) return;
        const data: AuditData = await res.json();
        setAudit(data);
        if (data.status === 'PENDING') {
          setTimeout(poll, 2500);
        }
      } catch {
        setAudit({ status: 'FAILED' });
      }
    };

    setTimeout(poll, 2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <Title>Auditoria SEO</Title>
        <Text className="mt-1 text-gray-500">
          Analise os seus produtos com IA e Chain of Thought reasoning
        </Text>
      </div>

      <Card>
        <Title className="mb-4">Nova Auditoria</Title>
        <AuditForm productId={DEMO_PRODUCT_ID} onAuditStarted={handleAuditStarted} />
      </Card>

      {audit && <AuditResult audit={audit} />}
    </div>
  );
}
