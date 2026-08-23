const { registerUser } = require('../services/authService');

const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const user = await registerUser({ name, email, password, role });

    res.status(201).json({
      message: 'User registered successfully',
      user,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message || 'Something went wrong' });
  }
};

module.exports = { register };