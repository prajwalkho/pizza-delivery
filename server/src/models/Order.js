import mongoose from 'mongoose';
const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  customerName: String,
  items: [{ name: String, category: String, price: Number }],
  total: { type: Number, required: true },
  status: { type: String, enum: ['Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered', 'Cancelled'], default: 'Order Received' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  paymentId: String,
}, { timestamps: true });
export default mongoose.model('Order', orderSchema);
