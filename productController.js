const Product = require('../models/Product');
const AppError = require('../utils/AppError');


const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getProducts = async (req, res, next) => {
  try {
    const filter = {};
    const { category, maxPrice } = req.query;

    if (category !== undefined && String(category).trim() !== '') {
      const escapedCategory = escapeRegex(String(category).trim());
      filter.category = { $regex: new RegExp(`^${escapedCategory}$`, 'i') };
    }

    if (maxPrice !== undefined && String(maxPrice).trim() !== '') {
      const parsedMaxPrice = Number(maxPrice);
      if (!Number.isFinite(parsedMaxPrice) || parsedMaxPrice < 0) {
        return next(new AppError('maxPrice query parameter must be a non-negative number', 400));
      }
      filter.price = { $lte: parsedMaxPrice };
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (err) {
    return next(err);
  }
};


const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (err) {
    return next(err);
  }
};


const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, category, stock, image } = req.body;

    const product = await Product.create({
      name,
      description,
      price,
      category,
      stock,
      image,
    });

    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (err) {
    return next(err);
  }
};


const updateProduct = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'description', 'price', 'category', 'stock', 'image'];
    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return next(new AppError('Please provide at least one valid field to update', 400));
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: product,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * DELETE /api/products/:id
 * Delete a product by ID (Admin only).
 */
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    return res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
      data: { id: product._id },
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
