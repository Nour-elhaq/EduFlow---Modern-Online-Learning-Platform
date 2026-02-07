const prisma = require('../utils/db');

// @desc    Get page by slug
// @route   GET /api/pages/:slug
const getPageBySlug = async (req, res) => {
    try {
        const page = await prisma.page.findUnique({
            where: { slug: req.params.slug }
        });

        if (!page) {
            return res.status(404).json({ message: 'Page not found' });
        }

        if (!page.isPublished && (!req.user || (req.user.role !== 'admin' && !req.user.isAdmin))) {
            return res.status(404).json({ message: 'Page not found' });
        }

        res.json(page);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get page by ID (Admin Edit)
// @route   GET /api/admin/pages/:id
const getPageById = async (req, res) => {
    try {
        const page = await prisma.page.findUnique({ where: { id: req.params.id } });
        if (page) res.json(page);
        else res.status(404).json({ message: 'Page not found' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get all public published pages (For Navbar)
// @route   GET /api/pages/public/list
const getPublicPages = async (req, res) => {
    try {
        const pages = await prisma.page.findMany({
            where: { isPublished: true, isPublic: true },
            select: { title: true, slug: true }
        });
        res.json(pages);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get all pages (Admin)
// @route   GET /api/admin/pages
const getPages = async (req, res) => {
    try {
        const pages = await prisma.page.findMany({ orderBy: { updatedAt: 'desc' } });
        res.json(pages);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create page
// @route   POST /api/admin/pages
const createPage = async (req, res) => {
    const { title, slug, content, customCss, isPublic, isPublished } = req.body;
    try {
        const page = await prisma.page.create({
            data: {
                title,
                slug,
                content,
                customCss,
                isPublic,
                isPublished
            }
        });
        res.status(201).json(page);
    } catch (error) {
        console.error(error);
        if (error.code === 'P2002') {
            res.status(400).json({ message: 'Slug already exists' });
        } else {
            res.status(500).json({ message: 'Server Error' });
        }
    }
};

// @desc    Update page
// @route   PUT /api/admin/pages/:id
const updatePage = async (req, res) => {
    const { title, slug, content, customCss, isPublic, isPublished } = req.body;
    try {
        const page = await prisma.page.update({
            where: { id: req.params.id },
            data: {
                title,
                slug,
                content,
                customCss,
                isPublic,
                isPublished
            }
        });
        res.json(page);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Delete page
// @route   DELETE /api/admin/pages/:id
const deletePage = async (req, res) => {
    try {
        await prisma.page.delete({ where: { id: req.params.id } });
        res.json({ message: 'Page removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = { getPageBySlug, getPageById, getPublicPages, getPages, createPage, updatePage, deletePage };
