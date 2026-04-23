const User = require('../models/users');
const Expense = require('../models/expenses');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'Email already in use' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, password: hashedPassword });
        if (!user) {
            return res.json({
                success: false,
                message: 'User registration failed'
            });
        }
        res.json({
            success: true,
            message: 'User registered successfully'
        });
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        });
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        const isMatch = await bcrypt.compare(password, user.password);
        if (!user || !isMatch) {
            return res.json({
                success: false,
                message: 'Invalid email or password'
            });
        }
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({
            success: true,
            token
        });
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        });
    }
};
const addExpense = async (req, res) => {
    try {
        const { amount, description, date, type, flow, user_id } = req.body;
        const expense = await Expense.create({ user: user_id, amount, description, date, type, flow });
        if (!expense) {
            return res.json({
                success: false,
                message: 'Failed to add expense'
            });
        }
        res.json({
            success: true,
            message: 'Expense added successfully',
            expense
        });
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        });
    }
};
const getExpenses = async (req, res) => {
    try {
        const { user_id, page, limit=20 } = req.body;
        const expenses = await Expense.find({ user: user_id })
            .skip((page - 1) * limit)
            .limit(limit);
        res.json({
            success: true,
            expenses
        });
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        });
    }
};
const getExpenseById = async (req, res) => {
    try {
        const { expense_id } = req.params;
        const expense = await Expense.findById(expense_id);
        if (!expense) {
            return res.json({
                success: false,
                message: 'Expense not found'
            });
        }
        res.json({
            success: true,
            expense
        });
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        });
    }
};
const deleteExpense = async (req, res) => {
    try {
        const { expense_id } = req.params;
        const expense = await Expense.findByIdAndDelete(expense_id);
        if (!expense) {
            return res.json({
                success: false,
                message: 'Expense not found'
            });
        }
        res.json({
            success: true,
            message: 'Expense deleted successfully'
        });
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        });
    }
};
const updateExpense = async (req, res) => {
    try {
        const { amount, description, date, type, flow, expense_id } = req.body;
        const expense = await Expense.findByIdAndUpdate(expense_id, { amount, description, date, type, flow }, { new: true });
        if (!expense) {
            return res.json({
                success: false,
                message: 'Expense not found'
            });
        }
        res.json({
            success: true,
            message: 'Expense updated successfully',
            expense
        });
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        });
    }
};
const getExpenseSummary = async (req, res) => {
    try {
        const { user_id, month, year } = req.body;
        const expenses = await Expense.find({ user: user_id, date: { $gte: new Date(year, month - 1, 1), $lt: new Date(year, month, 1) } });
        const summary = expenses.reduce((acc, expense) => {
            acc[expense.type] = (acc[expense.type] || 0) + expense.amount;
            return acc;
        }, {});
        res.json({
            success: true,
            summary
        });
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    registerUser,
    loginUser,
    addExpense,
    getExpenses,
    getExpenseById,
    deleteExpense,
    getExpenseSummary,
    updateExpense
};