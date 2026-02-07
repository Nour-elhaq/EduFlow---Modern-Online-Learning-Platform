const prisma = require('./db');
const bcrypt = require('bcryptjs');

const seedAdmin = async () => {
    try {
        console.log('Checking for existing admin...');
        const adminExists = await prisma.user.findUnique({ where: { email: 'admin@example.com' } });

        if (adminExists) {
            console.log('Admin user already exists');
        } else {
            console.log('Creating Admin User...');
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('password123', salt);

            await prisma.user.create({
                data: {
                    name: 'Admin User',
                    email: 'admin@example.com',
                    password: hashedPassword,
                    role: 'admin',
                    isAdmin: true
                }
            });
            console.log('Admin user created successfully');
            console.log('Email: admin@example.com');
            console.log('Password: password123');
        }
    } catch (error) {
        console.error(`Error: ${error.message}`);
    } finally {
        await prisma.$disconnect();
    }
};

seedAdmin();
