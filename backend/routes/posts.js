const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

const prisma = new PrismaClient();

// Get all posts (public)
router.get('/', async (req, res) => {
  try {
    const posts = await prisma.post.findMany({
      include: {
        author: {
          select: { username: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(posts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching posts.' });
  }
});

// Get single post (public)
router.get('/:id', async (req, res) => {
  try {
    const post = await prisma.post.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        author: {
          select: { username: true, email: true }
        }
      }
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }
    res.json(post);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching post.' });
  }
});

// Get user specific posts (protected)
router.get('/user/me', authMiddleware, async (req, res) => {
  try {
    const posts = await prisma.post.findMany({
      where: { authorId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });
    res.json(posts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching user posts.' });
  }
});

// Create post (protected)
router.post('/', authMiddleware, async (req, res) => {
  const { title, content, imageUrl } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required.' });
  }

  try {
    const post = await prisma.post.create({
      data: {
        title,
        content,
        imageUrl,
        authorId: req.user.id
      }
    });
    res.status(201).json(post);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error creating post.' });
  }
});

// Update post (protected)
router.put('/:id', authMiddleware, async (req, res) => {
  const { title, content, imageUrl } = req.body;
  
  try {
    const existingPost = await prisma.post.findUnique({ where: { id: parseInt(req.params.id) } });

    if (!existingPost) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    if (existingPost.authorId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to update this post.' });
    }

    const post = await prisma.post.update({
      where: { id: parseInt(req.params.id) },
      data: {
        title: title !== undefined ? title : existingPost.title,
        content: content !== undefined ? content : existingPost.content,
        imageUrl: imageUrl !== undefined ? imageUrl : existingPost.imageUrl
      }
    });

    res.json(post);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error updating post.' });
  }
});

// Delete post (protected)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const existingPost = await prisma.post.findUnique({ where: { id: parseInt(req.params.id) } });

    if (!existingPost) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    if (existingPost.authorId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to delete this post.' });
    }

    await prisma.post.delete({
      where: { id: parseInt(req.params.id) }
    });

    res.json({ message: 'Post deleted successfully.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error deleting post.' });
  }
});

module.exports = router;
