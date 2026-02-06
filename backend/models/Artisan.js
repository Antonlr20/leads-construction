import pool from '../config/database.js';
import bcrypt from 'bcrypt';

export default {
    async create(data) {
        const hash = await bcrypt.hash(data.password, 12);
        const [result] = await pool.query(
            'INSERT INTO artisans (nom, email, telephone, specialite, zone, password, actif) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [data.nom, data.email, data.telephone, data.specialite, data.zone, hash, data.actif || 1]
        );
        return result.insertId;
    },
    async findAll() {
        const [rows] = await pool.query('SELECT id, nom, email, telephone, specialite, zone, actif, created_at FROM artisans ORDER BY nom');
        return rows;
    },
    async findById(id) {
        const [rows] = await pool.query('SELECT * FROM artisans WHERE id = ?', [id]);
        return rows[0];
    },
    async findByEmail(email) {
        const [rows] = await pool.query('SELECT * FROM artisans WHERE email = ?', [email]);
        return rows[0];
    },
    async update(id, data) {
        let sql = 'UPDATE artisans SET nom = ?, email = ?, telephone = ?, specialite = ?, zone = ?, actif = ?';
        let params = [data.nom, data.email, data.telephone, data.specialite, data.zone, data.actif];
        if (data.password) {
            const hash = await bcrypt.hash(data.password, 12);
            sql += ', password = ?';
            params.push(hash);
        }
        sql += ' WHERE id = ?';
        params.push(id);
        await pool.query(sql, params);
    },
    async delete(id) {
        await pool.query('DELETE FROM artisans WHERE id = ?', [id]);
    },
    async verifyPassword(password, hash) {
        return bcrypt.compare(password, hash);
    },
    async getStats(artisanId) {
        const [total] = await pool.query('SELECT COUNT(*) as count FROM leads WHERE artisan_id = ?', [artisanId]);
        const [nouveau] = await pool.query('SELECT COUNT(*) as count FROM leads WHERE artisan_id = ? AND statut = "nouveau"', [artisanId]);
        const [converti] = await pool.query('SELECT COUNT(*) as count FROM leads WHERE artisan_id = ? AND statut = "converti"', [artisanId]);
        return { total: total[0].count, nouveau: nouveau[0].count, converti: converti[0].count };
    }
};
