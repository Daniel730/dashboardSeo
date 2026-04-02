import { Card, Title, Text, Badge } from '@tremor/react';
import { Brain, Tag, FileText, AlertCircle, Clock } from 'lucide-react';

interface AuditResultProps {
  audit: {
    status: 'PENDING' | 'COMPLETED' | 'FAILED';
    cotReasoning?: string;
    result?: {
      tags?: string[];
      description?: string;
      cot?: string;
    };
  };
}

export function AuditResult({ audit }: AuditResultProps) {
  if (audit.status === 'PENDING') {
    return (
      <Card>
        <div className="flex items-center gap-3 text-blue-600">
          <Clock className="h-5 w-5 animate-spin" />
          <Text className="font-medium">
            A analisar produto com IA (Chain of Thought)...
          </Text>
        </div>
      </Card>
    );
  }

  if (audit.status === 'FAILED') {
    return (
      <Card>
        <div className="flex items-center gap-2 text-red-600">
          <AlertCircle className="h-5 w-5" />
          <Text className="font-medium">Falha na auditoria. Tente novamente.</Text>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {audit.cotReasoning && (
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <Brain className="h-5 w-5 text-purple-500" />
            <Title>Raciocínio da IA</Title>
          </div>
          <Text className="text-gray-600 text-sm leading-relaxed">
            {audit.cotReasoning}
          </Text>
        </Card>
      )}

      {audit.result?.tags && audit.result.tags.length > 0 && (
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <Tag className="h-5 w-5 text-blue-500" />
            <Title>Tags Sugeridas</Title>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {audit.result.tags.map((tag) => (
              <Badge key={tag} color="blue">
                {tag}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      {audit.result?.description && (
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <FileText className="h-5 w-5 text-emerald-500" />
            <Title>Descrição Otimizada</Title>
          </div>
          <Text className="text-gray-600 text-sm leading-relaxed">
            {audit.result.description}
          </Text>
        </Card>
      )}
    </div>
  );
}
