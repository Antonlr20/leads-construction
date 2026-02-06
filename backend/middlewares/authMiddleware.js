export const requireAuth = (req, res, next) => {
    if (!req.session.admin) return res.redirect('/admin/login');
    next();
};
