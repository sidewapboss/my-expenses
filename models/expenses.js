const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const expenseSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  description: { type: String },
  date: { type: Date, default: Date.now },
  type: { type: String, enum: ['Food', 'Transport', 'Entertainment', 'Other'], required: true },
  flow: { type: String, enum: ['Expense', 'Income'], required: true },
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);