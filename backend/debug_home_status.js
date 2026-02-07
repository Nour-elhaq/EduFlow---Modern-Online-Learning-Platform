const prisma = require('./src/utils/db');

const checkHomeStatus = async () => {
    try {
        console.log('--- CHECKING HOME PAGE ---');
        const pages = await prisma.page.findMany();
        const home = pages.find(p => p.slug === 'home' || p.title.toLowerCase().includes('home'));

        if (home) {
            console.log(`Found Page: "${home.title}"`);
            console.log(`Slug: "${home.slug}" (Exact match required: 'home')`);
            console.log(`Published: ${home.isPublished}`);
            console.log(`ID: ${home.id}`);
        } else {
            console.log('CRITICAL: No page found with slug "home" or title "Home"');
        }
        console.log('--------------------------');
    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
};

checkHomeStatus();
