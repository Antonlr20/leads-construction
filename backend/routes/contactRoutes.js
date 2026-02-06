import { Router } from 'express';
import { submitContact } from '../controllers/contactController.js';
import { validateContact } from '../middlewares/validationMiddleware.js';
import rateLimit from 'express-rate-limit';
const router = Router();
const contactLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 5, message: { success: false, message: 'Trop de demandes' } });
router.post('/', contactLimiter, validateContact, submitContact);
export default router;
