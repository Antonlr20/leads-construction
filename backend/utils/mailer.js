import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: process.env.SMTP_SECURE === 'true',
    auth: { 
        user: process.env.SMTP_USER, 
        pass: process.env.SMTP_PASS 
    },
    tls: {
        rejectUnauthorized: false
    }
});

export const sendLeadNotification = async (lead) => {
    const typeLabels = { maison: 'Maison', piscine: 'Piscine', maison_piscine: 'Maison + Piscine' };
    try {
        await transporter.sendMail({
            from: process.env.SMTP_FROM,
            to: process.env.ADMIN_EMAIL,
            subject: `���️ Nouveau lead: ${lead.prenom} ${lead.nom} - ${typeLabels[lead.type_projet]}`,
            html: `<h2>Nouveau lead reçu</h2><p><strong>Contact:</strong> ${lead.prenom} ${lead.nom}</p><p><strong>Email:</strong> ${lead.email}</p><p><strong>Tél:</strong> ${lead.telephone}</p><p><strong>Ville:</strong> ${lead.ville} (${lead.code_postal})</p><p><strong>Projet:</strong> ${typeLabels[lead.type_projet]}</p><p><strong>Budget:</strong> ${lead.budget || 'Non précisé'}</p><p><strong>Message:</strong> ${lead.message || 'Aucun'}</p>`
        });
        console.log('✅ Email admin envoyé');
    } catch (error) {
        console.error('❌ Erreur email admin:', error.message);
    }
};

export const sendConfirmation = async (lead) => {
    try {
        await transporter.sendMail({
            from: process.env.SMTP_FROM,
            to: lead.email,
            subject: 'Votre demande de devis - Leads Construction La Rochelle',
            html: `<h2>Bonjour ${lead.prenom},</h2><p>Nous avons bien reçu votre demande de devis et vous en remercions.</p><p>Notre équipe vous contactera dans les plus brefs délais.</p><p>Cordialement,<br>L'équipe Leads Construction</p>`
        });
        console.log('✅ Email confirmation envoyé');
    } catch (error) {
        console.error('❌ Erreur email confirmation:', error.message);
    }
};

export const sendArtisanNotification = async (artisan, lead) => {
    const typeLabels = { maison: 'Maison', piscine: 'Piscine', maison_piscine: 'Maison + Piscine' };
    try {
        await transporter.sendMail({
            from: process.env.SMTP_FROM,
            to: artisan.email,
            subject: `��� Nouveau lead assigné: ${lead.prenom} ${lead.nom}`,
            html: `
                <h2>Bonjour ${artisan.nom},</h2>
                <p>Un nouveau lead vous a été assigné !</p>
                <hr>
                <h3>Détails du client</h3>
                <p><strong>Nom:</strong> ${lead.prenom} ${lead.nom}</p>
                <p><strong>Email:</strong> <a href="mailto:${lead.email}">${lead.email}</a></p>
                <p><strong>Téléphone:</strong> <a href="tel:${lead.telephone}">${lead.telephone}</a></p>
                <p><strong>Ville:</strong> ${lead.ville} (${lead.code_postal})</p>
                <hr>
                <h3>Projet</h3>
                <p><strong>Type:</strong> ${typeLabels[lead.type_projet]}</p>
                <p><strong>Budget:</strong> ${lead.budget || 'Non précisé'}</p>
                <p><strong>Délai:</strong> ${lead.delai || 'Non précisé'}</p>
                <p><strong>Message:</strong> ${lead.message || 'Aucun'}</p>
                <hr>
                <p>Connectez-vous à votre espace artisan pour gérer ce lead.</p>
                <p>Cordialement,<br>L'équipe Leads Construction</p>
            `
        });
        console.log('✅ Email artisan envoyé');
    } catch (error) {
        console.error('❌ Erreur email artisan:', error.message);
    }
};
