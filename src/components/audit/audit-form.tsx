'use client';

import { useState } from 'react';
import styles from '@/styles/audit.module.css';

interface AuditFormProps {
  productId: string;
  onAuditStarted: (auditId: string) => void;
}

export function AuditForm({ productId, onAuditStarted }: AuditFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRequestAudit = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, type: 'SEO' }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Falha ao solicitar auditoria');
      }

      onAuditStarted(data.auditId);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.formContainer}>
      <button 
        onClick={handleRequestAudit} 
        disabled={loading}
        className={styles.button}
      >
        {loading ? 'Solicitando...' : 'Nova Auditoria SEO'}
      </button>
      {error && <p className={styles.errorText}>{error}</p>}
    </div>
  );
}
