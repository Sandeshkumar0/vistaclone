const { asyncHandler } = require('../utils/asyncHandler');
const adminService = require('../services/adminService');

const getDashboardStats = asyncHandler(async (req, res) => {
  const stats = await adminService.getStats();
  const recentProducts = await adminService.getRecentProducts();

  res.json({ stats, recentProducts });
});

const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await adminService.getAllOrders();
  res.json({ orders });
});

const getAllUsers = asyncHandler(async (req, res) => {
  const users = await adminService.getAllUsers();
  res.json({ users });
});

module.exports = {
  getDashboardStats,
  getAllOrders,
  getAllUsers,
};
