import Admin from '../models/Admin.js';
import Lead from '../models/Lead.js';

export const loginPage = (req, res) => {
    if (req.session.admin) return res.redirect('/admin/dashboard');
    res.render('admin/login', { title: 'Connexion Admin', error: null });
};

export const login = async (req, res) => {
    const { username, password } = req.body;
    const admin = await Admin.findByUsername(username);
    if (!admin || !(await Admin.verifyPassword(password, admin.password))) {
        return res.render('admin/login', { title: 'Connexion Admin', error: 'Identifiants incorrects' });
    }
    req.session.admin = { id: admin.id, username: admin.username };
    res.redirect('/admin/dashboard');
};

export const dashboard = async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = 15;
    const filters = { statut: req.query.statut, type_projet: req.query.type, search: req.query.search, limit, offset: (page - 1) * limit };
    const [leads, total, stats] = await Promise.all([Lead.findAll(filters), Lead.count(filters), Lead.getStats()]);
    const totalPages = Math.ceil(total / limit);
    res.render('admin/dashboard', { title: 'Dashboard', leads, stats, currentPage: page, totalPages, filters: req.query, admin: req.session.admin });
};

export const getLead = async (req, res) => {
    const lead = await Lead.findById(req.params.id);
    res.json({ success: !!lead, lead });
};

export const updateLeadStatus = async (req, res) => {
    await Lead.updateStatus(req.params.id, req.body.statut);
    res.json({ success: true });
};

export const deleteLead = async (req, res) => {
    await Lead.delete(req.params.id);
    res.json({ success: true });
};

export const logout = (req, res) => {
    req.session.destroy();
    res.redirect('/admin/login');
};
