import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { formatTimestamp, type Post } from '../lib/posts';

interface PostDetailModalProps {
  post: Post;
  postNumber: number;
  onClose: () => void;
}

export function PostDetailModal({ post, postNumber, onClose }: PostDetailModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1C1B18]/40 backdrop-blur-[2px]"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="post-detail-title"
        onClick={(e) => e.stopPropagation()}
        className="animate-card-enter w-full max-w-2xl max-h-[85vh] bg-white border border-[#E5E4DE] rounded-2xl flex flex-col overflow-hidden"
      >
        <div className="px-5 sm:px-7 pt-5 sm:pt-6 pb-5 border-b border-[#F0EFE9] flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2
              id="post-detail-title"
              className="text-xl sm:text-[22px] font-semibold tracking-tight leading-[1.35] text-[#1C1B18] break-words"
              style={{ textWrap: 'balance' }}
            >
              {post.title}
            </h2>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#6B6960]">
              <span className="font-mono tabular-nums">No. {postNumber}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#3A3832]">{post.name}</span>
              <span aria-hidden="true">·</span>
              <time
                dateTime={post.createdAt.toISOString()}
                className="font-mono tabular-nums"
              >
                {formatTimestamp(post.createdAt)}
              </time>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="상세 보기 닫기"
            className="inline-flex items-center justify-center w-10 h-10 -mr-1.5 -mt-1 text-[#6B6960] hover:text-[#1C1B18] hover:bg-[#F3F2EC] rounded-xl transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88628]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 sm:px-7 py-6 overflow-y-auto flex-1">
          <p className="text-[15px] leading-[1.8] text-[#1C1B18] whitespace-pre-wrap break-words">
            {post.content}
          </p>
        </div>

        <div className="px-5 sm:px-7 py-4 border-t border-[#F0EFE9] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center min-h-[42px] px-5 py-2 text-sm font-medium text-white bg-[#1C1B18] rounded-xl hover:bg-[#32302B] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88628]"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
