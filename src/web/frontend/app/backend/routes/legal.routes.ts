import { Router } from 'express'
import multer from 'multer'
import { authenticate } from '../middleware/auth'
import {
    checkLegalPlanAccess,
    generatePolicy,
    analyzePdf,
    getLegalHistory
} from '../controllers/legal.controller'
import { exportToPdf } from '../controllers/export.controller'

const router = Router()
const upload = multer({ storage: multer.memoryStorage() })

// All legal routes are protected and gated by subscription
router.use(authenticate)
router.use(checkLegalPlanAccess)

// GET /legal/history - Fetch previous policies
router.get('/history', getLegalHistory)

// POST /legal/generate-policy - Gated policy generation
router.post('/generate-policy', generatePolicy)

// POST /legal/analyze-pdf - Gated PDF audit
router.post('/analyze-pdf', upload.single('file'), analyzePdf)

// POST /legal/export-pdf - Export markdown to professional PDF
router.post('/export-pdf', exportToPdf)

export default router
