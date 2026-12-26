import type { RouteObject } from 'react-router';
import { HomePage } from './features/home/HomePage/HomePage.tsx';
import { ImagesPage } from './features/image-search/ImagesPage/ImagesPage.tsx';
import { NotFoundPage } from './features/not-found/NotFoundPage/NotFoundPage.tsx';
import { SearchPage } from './features/web-search/SearchPage/SearchPage.tsx';

export const routes: RouteObject[] = [
  { path: '/', element: <HomePage /> },
  { path: '/search', element: <SearchPage /> },
  { path: '/images', element: <ImagesPage /> },
  { path: '*', element: <NotFoundPage /> },
];
