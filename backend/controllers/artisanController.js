import Artisan from '../models/Artisan.js';
import Lead from '../models/Lead.js';
import { sendArtisanNotification } from '../utils/mailer.js';

// Admin: Liste des artisans
export const listArtisans = async (req, res) => {
    const artisans = await Artisan.findAll();
    res.render('admin/artisans', { title: 'Gestion des artisans', artisans, admin: req.session.admin });
};

// Admin: Formulaire ajout artisan
export const createArtisanForm = (req, res) => {
    res.render('admin/artisan-form', { title: 'Ajouter un artisan', artisan: null, admin: req.session.admin, error: null });
};

// Admin: Créer artisan
export const createArtisan = async (req, res) => {
    try {
        const existing = await Artisan.findByEmail(req.body.email);
        if (existing) {
            return res.render('admin/artisan-form', { title: 'Ajouter un artisan', artisan: req.body, admin: req.session.admin, error: 'Cet email existe déjà' });
        }
        await Artisan.create(req.body);
        res.redirect('/admin/artisans');
    } catch (error) {
        console.error('Erreur création artisan:', error);
        res.render('admin/artisan-form', { title: 'Ajouter un artisan', artisan: req.body, admin: req.session.admin, error: 'Erreur lors de la création' });
    }
};

// Admin: Formulaire modification artisan
export const editArtisanForm = async (req, res) => {
    const artisan = await Artisan.findById(req.params.id);
    if (!artisan) return res.redirect('/admin/artisans');
    res.render('admin/artisan-form', { title: 'Modifier l\'artisan', artisan, admin: req.session.admin, error: null });
};

// Admin: Modifier artisan
export const updateArtisan = async (req, res) => {
    try {
        await Artisan.update(req.params.id, req.body);
        res.redirect('/admin/artisans');
    } catch (error) {
        console.error('Erreur modification artisan:', error);
        const artisan = await Artisan.findById(req.params.id);
        res.render('admin/artisan-form', { title: 'Modifier l\'artisan', artisan, admin: req.session.admin, error: 'Erreur lors de la modification' });
    }
};

// Admin: Supprimer artisan
export const deleteArtisan = async (req, res) => {
    await Artisan.delete(req.params.id);
    res.json({ success: true });
};

// Admin: Assigner un lead à un artisan
export const assignLead = async (req, res) => {
    try {
        const { leadId, artisanId } = req.body;
        await Lead.assignArtisan(leadId, artisanId);
        
        // Envoyer notification à l'artisan
        const lead = await Lead.findById(leadId);
        const artisan = await Artisan.findById(artisanId);
        if (artisan && lead) {
            sendArtisanNotification(artisan, lead).catch(console.error);
        }
        
        res.json({ success: true });
    } catch (error) {
        console.error('Erreur assignation:', error);
        res.json({ success: false, error: 'Erreur lors de l\'assignation' });
    }
};

// Admin: API liste artisans pour select
export const getArtisansApi = async (req, res) => {
    const artisans = await Artisan.findAll();
    res.json({ success: true, artisans: artisans.filter(a => a.actif) });
};

// Artisan: Page login
export const artisanLoginPage = (req, res) => {
    if (req.session.artisan) return res.redirect('/artisan/dashboard');
    res.render('artisan/login', { title: 'Espace Artisan - Connexion', error: null });
};

// Artisan: Login
export const artisanLogin = async (req, res) => {
    const { email, password } = req.body;
    const artisan = await Artisan.findByEmail(email);
    if (!artisan || !artisan.actif || !(await Artisan.verifyPassword(password, artisan.password))) {
        return res.render('artisan/login', { title: 'Espace Artisan - Connexion', error: 'Identifiants incorrects ou compte désactivé' });
    }
    req.session.artisan = { id: artisan.id, nom: artisan.nom, email: artisan.email };
    res.redirect('/artisan/dashboard');
};

// Artisan: Dashboard
export const artisanDashboard = async (req, res) => {
    const leads = await Lead.findByArtisan(req.session.artisan.id);
    const stats = await Artisan.getStats(req.session.artisan.id);
    res.render('artisan/dashboard', { title: 'Mon Espace Artisan', leads, stats, artisan: req.session.artisan });
};

// Artisan: Voir détail lead
export const artisanGetLead = async (req, res) => {
    const lead = await Lead.findById(req.params.id);
    if (!lead || lead.artisan_id !== req.session.artisan.id) {
        return res.json({ success: false, error: 'Lead non trouvé' });
    }
    res.json({ success: true, lead });
};

// Artisan: Mettre à jour statut lead
export const artisanUpdateLead = async (req, res) => {
    const lead = await Lead.findById(req.params.id);
    if (!lead || lead.artisan_id !== req.session.artisan.id) {
        return res.json({ success: false, error: 'Lead non trouvé' });
    }
    await Lead.updateStatus(req.params.id, req.body.statut);
    if (req.body.notes) {
        await Lead.addNote(req.params.id, req.body.notes);
    }
    res.json({ success: true });
};

// Artisan: Logout
export const artisanLogout = (req, res) => {
    req.session.destroy();
    res.redirect('/artisan/login');
};
