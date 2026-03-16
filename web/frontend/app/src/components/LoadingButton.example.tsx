/**
 * LoadingButton Component Examples
 * 
 * This file demonstrates various use cases of the LoadingButton component.
 * You can import this into a page to see the component in action.
 */

import { useState } from "react"
import { LoadingButton } from "./LoadingButton"

export function LoadingButtonExamples() {
  const [isLoading1, setIsLoading1] = useState(false)
  const [isLoading2, setIsLoading2] = useState(false)
  const [isLoading3, setIsLoading3] = useState(false)

  const simulateAsyncOperation = (
    setLoading: (loading: boolean) => void,
    duration = 2000
  ) => {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
    }, duration)
  }

  return (
    <div className="space-y-8 p-8">
      <div>
        <h2 className="text-2xl font-bold mb-4">LoadingButton Examples</h2>
        <p className="text-muted-foreground mb-6">
          Demonstrates the LoadingButton component with various configurations
        </p>
      </div>

      {/* Basic Loading Button */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">Basic Loading Button</h3>
        <p className="text-sm text-muted-foreground">
          Click to see the loading state with spinner
        </p>
        <LoadingButton
          loading={isLoading1}
          onClick={() => simulateAsyncOperation(setIsLoading1)}
        >
          {isLoading1 ? "Loading..." : "Click Me"}
        </LoadingButton>
      </div>

      {/* Loading Button with Custom Loading Text */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">Custom Loading Text</h3>
        <p className="text-sm text-muted-foreground">
          Uses loadingText prop to show different text while loading
        </p>
        <LoadingButton
          loading={isLoading2}
          loadingText="Processing your request..."
          onClick={() => simulateAsyncOperation(setIsLoading2)}
        >
          Submit Form
        </LoadingButton>
      </div>

      {/* Different Variants */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">Button Variants</h3>
        <p className="text-sm text-muted-foreground">
          LoadingButton supports all standard button variants
        </p>
        <div className="flex flex-wrap gap-2">
          <LoadingButton variant="default" loading={isLoading3}>
            Default
          </LoadingButton>
          <LoadingButton variant="destructive" loading={isLoading3}>
            Destructive
          </LoadingButton>
          <LoadingButton variant="outline" loading={isLoading3}>
            Outline
          </LoadingButton>
          <LoadingButton variant="secondary" loading={isLoading3}>
            Secondary
          </LoadingButton>
          <LoadingButton variant="ghost" loading={isLoading3}>
            Ghost
          </LoadingButton>
          <LoadingButton variant="link" loading={isLoading3}>
            Link
          </LoadingButton>
        </div>
        <LoadingButton
          onClick={() => simulateAsyncOperation(setIsLoading3)}
          className="mt-2"
        >
          Toggle Loading State
        </LoadingButton>
      </div>

      {/* Different Sizes */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">Button Sizes</h3>
        <p className="text-sm text-muted-foreground">
          LoadingButton supports all standard button sizes
        </p>
        <div className="flex items-center gap-2">
          <LoadingButton size="sm" loading>
            Small
          </LoadingButton>
          <LoadingButton size="default" loading>
            Default
          </LoadingButton>
          <LoadingButton size="lg" loading>
            Large
          </LoadingButton>
        </div>
      </div>

      {/* Real-world Examples */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">Real-world Use Cases</h3>
        <p className="text-sm text-muted-foreground">
          Common scenarios where LoadingButton is useful
        </p>
        <div className="space-y-2">
          <div>
            <LoadingButton
              loading={false}
              variant="default"
              className="w-full"
            >
              Sign In
            </LoadingButton>
          </div>
          <div>
            <LoadingButton
              loading={false}
              variant="destructive"
              loadingText="Deleting..."
            >
              Delete Account
            </LoadingButton>
          </div>
          <div>
            <LoadingButton
              loading={false}
              variant="outline"
              loadingText="Saving..."
            >
              Save Changes
            </LoadingButton>
          </div>
        </div>
      </div>

      {/* Disabled State */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">Disabled State</h3>
        <p className="text-sm text-muted-foreground">
          Button can be disabled independently of loading state
        </p>
        <div className="flex gap-2">
          <LoadingButton disabled>Disabled</LoadingButton>
          <LoadingButton loading disabled>
            Loading & Disabled
          </LoadingButton>
        </div>
      </div>
    </div>
  )
}
