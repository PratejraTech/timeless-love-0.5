/**
 * Gallery Panel
 */

'use client';

import { PanelProps } from '../types';
import { Card } from '../../ui/card';
import { Image, Heart } from 'lucide-react';

export default function GalleryPanel({ isActive }: PanelProps) {
  const images = Array.from({ length: 12 }, (_, i) => ({ id: i + 1 }));

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Gallery</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {images.map(img => (
          <Card key={img.id} className="aspect-square overflow-hidden group cursor-pointer">
            <div className="w-full h-full bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Heart className="w-8 h-8 text-purple-400" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
