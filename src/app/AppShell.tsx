import type { ReactNode } from 'react';
import { sampleWedding } from '../data/wedding';
import { AppProviders } from './providers';

export function AppShell({ children }: { children: ReactNode }) {
  return <AppProviders experience={sampleWedding}>{children}</AppProviders>;
}
