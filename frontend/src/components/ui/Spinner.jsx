import { Loader2 } from 'lucide-react';

const SIZES = { sm: 16, md: 24, lg: 36 };

const Spinner = ({ size = 'md', className = '' }) => (
  <Loader2 size={SIZES[size] || 24} className={`animate-spin text-ink-400 ${className}`} />
);

export const FullPageSpinner = ({ label = 'Loading…' }) => (
  <div className="flex h-full min-h-[50vh] w-full flex-col items-center justify-center gap-3 text-ink-400">
    <Spinner size="lg" />
    <p className="text-sm font-medium">{label}</p>
  </div>
);

export default Spinner;
