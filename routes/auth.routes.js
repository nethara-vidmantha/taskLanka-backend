import express from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/auth.middleware.js';
import { register, login, getProfile, updateProfile, logout } from '../controllers/auth.controller.js';

const router = express.Router();

// ── Validation rules ────────────────────────────────────────

const registerValidation = [
  body('fullName')
    .trim()
    .notEmpty().withMessage('Full name is required')
    .isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please enter a valid email'),

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),

  body('phone')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .matches(/^0\d{9}$/).withMessage('Enter a valid Sri Lankan number (e.g. 0771234567)'),

  body('role')
    .optional()
    .isIn(['customer', 'worker']).withMessage('Role must be either customer or worker'),

  body('language')
    .optional()
    .isIn(['english', 'sinhala', 'tamil']).withMessage('Invalid language selection'),
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please enter a valid email'),

  body('password')
    .notEmpty().withMessage('Password is required'),
];

const updateProfileValidation = [
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),

  body('phone')
    .optional()
    .matches(/^0\d{9}$/).withMessage('Enter a valid Sri Lankan number'),

  body('language')
    .optional()
    .isIn(['english', 'sinhala', 'tamil']).withMessage('Invalid language selection'),
];

// ── Routes ──────────────────────────────────────────────────

// Public routes
router.post('/register', registerValidation, (req, res, next) => {
  console.log('typeof next:', typeof next);
  register(req, res, next);
});
//router.post('/register', registerValidation, register);
router.post('/login',    loginValidation,    login);

// Protected routes (JWT required)
router.get ('/profile', protect, getProfile);
router.put ('/profile', protect, updateProfileValidation, updateProfile);
router.post('/logout',  protect, logout);

export default router;