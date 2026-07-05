import { Link } from 'react-router-dom';
import { Layers } from 'lucide-react';

const BoardCard = ({ board }) => (
  <Link
    to={`/boards/${board._id}`}
    className="group relative flex h-32 flex-col justify-between overflow-hidden rounded-xl p-4 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:shadow-card-hover"
    style={{ backgroundColor: board.background || '#252c56' }}
  >
    <div className="absolute inset-0 bg-ink-900/10 transition-colors group-hover:bg-ink-900/0" />
    <h3 className="relative font-display text-base font-semibold text-white drop-shadow-sm line-clamp-2">
      {board.title}
    </h3>
    <div className="relative flex items-center gap-1.5 text-xs font-medium text-white/80">
      <Layers size={13} />
      Board
    </div>
  </Link>
);

export default BoardCard;
