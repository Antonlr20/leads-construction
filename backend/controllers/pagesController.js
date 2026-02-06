import pool from '../config/database.js';

export const accueil = (req, res) => res.render('pages/accueil', { title: 'Construction Maisons & Piscines - La Rochelle', currentPage: 'accueil' });
export const maisons = (req, res) => res.render('pages/maisons', { title: 'Construction de Maisons - La Rochelle', currentPage: 'maisons' });
export const piscines = (req, res) => res.render('pages/piscines', { title: 'Construction de Piscines - La Rochelle', currentPage: 'piscines' });
export const zones = async (req, res) => {
    const [zonesList] = await pool.query('SELECT * FROM zones WHERE active = true ORDER BY distance_km');
    res.render('pages/zones', { title: 'Zones d\'intervention - La Rochelle', currentPage: 'zones', zones: zonesList });
};
export const contact = (req, res) => res.render('pages/contact', { title: 'Demande de devis - La Rochelle', currentPage: 'contact' });
