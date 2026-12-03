import type { Course, Layout } from './types';

export type CourseId = 'ar' | 'en';

export const COURSE_IDS: readonly CourseId[] = ['ar', 'en'];

export const isCourseId = (id: string | undefined): id is CourseId => id === 'ar' || id === 'en';

// Dynamic imports keep each ~200 KB course in its own chunk.
const courseLoaders: Record<CourseId, () => Promise<{ default: unknown }>> = {
  ar: () => import('@content/courses/ar.json'),
  en: () => import('@content/courses/en.json'),
};

const layoutLoaders: Record<string, () => Promise<{ default: unknown }>> = {
  'ar-101': () => import('@content/layouts/ar-101.json'),
  'en-qwerty': () => import('@content/layouts/en-qwerty.json'),
};

// The JSON is generated and checked by scripts/validate-content.mjs, so this cast is the trust boundary.
export const loadCourse = async (id: CourseId): Promise<Course> =>
  (await courseLoaders[id]()).default as Course;

export const loadLayout = async (id: string): Promise<Layout> => {
  const loader = layoutLoaders[id];
  if (!loader) throw new Error(`Unknown layout: ${id}`);
  return (await loader()).default as Layout;
};
