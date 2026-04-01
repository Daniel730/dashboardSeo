import styles from '@/styles/audit.module.css';

interface AuditResultProps {
  audit: {
    status: 'PENDING' | 'COMPLETED' | 'FAILED';
    cotReasoning?: string;
    result?: any;
  };
}

export function AuditResult({ audit }: AuditResultProps) {
  if (audit.status === 'PENDING') {
    return <div className={styles.loading}>Analisando produto com IA (CoT)...</div>;
  }

  if (audit.status === 'FAILED') {
    return <div className={styles.error}>Falha na auditoria. Tente novamente.</div>;
  }

  return (
    <div className={styles.resultContainer}>
      <section className={styles.reasoning}>
        <h3>Raciocínio da IA</h3>
        <p>{audit.cotReasoning}</p>
      </section>

      <section className={styles.recommendations}>
        <h3>Sugestões de Otimização</h3>
        {audit.result?.tags && (
          <div className={styles.tags}>
            <strong>Novas Tags:</strong>
            <ul>
              {audit.result.tags.map((tag: string) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </div>
        )}
        {audit.result?.description && (
          <div className={styles.description}>
            <strong>Descrição Otimizada:</strong>
            <p>{audit.result.description}</p>
          </div>
        )}
      </section>
    </div>
  );
}
