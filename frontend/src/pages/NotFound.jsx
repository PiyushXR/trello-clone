import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

const NotFound = () => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper-100 px-6 text-center">
    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-ink-50 text-ink-400">
      <Compass size={30} />
    </div>
    <div>
      <p className="font-display text-6xl font-bold text-ink-200">404</p>
      <h1 className="mt-2 font-display text-xl font-semibold text-ink-800">
        This card fell off the board
      </h1>
      <p className="mt-1.5 text-sm text-ink-400">
        The page you're looking for doesn't exist or may have been moved.
      </p>
    </div>
    <Link to="/dashboard" className="btn-accent mt-2">
      Back to dashboard
    </Link>
  </div>
);

export default NotFound;
