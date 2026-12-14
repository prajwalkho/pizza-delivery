import mongoose from 'mongoose';
export const catalog = {
  bases: [{ name: 'Classic hand-tossed', price: 0 }, { name: 'Thin & crispy', price: 35 }, { name: 'Whole wheat', price: 45 }, { name: 'Cheese burst', price: 75 }, { name: 'Gluten-free', price: 80 }],
  sauces: [{ name: 'Classic tomato', price: 0 }, { name: 'Spicy arrabbiata', price: 15 }, { name: 'Creamy garlic', price: 20 }, { name: 'Smoky BBQ', price: 20 }, { name: 'Pesto', price: 30 }],
  cheeses: [{ name: 'Mozzarella', price: 0 }, { name: 'Extra mozzarella', price: 45 }, { name: 'Vegan cheese', price: 55 }, { name: 'Four cheese blend', price: 65 }],
  vegetables: [{ name: 'Bell peppers', price: 20 }, { name: 'Red onion', price: 15 }, { name: 'Mushrooms', price: 25 }, { name: 'Black olives', price: 20 }, { name: 'Sweet corn', price: 15 }, { name: 'Jalapeños', price: 20 }, { name: 'Spinach', price: 25 }, { name: 'Fresh basil', price: 15 }],
};
const inventorySchema = new mongoose.Schema({
  category: { type: String, enum: Object.keys(catalog), required: true },
  name: { type: String, required: true },
  price: { type: Number, default: 0, min: 0 },
  stock: { type: Number, default: 100, min: 0 },
}, { timestamps: true });
inventorySchema.index({ category: 1, name: 1 }, { unique: true });
export default mongoose.model('Inventory', inventorySchema);
