'use client';

import { useState } from 'react';
import { Button, Select, SelectItem, Text, Callout } from '@tremor/react';
import { Wand2, AlertCircle } from 'lucide-react';

interface AuditFormProps {
  productId: string;
  onAuditStarted: (auditId: string) => void;
}

export function AuditForm({ productId, onAuditStarted }: AuditFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [auditType, setAuditType] = useState('SEO');

  const handleRequestAudit = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, type: auditType }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Falha ao solicitar auditoria');
      }
      onAuditStarted(data.auditId);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <Callout title="Erro na auditoria" icon={AlertCircle} color="red">
          {error}
        </Callout>
      )}
      <div className="flex items-end gap-3">
        <div className="w-48">
          <Text className="mb-1.5 font-medium text-gray-700">Tipo de Auditoria</Text>
          <Select value={auditType} onValueChange={setAuditType}>
            <SelectItem value="SEO">SEO</SelectItem>
            <SelectItem value="PRICING">Preços</SelectItem>
            <SelectItem value="COMPETITOR">Concorrência</SelectItem>
          </Select>
        </div>
        <Button icon={Wand2} loading={loading} onClick={handleRequestAudit} color="blue">
          Iniciar Auditoria
        </Button>
      </div>
    </div>
  );
}
