import { Router } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import Transaction from '../models/Transaction';
import User from '../models/User';
import { Op } from 'sequelize';

const router = Router();
router.use(authenticateToken);

router.get('/stats', async (req: AuthRequest, res) => {
    try {
        const userId = req.user?.id;
        const user = await User.findByPk(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const transactions = await Transaction.findAll({ where: { user_id: userId } });

        let totalIncome = 0;
        let totalExpense = 0;
        let currentMonthExpense = 0;

        // Process all transactions
        transactions.forEach(t => {
            if (t.type === 'credit') {
                totalIncome += t.amount;
            } else {
                totalExpense += t.amount;
                if (new Date(t.date) >= startOfMonth) {
                    currentMonthExpense += t.amount;
                }
            }
        });

        const balance = totalIncome - totalExpense;

        // Financial Health Score Calculation (Simplified logic)
        // Positive balance increases score, keeping monthly expenses under budget increases score
        let healthScore = 70; // Base score
        if (balance > 0) healthScore += 10;
        if (user.monthly_budget > 0) {
            const budgetRatio = currentMonthExpense / user.monthly_budget;
            if (budgetRatio < 0.5) healthScore += 20;
            else if (budgetRatio < 0.8) healthScore += 10;
            else if (budgetRatio > 1) healthScore -= 20;
        }
        healthScore = Math.max(0, Math.min(100, healthScore)); // Clamp between 0 and 100

        const budgetExceeded = user.monthly_budget > 0 && currentMonthExpense >= (user.monthly_budget * 0.8);

        res.json({
            totalIncome,
            totalExpense,
            balance,
            currentMonthExpense,
            budget: user.monthly_budget,
            healthScore,
            alerts: budgetExceeded ? ['You have exceeded 80% of your monthly budget!'] : [],
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching dashboard stats' });
    }
});

router.get('/charts', async (req: AuthRequest, res) => {
    try {
        const userId = req.user?.id;
        const transactions = await Transaction.findAll({
            where: { user_id: userId, type: 'debit' },
        });

        const categoryBreakdown: Record<string, number> = {};

        transactions.forEach(t => {
            categoryBreakdown[t.category] = (categoryBreakdown[t.category] || 0) + t.amount;
        });

        const pieChart = Object.keys(categoryBreakdown).map(key => ({
            name: key,
            value: categoryBreakdown[key],
        }));

        // Grouping by date for line chart (last 7 days simply)
        // Could be expanded for actual monthly graphs
        const dailyExpenses: Record<string, number> = {};
        transactions.forEach(t => {
            const d = new Date(t.date).toISOString().split('T')[0];
            dailyExpenses[d] = (dailyExpenses[d] || 0) + t.amount;
        });

        const lineChart = Object.keys(dailyExpenses).sort().map(d => ({
            date: d,
            amount: dailyExpenses[d],
        }));

        res.json({ pieChart, lineChart });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching charts data' });
    }
});

export default router;
