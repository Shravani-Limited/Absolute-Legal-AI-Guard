import { Router } from 'express'
import { getProjects, createProject } from '../controllers/project.controller'
import { authenticate } from '../middleware/auth'

const router = Router()

// All routes are protected
router.use(authenticate)

// GET /api/projects - Get all projects
router.get('/', getProjects)

// POST /api/projects - Create a new project
router.post('/', createProject)

export default router
