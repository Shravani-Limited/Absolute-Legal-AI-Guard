import { Request, Response, NextFunction } from 'express'
import prisma from '../config/database'

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://ai_backend:8000'

// Extend Request type to include userPlan and file
interface GatedRequest extends Request {
    userPlan?: string;
    file?: Express.Multer.File;
}

/**
 * Gating logic for legal services (Audit & Policy Gen)
 */
export const checkLegalPlanAccess = async (req: GatedRequest, res: Response, next: NextFunction) => {
    try {
        const userId = (req as any).user?.userId
        if (!userId) return res.status(401).json({ error: 'Unauthorized' })

        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: { subscriptions: { orderBy: { current_period_end: 'desc' } } }
        })

        const subscription = user?.subscriptions[0]
        const plan = (subscription?.status === 'ACTIVE' || subscription?.status === 'active')
            ? subscription.plan?.toUpperCase()
            : (user?.role === 'ADMIN' ? 'PRO' : 'STARTER')

        // Policy Generation and PDF Audit are PRO features
        if (plan === 'STARTER') {
            return res.status(403).json({
                error: 'Premium feature restricted',
                message: 'Document Generation and PDF Audits are only available on Pro and Enterprise plans.'
            })
        }

        req.userPlan = plan
        next()
    } catch (error) {
        console.error('Plan gating error:', error)
        res.status(500).json({ error: 'Failed to verify subscription' })
    }
}

// Proxy to Python generate-policy
export const generatePolicy = async (req: GatedRequest, res: Response) => {
    try {
        const { company, type, jurisdiction } = req.body
        const plan = req.userPlan || 'STARTER'

        const response = await fetch(`${AI_SERVICE_URL}/api/generate-policy`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ company, type, jurisdiction, plan })
        })

        if (!response.ok) {
            const errorData = await response.json() as any
            throw new Error(errorData.detail || 'AI Service failed')
        }

        const data = await response.json()
        res.json(data)
    } catch (error) {
        console.error('Policy generation error:', error)
        res.status(500).json({ error: 'Failed to generate policy' })
    }
}

// Proxy to Python analyze-pdf
export const analyzePdf = async (req: GatedRequest, res: Response) => {
    try {
        const file = req.file
        if (!file) return res.status(400).json({ error: 'No file uploaded' })

        const formData = new FormData()
        const blob = new Blob([file.buffer], { type: file.mimetype })
        formData.append('file', blob, file.originalname)
        formData.append('plan', req.userPlan || 'PRO')

        const response = await fetch(`${AI_SERVICE_URL}/api/analyze-pdf`, {
            method: 'POST',
            body: formData,
        })

        if (!response.ok) {
            const errorData = await response.json() as any
            throw new Error(errorData.detail || 'AI Service PDF analysis failed')
        }

        const data = await response.json()
        res.json(data)
    } catch (error) {
        console.error('PDF analysis error:', error)
        res.status(500).json({ error: 'Failed to analyze PDF' })
    }
}

/**
 * Fetch previously generated policies for the current user
 * GET /legal/history
 */
export const getLegalHistory = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user?.userId
        if (!userId) return res.status(401).json({ error: 'Unauthorized' })

        // In this architecture, Interactions are logged in the Python backend's DB.
        // However, the Node.js backend also has access to the same DB or we proxy it.
        // According to docker-compose, both share the 'db' service.
        // Let's query the Interaction table.
        const interactions = await prisma.$queryRaw`
            SELECT id, prompt, response, timestamp 
            FROM "interactions" 
            WHERE prompt LIKE 'GENERATE_POLICY:%'
            ORDER BY timestamp DESC 
            LIMIT 20
        `

        res.json(interactions)
    } catch (error) {
        console.error('Failed to fetch legal history:', error)
        res.status(500).json({ error: 'Failed to fetch policy history' })
    }
}
