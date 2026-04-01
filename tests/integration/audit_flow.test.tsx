import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuditResult } from '@/components/audit/audit-result';

describe('Audit Flow Integration', () => {
  it('displays the audit results when completed', async () => {
    const mockAudit = {
      status: 'COMPLETED',
      cotReasoning: 'I reasoned that...',
      result: {
        tags: ['handmade', 'ceramic'],
        description: 'New optimized description',
      },
    };

    render(<AuditResult audit={mockAudit as any} />);

    expect(screen.getByText('I reasoned that...')).toBeDefined();
    expect(screen.getByText('handmade')).toBeDefined();
    expect(screen.getByText('New optimized description')).toBeDefined();
  });

  it('displays pending state', () => {
    const mockAudit = { status: 'PENDING' };
    render(<AuditResult audit={mockAudit as any} />);
    expect(screen.getByText(/Analisando/)).toBeDefined();
  });
});
