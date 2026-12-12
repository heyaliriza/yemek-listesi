import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { ui } from '@/components/ui'
import { tr } from '@/i18n/tr'

export function RouteError() {
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404
  return <Fallback message={notFound ? tr.errors.notFound : tr.errors.generic} />
}

export function NotFound() {
  return <Fallback message={tr.errors.notFound} />
}

function Fallback({ message }: { message: string }) {
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-muted">{message}</p>
      <Link to="/bugun" className={ui.btnSecondary}>
        {tr.errors.goHome}
      </Link>
    </div>
  )
}
