import { useState } from 'react';
import { Send, Trash2 } from 'lucide-react';
import { taskApi } from '../../api/task.api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/helpers';
import { formatRelativeTime } from '../../utils/formatDate';
import Avatar from '../ui/Avatar';

const CommentSection = ({ taskId, comments = [], onCommentAdded, onCommentDeleted }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [text, setText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    setIsSubmitting(true);
    try {
      const { data } = await taskApi.addComment(taskId, text.trim());
      onCommentAdded(data.data);
      setText('');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await taskApi.deleteComment(taskId, commentId);
      onCommentDeleted(commentId);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <Avatar user={user} size="sm" />
        <div className="flex flex-1 gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a comment…"
            className="input-field flex-1"
          />
          <button
            type="submit"
            disabled={isSubmitting || !text.trim()}
            className="btn-icon shrink-0 bg-ink-700 text-paper-50 hover:bg-ink-600 disabled:bg-ink-100 disabled:text-ink-300"
            aria-label="Post comment"
          >
            <Send size={15} />
          </button>
        </div>
      </form>

      <ul className="flex flex-col gap-3">
        {comments
          .slice()
          .reverse()
          .map((comment) => (
            <li key={comment._id} className="flex gap-2.5">
              <Avatar user={comment.author} size="sm" />
              <div className="min-w-0 flex-1 rounded-xl bg-paper-100 px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-ink-700">{comment.author?.name}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-ink-300">
                      {formatRelativeTime(comment.createdAt)}
                    </span>
                    {comment.author?._id === user?._id && (
                      <button
                        type="button"
                        onClick={() => handleDelete(comment._id)}
                        className="text-ink-200 hover:text-coral-500"
                        aria-label="Delete comment"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-0.5 text-sm text-ink-600 break-words">{comment.text}</p>
              </div>
            </li>
          ))}
        {comments.length === 0 && (
          <p className="py-4 text-center text-sm text-ink-300">No comments yet</p>
        )}
      </ul>
    </div>
  );
};

export default CommentSection;
