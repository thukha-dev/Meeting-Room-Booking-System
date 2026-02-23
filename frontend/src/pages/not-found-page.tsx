import { Link } from 'react-router-dom'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl py-20">
      <Card>
        <CardHeader>
          <CardTitle>Page not found</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-muted-foreground">The page you requested does not exist.</p>
          <Button>
            <Link to="/bookings">Go to bookings</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
