import { Router } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import Transaction from '../models/Transaction';
import { parseBulkSMS } from '../utils/parser';

const router = Router();

// Middleware to ensure all routes in this file are authenticated
router.use(authenticateToken);

router.get('/', async (req: AuthRequest, res) => {
    try {
        const userId = req.user?.id;
        const transactions = await Transaction.findAll({
            where: { user_id: userId },
            order: [['date', 'DESC']],
        });
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching transactions' });
    }
});

router.post('/parse', async (req: AuthRequest, res) => {
    try {
        const userId = req.user?.id;
        const { text } = req.body;

        if (!text) {
            return res.status(400).json({ message: 'SMS text is required' });
        }

        const parsedTransactions = parseBulkSMS(text);
        const savedTransactions = [];

        for (const trx of parsedTransactions) {
            const saved = await Transaction.create({
                user_id: userId,
                type: trx.type,
                amount: trx.amount,
                merchant: trx.merchant,
                category: trx.category,
                date: trx.date,
                raw_sms: trx.raw_sms,
            });
            savedTransactions.push(saved);
        }

        res.status(201).json({ message: 'Parsed successfully', count: savedTransactions.length, transactions: savedTransactions });
    } catch (error) {
        res.status(500).json({ message: 'Error parsing transactions', error: (error as any).message });
    }
});

router.delete('/:id', async (req: AuthRequest, res) => {
    try {
        const userId = req.user?.id;
        const { id } = req.params;

        const transaction = await Transaction.findOne({ where: { id, user_id: userId } });
        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found or unauthorized' });
        }

        await transaction.destroy();
        res.json({ message: 'Transaction deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting transaction' });
    }
});

export default router;
