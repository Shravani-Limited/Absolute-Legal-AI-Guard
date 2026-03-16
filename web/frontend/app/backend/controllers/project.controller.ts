import prisma from '../config/database'
import { Request, Response } from 'express'

// Get all projects for the authenticated user
export const getProjects = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' })
        }

        const projects = await prisma.project.findMany({
            where: { userId },
            orderBy: { updated_at: 'desc' },
            include: {
                _count: {
                    select: { chatSessions: true },
                },
            },
        })

        // If no projects exist, create a default one
        if (projects.length === 0) {
            const defaultProject = await prisma.project.create({
                data: {
                    userId,
                    name: 'General Compliance',
                    description: 'Default project for general inquiries',
                    status: 'ACTIVE'
                },
                include: {
                    _count: {
                        select: { chatSessions: true },
                    },
                },
            })
            return res.json([defaultProject])
        }

        res.json(projects)
    } catch (error) {
        console.error('Get projects error:', error)
        res.status(500).json({ error: 'Failed to fetch projects' })
    }
}

// Create a new project
export const createProject = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId
        const { name, description } = req.body

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' })
        }

        if (!name) {
            return res.status(400).json({ error: 'Project name is required' })
        }

        const project = await prisma.project.create({
            data: {
                userId,
                name,
                description,
                status: 'ACTIVE'
            }
        })

        res.status(201).json(project)
    } catch (error) {
        console.error('Create project error:', error)
        res.status(500).json({ error: 'Failed to create project' })
    }
}
