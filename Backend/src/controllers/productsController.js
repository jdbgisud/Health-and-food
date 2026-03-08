import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { query } from '../config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const listProducts = async (req, res) => {
  try {
    const result = await query(
      `SELECT id, name, calories, protein, fat, carbs, price, image_url, created_at, updated_at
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
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));

    res.json({ products });
  } catch (err) {
    console.error('List products error:', err);
    res.status(500).json({ error: 'Ошибка загрузки товаров' });
  }
};

export const createProduct = async (req, res) => {
  try {
    const { name, calories, protein, fat, carbs, price, imageUrl } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Название обязательно' });
    }

    const result = await query(
      `INSERT INTO products (name, calories, protein, fat, carbs, price, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, name, calories, protein, fat, carbs, price, image_url, created_at`,
      [
        name.trim(),
        parseInt(calories, 10) || 0,
        parseFloat(protein) || 0,
        parseFloat(fat) || 0,
        parseFloat(carbs) || 0,
        parseFloat(price) || 0,
        imageUrl?.trim() || null,
      ]
    );

    const row = result.rows[0];
    res.status(201).json({
      product: {
        id: row.id,
        name: row.name,
        calories: Number(row.calories),
        protein: Number(row.protein),
        fat: Number(row.fat),
        carbs: Number(row.carbs),
        price: Number(row.price ?? 0),
        imageUrl: row.image_url,
        createdAt: row.created_at,
      },
    });
  } catch (err) {
    console.error('Create product error:', err);
    res.status(500).json({ error: 'Ошибка создания товара' });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { name, calories, protein, fat, carbs, price, imageUrl } = req.body;

    const result = await query(
      `UPDATE products
       SET name = COALESCE(NULLIF(TRIM($1), ''), name),
           calories = COALESCE($2::integer, calories),
           protein = COALESCE($3::decimal, protein),
           fat = COALESCE($4::decimal, fat),
           carbs = COALESCE($5::decimal, carbs),
           price = COALESCE($6::decimal, price),
           image_url = COALESCE(NULLIF(TRIM($7), ''), image_url),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING id, name, calories, protein, fat, carbs, price, image_url, updated_at`,
      [
        name?.trim(),
        calories != null ? parseInt(calories, 10) : null,
        protein != null ? parseFloat(protein) : null,
        fat != null ? parseFloat(fat) : null,
        carbs != null ? parseFloat(carbs) : null,
        price != null ? parseFloat(price) : null,
        imageUrl?.trim() || null,
        id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    const row = result.rows[0];
    res.json({
      product: {
        id: row.id,
        name: row.name,
        calories: Number(row.calories),
        protein: Number(row.protein),
        fat: Number(row.fat),
        carbs: Number(row.carbs),
        price: Number(row.price ?? 0),
        imageUrl: row.image_url,
        updatedAt: row.updated_at,
      },
    });
  } catch (err) {
    console.error('Update product error:', err);
    res.status(500).json({ error: 'Ошибка обновления товара' });
  }
};

export const uploadProductImage = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'Выберите изображение' });
    }

    const imageUrl = `/uploads/products/${file.filename}`;

    const selectResult = await query(
      'SELECT image_url FROM products WHERE id = $1',
      [id]
    );

    if (selectResult.rows.length === 0) {
      fs.unlinkSync(file.path);
      return res.status(404).json({ error: 'Товар не найден' });
    }

    const oldPath = selectResult.rows[0].image_url;
    if (oldPath && !oldPath.startsWith('http')) {
      const fullPath = path.join(__dirname, '../..', oldPath.replace(/^\//, ''));
      if (fs.existsSync(fullPath)) {
        try {
          fs.unlinkSync(fullPath);
        } catch (e) {
          console.warn('Could not delete old image:', e.message);
        }
      }
    }

    const result = await query(
      `UPDATE products SET image_url = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2
       RETURNING id, name, calories, protein, fat, carbs, price, image_url, updated_at`,
      [imageUrl, id]
    );

    const row = result.rows[0];
    res.json({
      product: {
        id: row.id,
        name: row.name,
        calories: Number(row.calories),
        protein: Number(row.protein),
        fat: Number(row.fat),
        carbs: Number(row.carbs),
        price: Number(row.price ?? 0),
        imageUrl: row.image_url,
        updatedAt: row.updated_at,
      },
    });
  } catch (err) {
    console.error('Upload image error:', err);
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Ошибка загрузки изображения' });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    const selectResult = await query(
      'SELECT image_url FROM products WHERE id = $1',
      [id]
    );

    const result = await query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    const imgPath = selectResult.rows[0]?.image_url;
    if (imgPath && !imgPath.startsWith('http')) {
      const fullPath = path.join(__dirname, '../..', imgPath.replace(/^\//, ''));
      if (fs.existsSync(fullPath)) {
        try {
          fs.unlinkSync(fullPath);
        } catch (e) {
          console.warn('Could not delete product image:', e.message);
        }
      }
    }

    res.json({ message: 'Товар удалён' });
  } catch (err) {
    console.error('Delete product error:', err);
    res.status(500).json({ error: 'Ошибка удаления товара' });
  }
};
