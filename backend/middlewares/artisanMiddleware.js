export const requireArtisan = (req, res, next) => {
    if (!req.session.artisan) return res.redirect('/artisan/login');
    next();
};
