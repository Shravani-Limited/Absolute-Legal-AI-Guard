import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

/**
 * Test component to verify ErrorBoundary functionality
 * This component can intentionally throw an error to test error boundary behavior
 */
export function ErrorTestComponent() {
  const [shouldThrowError, setShouldThrowError] = useState(false)

  if (shouldThrowError) {
    throw new Error('Test error: This is an intentional error to test the ErrorBoundary component')
  }

  return (
    <Card className="max-w-md mx-auto mt-8">
      <CardHeader>
        <CardTitle>Error Boundary Test</CardTitle>
        <CardDescription>
          Click the button below to trigger an intentional error and test the ErrorBoundary
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          onClick={() => setShouldThrowError(true)}
          variant="destructive"
          className="w-full"
        >
          Trigger Error
        </Button>
      </CardContent>
    </Card>
  )
}
