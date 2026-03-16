import prisma from '../config/database'
import { Request, Response } from 'express'

// Get all chat sessions for the authenticated user and optionally a specific project
export const getChatSessions = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId
        const { projectId } = req.query

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' })
        }

        const where: any = { userId }
        if (projectId) {
            where.projectId = projectId as string
        }

        const sessions = await prisma.chatSession.findMany({
            where,
            orderBy: { updated_at: 'desc' },
            take: 50, // Limit to recent chats
        })

        res.json(sessions)
    } catch (error) {
        console.error('Get chat sessions error:', error)
        res.status(500).json({ error: 'Failed to fetch chat sessions' })
    }
}

// Create a new chat session
export const createChatSession = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId
        const { projectId, title } = req.body

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' })
        }

        const session = await prisma.chatSession.create({
            data: {
                userId,
                projectId,
                title: title || 'New Chat',
            }
        })

        res.status(201).json(session)
    } catch (error) {
        console.error('Create chat session error:', error)
        res.status(500).json({ error: 'Failed to create chat session' })
    }
}

// Rename a chat session
export const updateChatSession = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId
        const { id } = req.params
        const { title } = req.body

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' })
        }

        // Verify ownership
        const existingSession = await prisma.chatSession.findFirst({
            where: { id, userId }
        })

        if (!existingSession) {
            return res.status(404).json({ error: 'Chat session not found' })
        }

        const session = await prisma.chatSession.update({
            where: { id },
            data: { title }
        })

        res.json(session)
    } catch (error) {
        console.error('Update chat session error:', error)
        res.status(500).json({ error: 'Failed to update chat session' })
    }
}

// Delete a chat session
export const deleteChatSession = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId
        const { id } = req.params

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' })
        }

        // Verify ownership
        const existingSession = await prisma.chatSession.findFirst({
            where: { id, userId }
        })

        if (!existingSession) {
            return res.status(404).json({ error: 'Chat session not found' })
        }

        await prisma.chatSession.delete({
            where: { id }
        })

        res.json({ message: 'Chat session deleted' })
    } catch (error) {
        console.error('Delete chat session error:', error)
        res.status(500).json({ error: 'Failed to delete chat session' })
    }
}

// Get messages for a specific session
export const getChatMessages = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId
        const { id } = req.params

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' })
        }

        // Verify ownership
        const existingSession = await prisma.chatSession.findFirst({
            where: { id, userId }
        })

        if (!existingSession) {
            return res.status(404).json({ error: 'Chat session not found' })
        }

        const messages = await prisma.chatMessage.findMany({
            where: { sessionId: id },
            orderBy: { created_at: 'asc' }
        })

        res.json(messages)
    } catch (error) {
        console.error('Get chat messages error:', error)
        res.status(500).json({ error: 'Failed to fetch messages' })
    }
}

// Send a message (User) and get AI response (Streaming)
export const sendChatMessage = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId
        const { id } = req.params // Session ID
        const { content } = req.body

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' })
        }

        // Verify ownership
        const existingSession = await prisma.chatSession.findFirst({
            where: { id, userId }
        })

        if (!existingSession) {
            return res.status(404).json({ error: 'Chat session not found' })
        }

        // 0. Check Subscription & Usage Limits
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: { subscriptions: { orderBy: { current_period_end: 'desc' } } }
        })

        const subscription = user?.subscriptions[0]
        const plan = (subscription?.status === 'ACTIVE' || subscription?.status === 'active')
            ? subscription.plan?.toUpperCase()
            : (user?.role === 'ADMIN' ? 'PRO' : 'STARTER')

        // Enforcement for Starter plan: 5 searches per month
        if (plan === 'STARTER') {
            const startOfMonth = new Date()
            startOfMonth.setDate(1)
            startOfMonth.setHours(0, 0, 0, 0)

            const searchCount = await prisma.chatMessage.count({
                where: {
                    role: 'USER',
                    session: { userId },
                    created_at: { gte: startOfMonth }
                }
            })

            if (searchCount >= 5) {
                return res.status(403).json({
                    error: 'Monthly search limit reached',
                    code: 'LIMIT_EXCEEDED',
                    message: 'Starter plan is limited to 5 searches per month. Please upgrade to Pro for unlimited access.'
                })
            }
        }

        // 0. Fetch recent history for context
        const history = await prisma.chatMessage.findMany({
            where: { sessionId: id },
            orderBy: { created_at: 'asc' },
            take: 10
        })

        const formattedHistory = history.map(m => ({
            role: m.role === 'USER' ? 'user' : 'assistant',
            content: m.content
        }))

        // 1. Save User Message
        const userMessage = await prisma.chatMessage.create({
            data: {
                sessionId: id,
                role: 'USER',
                content
            }
        })

        // Update session title if it's the first message
        if (existingSession.title === 'New Chat') {
            const newTitle = content.substring(0, 30) + (content.length > 30 ? '...' : '')
            await prisma.chatSession.update({
                where: { id },
                data: { title: newTitle }
            })
        }

        // 2. Prepare for Streaming
        res.setHeader('Content-Type', 'text/event-stream')
        res.setHeader('Cache-Control', 'no-cache')
        res.setHeader('Connection', 'keep-alive')

        // Send user message ID first so frontend can track it
        res.write(`data: ${JSON.stringify({ event: 'user_message_id', id: userMessage.id })}\n\n`)

        let aiResponseFullText = ''
        let scanResult = { threats: 0, masked: 0, safe: true }

        try {
            const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://ai_backend:8000'
            const aiResponse = await fetch(`${aiServiceUrl}/api/ai/stream`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    text: content,
                    history: formattedHistory,
                    jurisdiction: req.body.jurisdiction || 'UK',
                    plan: plan // Pass plan to AI backend for tiered reasoning
                })
            })

            if (!aiResponse.ok || !aiResponse.body) {
                throw new Error('AI Service streaming failed')
            }

            const reader = aiResponse.body.getReader()
            const decoder = new TextDecoder()

            while (true) {
                const { done, value } = await reader.read()
                if (done) break

                const chunk = decoder.decode(value, { stream: true })
                // The AI service yields JSON per line
                const lines = chunk.split('\n').filter(l => l.trim())

                for (const line of lines) {
                    try {
                        const data = JSON.parse(line)
                        if (data.event === 'token') {
                            aiResponseFullText += data.token
                        }
                        // Forward the event to the frontend
                        res.write(`data: ${line}\n\n`)
                    } catch (e) {
                        // Not JSON, just pass it through or log
                        console.error('Error parsing AI stream line:', line)
                    }
                }
            }

            // 3. Save AI Message to DB after stream completion
            if (aiResponseFullText) {
                await prisma.chatMessage.create({
                    data: {
                        sessionId: id,
                        role: 'ASSISTANT',
                        content: aiResponseFullText,
                        metadata: scanResult
                    }
                })
            }

        } catch (error) {
            console.error('Streaming error:', error)
            res.write(`data: ${JSON.stringify({ event: 'error', message: 'Connection to AI Swarm lost' })}\n\n`)
        } finally {
            res.end()
        }

    } catch (error) {
        console.error('Send chat message error:', error)
        if (!res.headersSent) {
            res.status(500).json({ error: 'Failed to process message' })
        } else {
            res.end()
        }
    }
}
