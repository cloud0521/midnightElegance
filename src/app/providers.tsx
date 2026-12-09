import type { ReactNode } from 'react';
import { WeddingExperienceProvider } from '../contexts/WeddingExperienceContext';
import type { WeddingExperience } from '../types/wedding';

export function AppProviders({ experience, children }: { experience: WeddingExperience; children: ReactNode }) {
  return <WeddingExperienceProvider experience={experience}>{children}</WeddingExperienceProvider>;
}
