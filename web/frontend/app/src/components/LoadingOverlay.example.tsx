/**
 * LoadingOverlay Component Examples
 * 
 * This file demonstrates various use cases for the LoadingOverlay component.
 */

import { useState } from 'react'
import { LoadingOverlay } from './LoadingOverlay'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'

export function LoadingOverlayExamples() {
  const [basicLoading, setBasicLoading] = useState(false)
  const [messageLoading, setMessageLoading] = useState(false)
  const [longLoading, setLongLoading] = useState(false)

  const simulateLoading = (
    setter: (value: boolean) => void,
    duration: number = 2000
  ) => {
    setter(true)
    setTimeout(() => setter(false), duration)
  }

  return (
    <div className="container mx-auto p-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-white">LoadingOverlay Examples</h1>
        <p className="text-slate-400">
          Full-screen loading overlay with glassmorphism styling
        </p>
      </div>

      {/* Example 1: Basic Loading Overlay */}
      <Card className="border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Basic Loading Overlay</CardTitle>
          <CardDescription>
            Simple loading overlay without a message
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={() => simulateLoading(setBasicLoading)}
            disabled={basicLoading}
          >
            Show Basic Loading
          </Button>
          <LoadingOverlay visible={basicLoading} />
        </CardContent>
      </Card>

      {/* Example 2: Loading Overlay with Message */}
      <Card className="border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Loading Overlay with Message</CardTitle>
          <CardDescription>
            Loading overlay with a custom message
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={() => simulateLoading(setMessageLoading)}
            disabled={messageLoading}
          >
            Show Loading with Message
          </Button>
          <LoadingOverlay
            visible={messageLoading}
            message="Processing your request..."
          />
        </CardContent>
      </Card>

      {/* Example 3: Long Operation */}
      <Card className="border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Long Operation</CardTitle>
          <CardDescription>
            Simulates a longer operation (5 seconds)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={() => simulateLoading(setLongLoading, 5000)}
            disabled={longLoading}
          >
            Show Long Loading
          </Button>
          <LoadingOverlay
            visible={longLoading}
            message="This might take a moment. Please don't close this window..."
          />
        </CardContent>
      </Card>

      {/* Example 4: Real-world Use Case - Data Fetching */}
      <Card className="border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Real-world Example</CardTitle>
          <CardDescription>
            Simulating a data fetch operation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataFetchExample />
        </CardContent>
      </Card>
    </div>
  )
}

function DataFetchExample() {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<string | null>(null)

  const fetchData = async () => {
    setLoading(true)
    setData(null)

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))

    setData('Data loaded successfully!')
    setLoading(false)
  }

  return (
    <div className="space-y-4">
      <Button onClick={fetchData} disabled={loading}>
        Fetch Data
      </Button>

      {data && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
          <p className="text-emerald-400">{data}</p>
        </div>
      )}

      <LoadingOverlay visible={loading} message="Fetching your data..." />
    </div>
  )
}

// Example with form submission
export function FormSubmissionExample() {
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    // Simulate form submission
    await new Promise(resolve => setTimeout(resolve, 2000))

    setSubmitting(false)
    alert('Form submitted successfully!')
  }

  return (
    <Card className="border-slate-800 max-w-md">
      <CardHeader>
        <CardTitle className="text-white">Form Submission</CardTitle>
        <CardDescription>
          Loading overlay during form submission
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-slate-300">Name</label>
            <input
              type="text"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-md text-white"
              required
            />
          </div>
          <div>
            <label className="text-sm text-slate-300">Email</label>
            <input
              type="email"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-md text-white"
              required
            />
          </div>
          <Button type="submit" disabled={submitting}>
            Submit
          </Button>
        </form>

        <LoadingOverlay visible={submitting} message="Submitting your form..." />
      </CardContent>
    </Card>
  )
}

// Example with file upload
export function FileUploadExample() {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setProgress(0)

    // Simulate file upload with progress
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 200))
      setProgress(i)
    }

    setUploading(false)
    setProgress(0)
  }

  return (
    <Card className="border-slate-800 max-w-md">
      <CardHeader>
        <CardTitle className="text-white">File Upload</CardTitle>
        <CardDescription>
          Loading overlay during file upload
        </CardDescription>
      </CardHeader>
      <CardContent>
        <input
          type="file"
          onChange={handleFileUpload}
          disabled={uploading}
          className="text-slate-300"
        />

        <LoadingOverlay
          visible={uploading}
          message={`Uploading file... ${progress}%`}
        />
      </CardContent>
    </Card>
  )
}
