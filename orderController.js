const Order = require('../models/Order');
const AppError = require('../utils/AppError');

const ALLOWED_STATUSES = ['pending', 'shipped', 'delivered'];


const createOrder = async (req, res, next) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return next(new AppError('Order must include a non-empty items array', 400));
    }

    const sanitizedItems = items.map((item) => ({
      name: item?.name,
      quantity: Number(item?.quantity),
      price: Number(item?.price),
    }));

    const hasInvalidItem = sanitizedItems.some(
      (item) =>
        !item.name ||
        !Number.isFinite(item.quantity) ||
        item.quantity < 1 ||
        !Number.isFinite(item.price) ||
        item.price < 0
    );

    if (hasInvalidItem) {
      return next(
        new AppError(
          'Each order item must have a valid name, quantity (>= 1), and price (>= 0)',
          400
        )
      );
    }

    const computedTotal = sanitizedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const totalAmount = Math.round(computedTotal * 100) / 100;

    const order = await Order.create({
      userId: req.user._id,
      items: sanitizedItems,
      totalAmount,
      status: 'pending',
    });

    const populatedOrder = await order.populate('userId', 'name email role');

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: populatedOrder,
    });
  } catch (err) {
    return next(err);
  }
};


const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id })
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (err) {
    return next(err);
  }
};


const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status || !ALLOWED_STATUSES.includes(status)) {
      return next(
        new AppError(`Status must be one of: ${ALLOWED_STATUSES.join(', ')}`, 400)
      );
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('userId', 'name email role');

    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    return res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
      data: order,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  updateOrderStatus,
};
