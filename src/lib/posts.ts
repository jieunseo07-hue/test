import {
  addDoc,
  collection,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

export const POSTS_COLLECTION = 'posts';
export const POSTS_LIST_LIMIT = 100;

// Synced verbatim with firebase-blueprint.json & firestore.rules
export const TITLE_MIN_LENGTH = 1;
export const TITLE_MAX_LENGTH = 80;
export const NAME_MIN_LENGTH = 1;
export const NAME_MAX_LENGTH = 30;
export const CONTENT_MIN_LENGTH = 1;
export const CONTENT_MAX_LENGTH = 2000;

export interface Post {
  id: string;
  title: string;
  name: string;
  content: string;
  createdAt: Date;
}

export interface PostDocument {
  title: string;
  name: string;
  content: string;
  createdAt: Timestamp | null;
}

export type PostValidationField = 'title' | 'name' | 'content' | 'multiple' | null;

export interface PostValidationResult {
  valid: boolean;
  errorMessage: string | null;
  field: PostValidationField;
  title: string;
  name: string;
  content: string;
}

export function validatePostInput(
  rawTitle: string,
  rawName: string,
  rawContent: string,
): PostValidationResult {
  const title = rawTitle.trim();
  const name = rawName.trim();
  const content = rawContent.trim();

  const missing: Array<'title' | 'name' | 'content'> = [];
  if (!title) missing.push('title');
  if (!name) missing.push('name');
  if (!content) missing.push('content');

  if (missing.length > 1) {
    return {
      valid: false,
      errorMessage: '제목, 작성자 이름, 본문 내용을 모두 입력해 주세요.',
      field: 'multiple',
      title,
      name,
      content,
    };
  }

  if (title.length < TITLE_MIN_LENGTH) {
    return {
      valid: false,
      errorMessage: '제목을 입력해 주세요.',
      field: 'title',
      title,
      name,
      content,
    };
  }

  if (title.length > TITLE_MAX_LENGTH) {
    return {
      valid: false,
      errorMessage: `제목은 최대 ${TITLE_MAX_LENGTH}자까지 입력할 수 있어요.`,
      field: 'title',
      title,
      name,
      content,
    };
  }

  if (name.length < NAME_MIN_LENGTH) {
    return {
      valid: false,
      errorMessage: '작성자 이름을 입력해 주세요.',
      field: 'name',
      title,
      name,
      content,
    };
  }

  if (name.length > NAME_MAX_LENGTH) {
    return {
      valid: false,
      errorMessage: `작성자 이름은 최대 ${NAME_MAX_LENGTH}자까지 입력할 수 있어요.`,
      field: 'name',
      title,
      name,
      content,
    };
  }

  if (content.length < CONTENT_MIN_LENGTH) {
    return {
      valid: false,
      errorMessage: '본문 내용을 입력해 주세요.',
      field: 'content',
      title,
      name,
      content,
    };
  }

  if (content.length > CONTENT_MAX_LENGTH) {
    return {
      valid: false,
      errorMessage: `본문 내용은 최대 ${CONTENT_MAX_LENGTH}자까지 입력할 수 있어요.`,
      field: 'content',
      title,
      name,
      content,
    };
  }

  return {
    valid: true,
    errorMessage: null,
    field: null,
    title,
    name,
    content,
  };
}

/**
 * Formats a Date into `YYYY-MM-DD HH:mm` (e.g., `2026-12-06 15:30`).
 */
export function formatTimestamp(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

/**
 * Formats a Date into `YYYY-MM-DD` (compact list date).
 */
export function formatDate(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export async function createPost(
  title: string,
  name: string,
  content: string,
): Promise<void> {
  const validation = validatePostInput(title, name, content);
  if (!validation.valid) {
    throw new Error(validation.errorMessage ?? '입력 내용을 다시 확인해 주세요.');
  }

  try {
    await addDoc(collection(db, POSTS_COLLECTION), {
      title: validation.title,
      name: validation.name,
      content: validation.content,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, POSTS_COLLECTION);
  }
}
