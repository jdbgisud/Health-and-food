import { query } from '../config/database.js';

export const listProductsPublic = async (req, res) => {
  try {
    const result = await query(
      `SELECT id, name, calories, protein, fat, carbs, price, image_url
       FROM products
       ORDER BY name ASC`
    );

    const products = result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      calories: Number(row.calories),
      protein: Number(row.protein),
      fat: Number(row.fat),
      carbs: Number(row.carbs),
      price: Number(row.price ?? 0),
      imageUrl: row.image_url,
    }));

    res.json({ products });
  } catch (err) {
    console.error('List products public error:', err);
    res.status(500).json({ error: 'Ошибка загрузки товаров' });
  }
};
