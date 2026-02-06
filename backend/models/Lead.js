import pool from '../config/database.js';

export default {
    async create(data) {
        const [result] = await pool.query('INSERT INTO leads (nom,prenom,email,telephone,ville,code_postal,type_projet,budget,surface,terrain,delai,message,ip_address) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)', [data.nom,data.prenom,data.email,data.telephone,data.ville,data.code_postal,data.type_projet,data.budget,data.surface,data.terrain,data.delai,data.message,data.ip_address]);
        return result.insertId;
    },
    async findAll(filters = {}) {
        let sql = 'SELECT l.*, a.nom as artisan_nom FROM leads l LEFT JOIN artisans a ON l.artisan_id = a.id WHERE 1=1';
        const params = [];
        if (filters.statut) { sql += ' AND l.statut = ?'; params.push(filters.statut); }
        if (filters.type_projet) { sql += ' AND l.type_projet = ?'; params.push(filters.type_projet); }
        if (filters.search) { sql += ' AND (l.nom LIKE ? OR l.prenom LIKE ? OR l.email LIKE ? OR l.ville LIKE ?)'; const s = `%${filters.search}%`; params.push(s,s,s,s); }
        if (filters.artisan_id) { sql += ' AND l.artisan_id = ?'; params.push(filters.artisan_id); }
        if (filters.non_assigne) { sql += ' AND l.artisan_id IS NULL'; }
        sql += ' ORDER BY l.created_at DESC';
        if (filters.limit) { sql += ' LIMIT ? OFFSET ?'; params.push(filters.limit, filters.offset || 0); }
        const [rows] = await pool.query(sql, params);
        return rows;
    },
    async findById(id) { 
        const [rows] = await pool.query('SELECT l.*, a.nom as artisan_nom, a.email as artisan_email, a.telephone as artisan_telephone FROM leads l LEFT JOIN artisans a ON l.artisan_id = a.id WHERE l.id = ?', [id]); 
        return rows[0]; 
    },
    async findByArtisan(artisanId) {
        const [rows] = await pool.query('SELECT * FROM leads WHERE artisan_id = ? ORDER BY created_at DESC', [artisanId]);
        return rows;
    },
    async updateStatus(id, statut) { await pool.query('UPDATE leads SET statut = ? WHERE id = ?', [statut, id]); },
    async assignArtisan(leadId, artisanId) { 
        await pool.query('UPDATE leads SET artisan_id = ?, statut = "contacte" WHERE id = ?', [artisanId, leadId]); 
    },
    async addNote(id, notes) { await pool.query('UPDATE leads SET notes = ? WHERE id = ?', [notes, id]); },
    async delete(id) { await pool.query('DELETE FROM leads WHERE id = ?', [id]); },
    async count(filters = {}) {
        let sql = 'SELECT COUNT(*) as total FROM leads WHERE 1=1';
        const params = [];
        if (filters.statut) { sql += ' AND statut = ?'; params.push(filters.statut); }
        if (filters.type_projet) { sql += ' AND type_projet = ?'; params.push(filters.type_projet); }
        const [rows] = await pool.query(sql, params);
        return rows[0].total;
    },
    async getStats() {
        const [total] = await pool.query('SELECT COUNT(*) as count FROM leads');
        const [month] = await pool.query('SELECT COUNT(*) as count FROM leads WHERE created_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)');
        const [week] = await pool.query('SELECT COUNT(*) as count FROM leads WHERE created_at >= DATE_SUB(NOW(), INTERVAL 1 WEEK)');
        const [nouveau] = await pool.query('SELECT COUNT(*) as count FROM leads WHERE statut = "nouveau"');
        const [nonAssigne] = await pool.query('SELECT COUNT(*) as count FROM leads WHERE artisan_id IS NULL');
        return { total: total[0].count, month: month[0].count, week: week[0].count, nouveau: nouveau[0].count, nonAssigne: nonAssigne[0].count };
    }
};
