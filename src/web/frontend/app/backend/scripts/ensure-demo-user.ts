import 'dotenv/config'
import prisma from '../config/database'

async function main() {
    const email = 'demo@example.com'

    let user = await prisma.user.findFirst({
        where: { email }
    })

    if (!user) {
        console.log('Creating demo user...')
        // Check what fields are required.
        // Schema: id (uuid), email (unique), name, rule...
        user = await prisma.user.create({
            data: {
                email,
                name: 'Demo User',
                role: 'USER'
                // UserStatus enum might be a string in DB now?
                // Wait, schema has 'role String?', 'status String?'.
                // My previous schema overwrite used String.
            }
        })
    }

    console.log(`Demo User ID: ${user.id}`)
}

main()
    .catch(e => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
