import Lead from '../models/Lead.js';
import { sendLeadNotification, sendConfirmation } from '../utils/mailer.js';

export const submitContact = async (req, res) => {
    try {
        console.log('Ì≥• Nouvelle demande re√ßue:', req.body);
        
        const leadData = { ...req.body, ip_address: req.ip };
        const leadId = await Lead.create(leadData);
        const lead = await Lead.findById(leadId);
        
        console.log('‚úÖ Lead cr√©√© avec ID:', leadId);
        console.log('Ì≥ß Envoi des emails...');
        
        // Envoyer les emails
        await sendLeadNotification(lead);
        await sendConfirmation(lead);
        
        res.json({ success: true, message: 'Demande envoy√©e avec succ√®s' });
    } catch (error) {
        console.error('‚ùå Erreur soumission:', error);
        res.status(500).json({ success: false, message: 'Erreur lors de l\'envoi' });
    }
};
