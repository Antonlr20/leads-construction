import { Router } from 'express';
import * as artisan from '../controllers/artisanController.js';
import { requireAuth } from '../middlewares/authMiddleware.js';
import { requireArtisan } from '../middlewares/artisanMiddleware.js';

const router = Router();

// Routes Admin (gestion artisans)
router.get('/admin/artisans', requireAuth, artisan.listArtisans);
router.get('/admin/artisans/new', requireAuth, artisan.createArtisanForm);
router.post('/admin/artisans', requireAuth, artisan.createArtisan);
router.get('/admin/artisans/:id/edit', requireAuth, artisan.editArtisanForm);
router.post('/admin/artisans/:id', requireAuth, artisan.updateArtisan);
router.delete('/admin/artisans/:id', requireAuth, artisan.deleteArtisan);
router.post('/admin/leads/assign', requireAuth, artisan.assignLead);
router.get('/admin/api/artisans', requireAuth, artisan.getArtisansApi);

// Routes Espace Artisan
router.get('/artisan/login', artisan.artisanLoginPage);
router.post('/artisan/login', artisan.artisanLogin);
router.get('/artisan/dashboard', requireArtisan, artisan.artisanDashboard);
router.get('/artisan/leads/:id', requireArtisan, artisan.artisanGetLead);
router.put('/artisan/leads/:id', requireArtisan, artisan.artisanUpdateLead);
router.get('/artisan/logout', artisan.artisanLogout);

export default router;
