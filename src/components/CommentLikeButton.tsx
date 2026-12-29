import React, { useState } from 'react';
import { ThumbsUp } from 'lucide-react';

interface CommentLikeButtonProps {
  initialLikes?: number;
}

export const CommentLikeButton: React.FC<CommentLikeButtonProps> = ({ initialLikes = 0 }) => {
  const [likes, setLikes] = useState(initialLikes);
  const [isLiked, setIsLiked] = useState(false);

  const handleLike = () => {
    if (isLiked) {
      setLikes(likes - 1);
      setIsLiked(false);
    } else {
      setLikes(likes + 1);
      setIsLiked(true);
    }
  };

  return (
    <button
      onClick={handleLike}
      className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-base sm:text-lg font-medium hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors ${
        isLiked ? 'text-blue-600 dark:text-blue-400' : 'text-zinc-500 dark:text-zinc-400'
      }`}
    >
      <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
      {likes > 0 && <span>{likes.toLocaleString()}</span>}
    </button>
  );
};
