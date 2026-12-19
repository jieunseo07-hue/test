import { useRef, useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import {
  CONTENT_MAX_LENGTH,
  createPost,
  NAME_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  validatePostInput,
  type PostValidationField,
} from '../lib/posts';

interface PostWriteViewProps {
  onCancel: () => void;
  onSuccess: () => void;
}

export function PostWriteView({ onCancel, onSuccess }: PostWriteViewProps) {
  const [title, setTitle] = useState('');
  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<PostValidationField>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const contentInputRef = useRef<HTMLTextAreaElement>(null);

  const clearErrorIfMatching = (target: 'title' | 'name' | 'content') => {
    if (validationError && (errorField === target || errorField === 'multiple')) {
      setValidationError(null);
      setErrorField(null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const result = validatePostInput(title, name, content);
    if (!result.valid) {
      setValidationError(result.errorMessage);
      setErrorField(result.field);
      if (result.field === 'title' || result.field === 'multiple') {
        if (!result.title) {
          titleInputRef.current?.focus();
        } else if (!result.name) {
          nameInputRef.current?.focus();
        } else {
          contentInputRef.current?.focus();
        }
      } else if (result.field === 'name') {
        nameInputRef.current?.focus();
      } else if (result.field === 'content') {
        contentInputRef.current?.focus();
      }
      return;
    }

    setValidationError(null);
    setErrorField(null);
    setIsSubmitting(true);

    try {
      await createPost(result.title, result.name, result.content);
      onSuccess();
    } catch {
      setValidationError('게시글 등록 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.');
      setErrorField(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const titleInvalid = errorField === 'title' || (errorField === 'multiple' && !title.trim());
  const nameInvalid = errorField === 'name' || (errorField === 'multiple' && !name.trim());
  const contentInvalid =
    errorField === 'content' || (errorField === 'multiple' && !content.trim());

  return (
    <section
      aria-label="새 글 작성"
      className="animate-card-enter bg-white border border-[#E5E4DE] rounded-2xl p-5 sm:p-7"
    >
      <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#F0EFE9]">
        <h2 className="text-lg font-semibold tracking-tight text-[#1C1B18]">
          새 글 작성
        </h2>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 text-sm font-medium text-[#57554E] hover:text-[#1C1B18] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>목록으로</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_220px] gap-4">
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <label
                htmlFor="post-title"
                className="text-[13px] font-medium text-[#3A3832]"
              >
                제목
              </label>
              <span className="font-mono tabular-nums text-[12px] text-[#7D7B72]">
                {title.length}/{TITLE_MAX_LENGTH}
              </span>
            </div>
            <input
              ref={titleInputRef}
              id="post-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                clearErrorIfMatching('title');
              }}
              maxLength={TITLE_MAX_LENGTH}
              placeholder="게시글 제목을 입력해 주세요"
              aria-invalid={titleInvalid}
              aria-describedby={validationError ? 'post-form-feedback' : undefined}
              className={`w-full min-h-[44px] px-3.5 py-2.5 text-[15px] bg-[#FAF9F6] border rounded-xl text-[#1C1B18] placeholder:text-[#9A978D] transition-colors focus:outline-none focus:bg-white focus:border-[#B88628] ${
                titleInvalid ? 'border-[#B93A2B]' : 'border-[#E0DFD8]'
              }`}
            />
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <label
                htmlFor="post-name"
                className="text-[13px] font-medium text-[#3A3832]"
              >
                작성자 이름
              </label>
              <span className="font-mono tabular-nums text-[12px] text-[#7D7B72]">
                {name.length}/{NAME_MAX_LENGTH}
              </span>
            </div>
            <input
              ref={nameInputRef}
              id="post-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearErrorIfMatching('name');
              }}
              maxLength={NAME_MAX_LENGTH}
              placeholder="예: 감자도리"
              autoComplete="nickname"
              aria-invalid={nameInvalid}
              aria-describedby={validationError ? 'post-form-feedback' : undefined}
              className={`w-full min-h-[44px] px-3.5 py-2.5 text-[15px] bg-[#FAF9F6] border rounded-xl text-[#1C1B18] placeholder:text-[#9A978D] transition-colors focus:outline-none focus:bg-white focus:border-[#B88628] ${
                nameInvalid ? 'border-[#B93A2B]' : 'border-[#E0DFD8]'
              }`}
            />
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-2 mb-1.5">
            <label
              htmlFor="post-content"
              className="text-[13px] font-medium text-[#3A3832]"
            >
              본문 내용
            </label>
            <span className="font-mono tabular-nums text-[12px] text-[#7D7B72]">
              {content.length}/{CONTENT_MAX_LENGTH}
            </span>
          </div>
          <textarea
            ref={contentInputRef}
            id="post-content"
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              clearErrorIfMatching('content');
            }}
            maxLength={CONTENT_MAX_LENGTH}
            rows={7}
            placeholder="전하고 싶은 이야기를 자유롭게 적어 주세요"
            aria-invalid={contentInvalid}
            aria-describedby={validationError ? 'post-form-feedback' : undefined}
            className={`w-full px-3.5 py-3 text-[15px] leading-[1.65] bg-[#FAF9F6] border rounded-xl text-[#1C1B18] placeholder:text-[#9A978D] resize-y min-h-[168px] transition-colors focus:outline-none focus:bg-white focus:border-[#B88628] ${
              contentInvalid ? 'border-[#B93A2B]' : 'border-[#E0DFD8]'
            }`}
          />
        </div>

        <div className="pt-1 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="min-h-[24px] flex items-center" aria-live="polite">
            {validationError ? (
              <p
                id="post-form-feedback"
                role="alert"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#A62E20]"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{validationError}</span>
              </p>
            ) : (
              <p className="text-[13px] text-[#7D7B72]">
                등록된 글은 목록 맨 위에 최신순으로 표시돼요.
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5 sm:shrink-0">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="flex-1 sm:flex-none inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 text-sm font-medium text-[#3A3832] bg-[#FAF9F6] border border-[#E0DFD8] rounded-xl hover:bg-[#F0EFE9] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 sm:flex-none inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white bg-[#1C1B18] rounded-xl hover:bg-[#32302B] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88628]"
            >
              {isSubmitting ? '등록 중...' : '등록하기'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
