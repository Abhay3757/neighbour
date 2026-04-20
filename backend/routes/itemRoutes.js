const express = require('express');
const router = express.Router();
const {
  createItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem,
  getMyItems,
} = require('../controllers/itemController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Must come before /:id to avoid treating 'my-items' as an ObjectId
router.get('/my-items', protect, getMyItems);

router.route('/').get(getItems).post(protect, upload.array('images', 5), createItem);

router
  .route('/:id')
  .get(getItemById)
  .put(protect, upload.array('images', 5), updateItem)
  .delete(protect, deleteItem);

module.exports = router;
