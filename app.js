import 'dotenv/config';
import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDatabase } from './backend/config/database.js';
import pageRoutes from './backend/routes/pageRoutes.js';
import contactRoutes from './backend/routes/contactRoutes.js';
import adminRoutes from './backend/routes/adminRoutes.js';
import artisanRoutes from './backend/routes/artisanRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'frontend')));
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, httpOnly: true, maxAge: 24 * 60 * 60 * 1000 }
}));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use(limiter);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'frontend/views'));

app.use('/', pageRoutes);
app.use('/contact', contactRoutes);
app.use('/admin', adminRoutes);
app.use('/', artisanRoutes);

app.use((req, res) => res.status(404).render('pages/accueil', { title: 'Page non trouvée', currentPage: '' }));
app.use((err, req, res, next) => {
    console.error('❌ Erreur:', err);
    res.status(500).send('Erreur serveur');
});

initDatabase().then(() => {
    app.listen(PORT, () => console.log(`�� Serveur démarré sur http://localhost:${PORT}`));
}).catch(err => {
    console.error('❌ Erreur initialisation DB:', err);
    process.exit(1);
});
