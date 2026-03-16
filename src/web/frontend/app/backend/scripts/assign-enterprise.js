const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const userEmail = 'admin@aegislegal.ai';
    const planName = 'ENTERPRISE';

    console.log(`🚀 Assigning ${planName} plan to ${userEmail}...`);

    const user = await prisma.user.findUnique({
        where: { email: userEmail }
    });

    if (!user) {
        console.error(`❌ User ${userEmail} not found!`);
        process.exit(1);
    }

    // Find existing subscription
    const existingSub = await prisma.subscription.findFirst({
        where: { user_id: user.id }
    });

    let subscription;
    if (existingSub) {
        console.log(`Updating existing subscription ${existingSub.id}...`);
        subscription = await prisma.subscription.update({
            where: { id: existingSub.id },
            data: {
                plan: planName,
                status: 'ACTIVE',
                current_period_end: new Date('2030-12-31')
            }
        });
    } else {
        console.log(`Creating new subscription...`);
        subscription = await prisma.subscription.create({
            data: {
                user_id: user.id,
                plan: planName,
                status: 'ACTIVE',
                current_period_end: new Date('2030-12-31')
            }
        });
    }

    console.log(`✅ Successfully assigned ${planName} plan to ${user.email}`);
    console.log('Subscription details:', subscription);
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
