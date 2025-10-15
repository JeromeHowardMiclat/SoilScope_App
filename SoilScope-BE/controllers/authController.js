import * as authService from '../services/authService.js';
import * as emailService from '../services/emailService.js';

export async function register(req, res) {
  try {
    const result = await authService.registerUser(req.body);
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function login(req, res) {
  try {
    const result = await authService.loginUser(req.body);
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    const code = await authService.generateResetCode(email);

    res.json({
      message: 'Test mode: reset code generated.',
      testCode: code
    });

  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
}

export async function resetPassword(req, res) {
  try {
    await authService.resetPassword(req.body);
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

// ⬅️ NEW: Update profile endpoint
export async function updateProfile(req, res) {
  try {
    const result = await authService.updateUserProfile(req.body);
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}
