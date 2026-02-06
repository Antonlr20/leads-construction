import validator from 'validator';

export const validateContact = (req, res, next) => {
    const { nom, prenom, email, telephone, ville, code_postal, type_projet } = req.body;
    const errors = [];
    if (!nom || nom.length < 2) errors.push('Nom invalide');
    if (!prenom || prenom.length < 2) errors.push('Prénom invalide');
    if (!validator.isEmail(email)) errors.push('Email invalide');
    if (!telephone || telephone.length < 10) errors.push('Téléphone invalide');
    if (!ville) errors.push('Ville requise');
    if (!code_postal || !/^\d{5}$/.test(code_postal)) errors.push('Code postal invalide');
    if (!['maison', 'piscine', 'maison_piscine'].includes(type_projet)) errors.push('Type de projet invalide');
    if (errors.length > 0) return res.status(400).json({ success: false, errors });
    req.body.nom = validator.escape(nom.trim());
    req.body.prenom = validator.escape(prenom.trim());
    req.body.email = validator.normalizeEmail(email);
    req.body.ville = validator.escape(ville.trim());
    next();
};
