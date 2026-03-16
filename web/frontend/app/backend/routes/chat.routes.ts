import { Router } from 'express'
import {
    getChatSessions,
    createChatSession,
    updateChatSession,
    deleteChatSession,
    getChatMessages,
    sendChatMessage
} from '../controllers/chat.controller'
import { authenticate } from '../middleware/auth'

const router = Router()

// All routes are protected
router.use(authenticate)

// GET /api/chats - Get recent chat sessions
router.get('/', getChatSessions)

// POST /api/chats - Create a new session
router.post('/', createChatSession)

// PATCH /api/chats/:id - Rename a session
router.patch('/:id', updateChatSession)

// DELETE /api/chats/:id - Delete a session
router.delete('/:id', deleteChatSession)

// GET /api/chats/:id/messages - Get messages for a session
router.get('/:id/messages', getChatMessages)

// POST /api/chats/:id/messages - Send a user message and get AI response
router.post('/:id/messages', sendChatMessage)

export default router
