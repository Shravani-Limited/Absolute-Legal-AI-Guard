/**
 * Create Super Admin User Script
 * 
 * Run with: npx ts-node scripts/create-super-admin.ts
 */

import 'dotenv/config'
import prisma from '../config/database'
import bcrypt from 'bcryptjs'

async function createSuperAdmin() {
  try {
    const email = 'admin@aegislegal.ai'
    const password = 'Admin123!'
    const name = 'Super Admin'

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      console.log('🔄 User already exists, updating credentials...')

      const hashedPassword = await bcrypt.hash(password, 10)

      await prisma.user.update({
        where: { id: existingUser.id },
        data: {
          role: 'SUPER_ADMIN',
          password: hashedPassword,
          status: 'ACTIVE'
        }
      })

      console.log('✅ Super admin credentials updated successfully!')
      console.log(`Email: ${email}`)
      console.log(`Password: ${password}`)
      return
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create super admin
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: 'SUPER_ADMIN',
        status: 'ACTIVE'
      }
    })

    console.log('✅ Super admin user created successfully!')
    console.log(`Email: ${email}`)
    console.log(`Password: ${password}`)
    console.log(`Role: ${user.role}`)
    console.log('\n⚠️  Please change the password after first login!')

  } catch (error) {
    console.error('❌ Error creating super admin:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

createSuperAdmin()
