
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const pool = require('./database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// Simple test endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Homework 4 backend is running' });
});


app.post('/auth/signup', async (req, res) => {
  const { email, password } = req.body;

  if (typeof email !== 'string' || typeof password !== 'string' ||
      !email.trim() || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    // Check whether the email is already registered
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({ message: 'User already exists' });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save the new user
    const result = await pool.query(
      'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id',
      [email, hashedPassword]
    );

    // Create a JWT token
    const token = jwt.sign(
      { id: result.rows[0].id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.status(201).json({ token });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (typeof email !== 'string' || typeof password !== 'string' ||
      !email.trim() || !password) {
    return res.status(400).json({
      message: 'Email and password are required'
    });
  }

  try {
    // Find the user by email
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    const user = result.rows[0];

    // Compare the password with the stored hash
    const correctPassword = await bcrypt.compare(
      password,
      user.password
    );

    if (!correctPassword) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    // Create a JWT token
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({ token });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});


function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Authentication required'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const user = jwt.verify(token, process.env.JWT_SECRET);
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({
      message: 'Invalid or expired token'
    });
  }
}

app.get('/protected', authenticateToken, (req, res) => {
  res.json({
    message: 'You are logged in',
    userId: req.user.id
  });
});


 // Get all posts
app.get('/posts', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM posts ORDER BY created_at DESC, id DESC'
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get one post by ID
app.get('/posts/:id', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM posts WHERE id = $1',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});


app.put('/posts/:id', authenticateToken, async (req, res) => {
  const { body } = req.body;
  const id = req.params.id;

  if (typeof body !== 'string' || !body.trim()) {
    return res.status(400).json({
      message: 'Post body is required'
    });
  }

  try {
    const result = await pool.query(
      'UPDATE posts SET body = $1 WHERE id = $2 RETURNING *',
      [body, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Post not found'
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});


app.delete('/posts/:id', authenticateToken, async (req, res) => {
  const id = req.params.id;

  try {
    const result = await pool.query(
      'DELETE FROM posts WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Post not found'
      });
    }

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});


app.delete('/posts', authenticateToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM posts');

    res.json({ message: 'All posts deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});


 // Add a new post
app.post('/posts', authenticateToken, async (req, res) => {
  const { body } = req.body;

  if (typeof body !== 'string' || !body.trim()) {
    return res.status(400).json({
      message: 'Post body is required'
    });
  }

  try {
    const result = await pool.query(
      'INSERT INTO posts (body) VALUES ($1) RETURNING *',
      [body.trim()]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});



// Create the required tables automatically
async function createTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password TEXT NOT NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS posts (
      id SERIAL PRIMARY KEY,
      body TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log('Database tables are ready');
}

// Start only after database setup succeeds
async function startServer() {
  try {
    await createTables();

    app.listen(port, () => {
      console.log('Server running on http://localhost:' + port);
    });
  } catch (error) {
    console.error('Could not start server:', error.message);
    process.exitCode = 1;
    await pool.end();
  }
}


startServer();
