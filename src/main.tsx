import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { router } from '@/app/router'
import { UpdatePrompt } from '@/components/UpdatePrompt'
import { ToastProvider } from '@/components/Toast'
import { AuthProvider } from '@/features/auth/AuthProvider'
import { captureInstallPrompt } from '@/lib/platform'
import { persister, PERSIST_MAX_AGE, queryClient, shouldPersistQuery } from '@/lib/queryClient'
import { applyStoredTheme } from '@/lib/theme'
import './index.css'

captureInstallPrompt()
applyStoredTheme()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister,
        maxAge: PERSIST_MAX_AGE,
        buster: __APP_VERSION__,
        dehydrateOptions: { shouldDehydrateQuery: shouldPersistQuery },
      }}
    >
      <AuthProvider>
        <ToastProvider>
          <RouterProvider router={router} />
          <UpdatePrompt />
        </ToastProvider>
      </AuthProvider>
    </PersistQueryClientProvider>
  </StrictMode>,
)
