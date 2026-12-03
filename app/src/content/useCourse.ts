import { useEffect, useState } from 'react';
import { loadCourse, loadLayout, type CourseId } from './catalog';
import type { Course, Layout } from './types';

export type CourseData = { readonly course: Course; readonly layout: Layout };

type Loaded = { readonly id: CourseId; readonly data: CourseData };

/** Loads a course and its keyboard layout; undefined while loading. */
export const useCourse = (id: CourseId): CourseData | undefined => {
  const [loaded, setLoaded] = useState<Loaded>();
  useEffect(() => {
    let live = true;
    loadCourse(id)
      .then(async (course) => ({ course, layout: await loadLayout(course.layout) }))
      .then((data) => live && setLoaded({ id, data }));
    return () => {
      live = false;
    };
  }, [id]);
  return loaded?.id === id ? loaded.data : undefined;
};
