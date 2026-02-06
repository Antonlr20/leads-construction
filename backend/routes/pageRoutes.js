import { Router } from 'express';
import * as pages from '../controllers/pagesController.js';
const router = Router();
router.get('/', pages.accueil);
router.get('/maisons', pages.maisons);
router.get('/piscines', pages.piscines);
router.get('/zones', pages.zones);
router.get('/contact', pages.contact);
export default router;
