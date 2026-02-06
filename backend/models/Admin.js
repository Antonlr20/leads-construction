import pool from '../config/database.js';
import bcrypt from 'bcrypt';

export default {
    async findByUsername(username) {
        const [rows] = await pool.query('SELECT * FROM admins WHERE username = ?', [username]);
        return rows[0];
    },
    async verifyPassword(password, hash) {
        return bcrypt.compare(password, hash);
    }
};
