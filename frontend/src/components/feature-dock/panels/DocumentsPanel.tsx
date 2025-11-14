/**
 * Documents Panel
 */

'use client';

import { PanelProps } from '../types';
import { Card } from '../../ui/card';
import { Button } from '../../ui/button';
import { FileText, Download } from 'lucide-react';

export default function DocumentsPanel({ isActive }: PanelProps) {
  const documents = [
    { id: 1, name: 'Birth Certificate.pdf', size: '2.3 MB', date: '2024-01-15' },
    { id: 2, name: 'School Report.pdf', size: '1.8 MB', date: '2024-06-20' },
    { id: 3, name: 'Medical Records.pdf', size: '4.2 MB', date: '2024-03-10' },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Documents</h2>
      <div className="space-y-3">
        {documents.map(doc => (
          <Card key={doc.id} className="p-4 flex items-center gap-4">
            <div className="bg-blue-100 p-3 rounded">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <div className="font-medium">{doc.name}</div>
              <div className="text-sm text-muted-foreground">
                {doc.size} • {new Date(doc.date).toLocaleDateString()}
              </div>
            </div>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4" />
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
