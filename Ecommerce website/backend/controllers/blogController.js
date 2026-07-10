const { db } = require('../config/db');

// @desc    Get all blog articles
// @route   GET /api/blogs
// @access  Public
exports.getBlogs = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const snapshot = await db.collection('blogs').get();
    let blogsList = [];

    snapshot.forEach(doc => {
      blogsList.push(doc.data());
    });

    if (category) {
      blogsList = blogsList.filter(b => b.category.toLowerCase() === category.toLowerCase());
    }

    if (search) {
      const term = search.toLowerCase();
      blogsList = blogsList.filter(b => 
        b.title.toLowerCase().includes(term) || 
        b.content.toLowerCase().includes(term)
      );
    }

    // Sort by publication date descending
    blogsList.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

    res.json({
      success: true,
      blogs: blogsList
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single blog post by slug
// @route   GET /api/blogs/:slug
// @access  Public
exports.getBlogBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const snapshot = await db.collection('blogs').where('slug', '==', slug).get();

    if (snapshot.size === 0) {
      return res.status(404).json({ success: false, message: 'Blog article not found' });
    }

    const blog = snapshot.docs[0].data();

    res.json({
      success: true,
      blog
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new blog post
// @route   POST /api/blogs/admin
// @access  Private/Admin
exports.createBlog = async (req, res, next) => {
  try {
    const { title, category, content, featuredImage, author } = req.body;

    if (!title || !category || !content) {
      return res.status(400).json({ success: false, message: 'Title, category, and content are required' });
    }

    const blogId = 'blog_' + Math.random().toString(36).substring(2, 15);
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const newBlog = {
      blogId,
      title,
      slug,
      category,
      content,
      featuredImage: featuredImage || 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=800&q=80',
      author: author || 'UmbrellaHub Staff',
      publishedAt: new Date().toISOString()
    };

    await db.collection('blogs').doc(blogId).set(newBlog);

    res.status(201).json({
      success: true,
      message: 'Blog post created successfully',
      blog: newBlog
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a blog post
// @route   DELETE /api/blogs/admin/:id
// @access  Private/Admin
exports.deleteBlog = async (req, res, next) => {
  try {
    const blogId = req.params.id;
    const blogRef = db.collection('blogs').doc(blogId);
    const blogDoc = await blogRef.get();

    if (!blogDoc.exists) {
      return res.status(404).json({ success: false, message: 'Blog post not found' });
    }

    await blogRef.delete();

    res.json({
      success: true,
      message: 'Blog post deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
