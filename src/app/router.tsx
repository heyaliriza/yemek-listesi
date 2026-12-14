import { createBrowserRouter, Navigate } from 'react-router'
import { LoginPage } from '@/features/auth/LoginPage'
import { TodayPage } from '@/features/today/TodayPage'
import { RequireAuth } from './RequireAuth'
import { NotFound, RouteError } from './RouteError'

/** Bugün açılış ekranı olduğu için ana pakette; diğer ekranlar ayrı parçalar halinde yüklenir. */
export const router = createBrowserRouter([
  { path: '/giris', element: <LoginPage /> },
  {
    element: <RequireAuth />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Navigate to="/bugun" replace /> },
      { path: 'bugun', element: <TodayPage /> },
      {
        path: 'hafta',
        lazy: async () => ({ Component: (await import('@/features/week/WeekPage')).WeekPage }),
      },
      {
        path: 'alisveris',
        lazy: async () => ({ Component: (await import('@/features/shopping/ShoppingPage')).ShoppingPage }),
      },
      {
        path: 'kutuphane',
        lazy: async () => ({ Component: (await import('@/features/library/LibraryPage')).LibraryPage }),
      },
      {
        path: 'kutuphane/yeni',
        lazy: async () => ({ Component: (await import('@/features/library/DishFormPage')).DishFormPage }),
      },
      {
        path: 'kutuphane/:dishId',
        lazy: async () => ({ Component: (await import('@/features/library/DishDetailPage')).DishDetailPage }),
      },
      {
        path: 'kutuphane/:dishId/pisir',
        lazy: async () => ({ Component: (await import('@/features/library/CookPage')).CookPage }),
      },
      {
        path: 'kutuphane/:dishId/duzenle',
        lazy: async () => ({ Component: (await import('@/features/library/DishFormPage')).DishFormPage }),
      },
      {
        path: 'daha',
        lazy: async () => ({ Component: (await import('@/features/more/MorePage')).MorePage }),
      },
      {
        path: 'daha/dondurucu',
        lazy: async () => ({ Component: (await import('@/features/freezer/FreezerPage')).FreezerPage }),
      },
      {
        path: 'daha/gorunum',
        lazy: async () => ({ Component: (await import('@/features/more/ThemePage')).ThemePage }),
      },
      {
        path: 'daha/profil',
        lazy: async () => ({ Component: (await import('@/features/more/ProfilePage')).ProfilePage }),
      },
      {
        path: 'daha/kurulum',
        lazy: async () => ({ Component: (await import('@/features/more/InstallPage')).InstallPage }),
      },
      { path: '*', element: <NotFound /> },
    ],
  },
])
