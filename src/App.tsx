import { useEffect, useRef, useState } from 'react';
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import { AlertCircle, CheckCircle2, PenLine, RotateCw } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GamjadoriMark } from './components/GamjadoriMark';
import { PostDetailModal } from './components/PostDetailModal';
import { PostWriteView } from './components/PostWriteView';
import { buildFirestoreErrorInfo, db, OperationType } from './firebase';
import {
  formatTimestamp,
  POSTS_COLLECTION,
  POSTS_LIST_LIMIT,
  type Post,
  type PostDocument,
} from './lib/posts';

type SelectedPost = {
  post: Post;
  postNumber: number;
};

function BoardApp() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const [isWriting, setIsWriting] = useState(false);
  const [selectedPost, setSelectedPost] = useState<SelectedPost | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setLoadError(null);

    const postsQuery = query(
      collection(db, POSTS_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(POSTS_LIST_LIMIT),
    );

    const unsubscribe = onSnapshot(
      postsQuery,
      (snapshot) => {
        const nextPosts: Post[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data({ serverTimestamps: 'estimate' }) as PostDocument;
          const createdAt =
            data.createdAt && typeof data.createdAt.toDate === 'function'
              ? data.createdAt.toDate()
              : new Date();

          return {
            id: docSnap.id,
            title: typeof data.title === 'string' ? data.title : '',
            name: typeof data.name === 'string' ? data.name : '',
            content: typeof data.content === 'string' ? data.content : '',
            createdAt,
          };
        });

        setPosts(nextPosts);
        setIsLoading(false);
      },
      (error) => {
        const errInfo = buildFirestoreErrorInfo(
          error,
          OperationType.LIST,
          POSTS_COLLECTION,
        );
        console.error('Firestore Error: ', JSON.stringify(errInfo));
        setLoadError('게시글을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.');
        setIsLoading(false);
      },
    );

    return () => {
      unsubscribe();
    };
  }, [retryToken]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const showNotice = (text: string) => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    setNotice(text);
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
      noticeTimerRef.current = null;
    }, 3200);
  };

  const handleWriteSuccess = () => {
    setIsWriting(false);
    showNotice('게시글이 등록되었어요.');
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#1C1B18] flex flex-col">
      <main className="flex-1 w-full max-w-4xl mx-auto px-5 sm:px-8 pt-10 pb-16 sm:pt-14 sm:pb-20">
        {/* Header / Masthead */}
        <header className="flex items-center justify-between gap-6 pb-8 sm:pb-10">
          <div className="min-w-0">
            <p className="text-sm font-medium text-[#6B6960]">감자도리 방명록</p>
            <h1
              className="mt-1.5 text-[clamp(1.85rem,4vw,2.6rem)] font-bold tracking-tight leading-[1.18] text-[#1C1B18]"
              style={{ textWrap: 'balance' }}
            >
              게시판
            </h1>
            <p className="mt-3 text-[15px] leading-[1.6] text-[#57554E] max-w-lg">
              들러 주셔서 고마워요. 로그인 없이 자유롭게 글을 남기고 읽어 보세요.
            </p>
          </div>
          <GamjadoriMark className="w-20 h-20 sm:w-28 sm:h-28" />
        </header>

        {isWriting ? (
          <PostWriteView
            onCancel={() => setIsWriting(false)}
            onSuccess={handleWriteSuccess}
          />
        ) : (
          <section aria-label="게시글 목록">
            {/* Board Toolbar */}
            <div className="flex items-center justify-between gap-4 pb-4">
              <div className="flex items-center gap-3 min-w-0" aria-live="polite">
                {notice ? (
                  <p className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#46632E]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{notice}</span>
                  </p>
                ) : !isLoading && !loadError ? (
                  <span className="font-mono tabular-nums text-[13px] text-[#6B6960] whitespace-nowrap shrink-0">
                    전체 {posts.length}건 · 최신순
                  </span>
                ) : (
                  <span className="text-[13px] text-[#6B6960]">게시글 목록</span>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setNotice(null);
                  setIsWriting(true);
                }}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-5 py-2 text-sm font-semibold text-white bg-[#1C1B18] rounded-xl hover:bg-[#32302B] active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88628]"
              >
                <PenLine className="w-4 h-4" aria-hidden="true" />
                <span>글쓰기</span>
              </button>
            </div>

            {/* List Container */}
            {isLoading ? (
              <div
                className="bg-white border border-[#E5E4DE] rounded-2xl overflow-hidden divide-y divide-[#F0EFE9]"
                aria-busy="true"
              >
                {[0, 1, 2, 3, 4].map((row) => (
                  <div
                    key={row}
                    className="px-5 sm:px-6 py-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <div className="hidden sm:block h-4 w-8 bg-[#EFEEE8] rounded shrink-0" />
                      <div className="h-4 w-3/5 bg-[#EFEEE8] rounded" />
                    </div>
                    <div className="hidden sm:flex items-center gap-6 shrink-0">
                      <div className="h-4 w-16 bg-[#EFEEE8] rounded" />
                      <div className="h-4 w-28 bg-[#EFEEE8] rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : loadError ? (
              <div className="bg-white border border-[#E5E4DE] rounded-2xl p-8 text-center">
                <AlertCircle
                  className="w-6 h-6 text-[#A62E20] mx-auto"
                  aria-hidden="true"
                />
                <p className="mt-3 text-[15px] font-medium text-[#1C1B18]">
                  {loadError}
                </p>
                <button
                  type="button"
                  onClick={() => setRetryToken((prev) => prev + 1)}
                  className="mt-5 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 text-sm font-medium text-[#1C1B18] bg-[#FAF9F6] border border-[#DFDDD4] rounded-xl hover:bg-[#F0EFE9] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCw className="w-4 h-4" aria-hidden="true" />
                  <span>다시 불러오기</span>
                </button>
              </div>
            ) : posts.length === 0 ? (
              <div className="bg-white border border-[#E5E4DE] rounded-2xl px-6 py-14 text-center flex flex-col items-center">
                <GamjadoriMark className="w-20 h-20 opacity-90" />
                <p className="mt-3 text-[15px] font-medium text-[#1C1B18]">
                  아직 등록된 게시글이 없어요
                </p>
                <p className="mt-1 text-sm text-[#6B6960]">
                  오른쪽 위 글쓰기 버튼을 눌러 첫 번째 이야기를 남겨 주세요.
                </p>
              </div>
            ) : (
              <div className="bg-white border border-[#E5E4DE] rounded-2xl overflow-hidden">
                {/* Desktop Column Header */}
                <div
                  className="hidden md:grid md:grid-cols-[72px_1fr_140px_148px] items-center gap-4 px-6 py-3.5 border-b border-[#E5E4DE] bg-[#FAF9F6] text-[12px] font-medium text-[#6B6960]"
                  aria-hidden="true"
                >
                  <span className="text-center">번호</span>
                  <span>제목</span>
                  <span>작성자</span>
                  <span className="text-right">작성일</span>
                </div>

                <ul className="divide-y divide-[#F0EFE9]">
                  {posts.map((post, index) => {
                    const postNumber = posts.length - index;
                    const formattedTime = formatTimestamp(post.createdAt);

                    return (
                      <li key={post.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedPost({ post, postNumber })}
                          className="w-full text-left px-5 sm:px-6 py-4 transition-colors hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#B88628] cursor-pointer group"
                        >
                          {/* Desktop Row */}
                          <div className="hidden md:grid md:grid-cols-[72px_1fr_140px_148px] items-center gap-4">
                            <span className="font-mono tabular-nums text-[13px] text-[#7D7B72] text-center">
                              {postNumber}
                            </span>
                            <span className="text-[15px] font-medium text-[#1C1B18] truncate group-hover:underline underline-offset-4 decoration-[#9A978D]">
                              {post.title}
                            </span>
                            <span className="text-[14px] text-[#4E4C45] truncate">
                              {post.name}
                            </span>
                            <time
                              dateTime={post.createdAt.toISOString()}
                              className="font-mono tabular-nums text-[12px] text-[#6B6960] text-right whitespace-nowrap"
                            >
                              {formattedTime}
                            </time>
                          </div>

                          {/* Mobile Stacked Row */}
                          <div className="md:hidden space-y-1.5">
                            <p className="text-[15px] font-medium text-[#1C1B18] leading-snug break-words group-hover:underline underline-offset-4 decoration-[#9A978D]">
                              {post.title}
                            </p>
                            <div className="flex items-center gap-2 text-[12px] text-[#6B6960]">
                              <span className="font-mono tabular-nums">No. {postNumber}</span>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#4E4C45] truncate">{post.name}</span>
                              <span aria-hidden="true">·</span>
                              <time
                                dateTime={post.createdAt.toISOString()}
                                className="font-mono tabular-nums whitespace-nowrap shrink-0"
                              >
                                {formattedTime}
                              </time>
                            </div>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="w-full max-w-4xl mx-auto px-5 sm:px-8 pb-10 pt-2">
        <p className="text-[12px] text-[#838178]">감자도리 방명록</p>
      </footer>

      {selectedPost && (
        <PostDetailModal
          post={selectedPost.post}
          postNumber={selectedPost.postNumber}
          onClose={() => setSelectedPost(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BoardApp />
    </ErrorBoundary>
  );
}
