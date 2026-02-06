import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10
});

export async function initDatabase() {
    const conn = await pool.getConnection();
    try {
        // Table admins
        await conn.query(`CREATE TABLE IF NOT EXISTS admins (id INT AUTO_INCREMENT PRIMARY KEY, username VARCHAR(50) UNIQUE, email VARCHAR(100) UNIQUE, password VARCHAR(255), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
        
        // Table artisans
        await conn.query(`CREATE TABLE IF NOT EXISTS artisans (
            id INT AUTO_INCREMENT PRIMARY KEY,
            nom VARCHAR(100) NOT NULL,
            email VARCHAR(150) UNIQUE NOT NULL,
            telephone VARCHAR(20),
            specialite ENUM('maison','piscine','maison_piscine') DEFAULT 'maison_piscine',
            zone VARCHAR(100) DEFAULT 'La Rochelle 50km',
            password VARCHAR(255) NOT NULL,
            actif BOOLEAN DEFAULT true,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )`);
        
        // Table leads avec artisan_id et notes
        await conn.query(`CREATE TABLE IF NOT EXISTS leads (
            id INT AUTO_INCREMENT PRIMARY KEY,
            nom VARCHAR(100),
            prenom VARCHAR(100),
            email VARCHAR(150),
            telephone VARCHAR(20),
            ville VARCHAR(100),
            code_postal VARCHAR(10),
            type_projet ENUM('maison','piscine','maison_piscine'),
            budget VARCHAR(50),
            surface VARCHAR(50),
            terrain ENUM('oui','non','en_recherche') DEFAULT 'non',
            delai VARCHAR(50),
            message TEXT,
            statut ENUM('nouveau','contacte','en_cours','converti','perdu') DEFAULT 'nouveau',
            source VARCHAR(100) DEFAULT 'site_web',
            ip_address VARCHAR(45),
            artisan_id INT,
            notes TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (artisan_id) REFERENCES artisans(id) ON DELETE SET NULL
        )`);
        
        // Table zones
        await conn.query(`CREATE TABLE IF NOT EXISTS zones (id INT AUTO_INCREMENT PRIMARY KEY, nom VARCHAR(100), code_postal VARCHAR(10), departement VARCHAR(50), distance_km INT, active BOOLEAN DEFAULT true, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
        
        // Ajouter colonnes artisan_id et notes si elles n'existent pas
        try {
            await conn.query('ALTER TABLE leads ADD COLUMN artisan_id INT, ADD FOREIGN KEY (artisan_id) REFERENCES artisans(id) ON DELETE SET NULL');
        } catch(e) {}
        try {
            await conn.query('ALTER TABLE leads ADD COLUMN notes TEXT');
        } catch(e) {}
        
        // Admin par défaut
        const [admins] = await conn.query('SELECT id FROM admins LIMIT 1');
        if (admins.length === 0) {
            const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin123!', 12);
            await conn.query('INSERT INTO admins (username, email, password) VALUES (?, ?, ?)', [process.env.ADMIN_USERNAME || 'admin', 'admin@leads-construction.fr', hash]);
        }
        
        // Zones par défaut
        const [zones] = await conn.query('SELECT id FROM zones LIMIT 1');
        if (zones.length === 0) {
            const defaultZones = [['La Rochelle','17000','Charente-Maritime',0],['Aytré','17440','Charente-Maritime',3],['Lagord','17140','Charente-Maritime',4],['Châtelaillon-Plage','17340','Charente-Maritime',12],['Rochefort','17300','Charente-Maritime',30],['Île de Ré','17410','Charente-Maritime',15],['Île d\'Oléron','17480','Charente-Maritime',45],['Surgères','17700','Charente-Maritime',35],['Marans','17230','Charente-Maritime',25],['Fouras','17450','Charente-Maritime',32]];
            for (const z of defaultZones) await conn.query('INSERT INTO zones (nom,code_postal,departement,distance_km) VALUES (?,?,?,?)', z);
        }
        
        console.log('✅ Base de données initialisée');
    } finally { conn.release(); }
}

export default pool;
