import { useState, useEffect } from 'react'
import Markdown from 'react-markdown'

// Props for the StreamingMessage component
interface StreamingMessageProps {
    content: string
    isStreaming?: boolean
    onComplete?: () => void
}

export function StreamingMessage({ content, isStreaming = false, onComplete }: StreamingMessageProps) {
    const [displayedContent, setDisplayedContent] = useState('')
    const [isDone, setIsDone] = useState(false)

    // Improved Typewriter Effect for smoother rendering
    useEffect(() => {
        // If not actually streaming newly added content, check if we've already streamed it
        // For simplicity in this persistency model, only stream if it looks "new" (e.g. just added).
        // But since the parent component manages `isStreaming`, we trust it.

        // However, if we refresh, we don't want to re-stream old messages.
        // The parent should pass `isStreaming={false}` for historical messages.

        if (!isStreaming) {
            setDisplayedContent(content)
            setIsDone(true)
            return
        }

        // If we're re-rendering with same content but streaming, reset
        setDisplayedContent('')
        setIsDone(false)

        const intervalId = setInterval(() => {
            setDisplayedContent(prev => {
                // Stream chunks
                const remaining = content.length - prev.length
                if (remaining <= 0) {
                    clearInterval(intervalId)
                    setIsDone(true)
                    if (onComplete) onComplete()
                    return content
                }

                // Dynamic Chunk Size
                const chunkSize = Math.max(1, Math.min(5, Math.ceil(remaining / 50)))
                const nextChar = content.slice(prev.length, prev.length + chunkSize)
                return prev + nextChar
            })
        }, 15) // Fast tick

        return () => clearInterval(intervalId)
    }, [content, isStreaming])

    return (
        <div className="prose prose-invert prose-emerald max-w-none text-sm sm:text-base">
            <Markdown
                components={{
                    // Customize markdown rendering (e.g. for citations)
                    p: ({ ...props }) => <p className="mb-4 leading-relaxed text-slate-200" {...props} />,
                    ul: ({ ...props }) => <ul className="list-disc pl-5 space-y-2 mb-4 marker:text-emerald-500" {...props} />,
                    ol: ({ ...props }) => <ol className="list-decimal pl-5 space-y-2 mb-4 marker:text-emerald-500" {...props} />,
                    li: ({ ...props }) => <li className="text-slate-300" {...props} />,
                    h3: ({ ...props }) => <h3 className="text-lg font-bold text-emerald-400 mt-6 mb-3 border-b border-emerald-500/20 pb-2 flex items-center gap-2" {...props} />,
                    strong: ({ ...props }) => <strong className="font-semibold text-white" {...props} />,
                    blockquote: ({ ...props }) => <blockquote className="border-l-4 border-emerald-500/30 pl-4 italic text-slate-400 my-4" {...props} />,
                    code: ({ ...props }) => <code className="bg-slate-800 rounded px-1 py-0.5 text-xs font-mono text-blue-300" {...props} />,
                }}
            >
                {displayedContent}
            </Markdown>

            {/* Blinking Cursor while streaming */}
            {(!isDone && isStreaming) && (
                <span className="inline-block w-1.5 h-4 bg-emerald-500 ml-1 animate-pulse align-middle" />
            )}
        </div>
    )
}
