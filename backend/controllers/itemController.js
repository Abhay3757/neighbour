const Item = require('../models/Item');

// @desc    Create a new item listing
// @route   POST /api/items
// @access  Private
const createItem = async (req, res, next) => {
  try {
    const { name, description, category, availability, address, coordinates, depositAmount } =
      req.body;

    const images = req.files
      ? req.files.map((file) => ({
          url: `/uploads/${file.filename}`,
          publicId: file.filename,
        }))
      : [];

    let parsedCoordinates = [0, 0];
    if (coordinates) {
      parsedCoordinates = typeof coordinates === 'string' ? JSON.parse(coordinates) : coordinates;
    }

    const item = await Item.create({
      name,
      description,
      category,
      images,
      availability: availability !== undefined ? availability : true,
      location: {
        type: 'Point',
        coordinates: parsedCoordinates,
        address: address || '',
      },
      depositAmount: depositAmount || 0,
      owner: req.user._id,
    });

    await item.populate('owner', 'name avatar rating location');
    res.status(201).json(item);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all items with search, filter, and pagination
// @route   GET /api/items
// @access  Public
const getItems = async (req, res, next) => {
  try {
    const {
      keyword,
      category,
      available,
      lat,
      lng,
      distance,
      page = 1,
      limit = 12,
    } = req.query;

    const query = {};

    if (keyword) {
      query.$text = { $search: keyword };
    }

    if (category) {
      query.category = category;
    }

    if (available !== undefined) {
      query.availability = available === 'true';
    }

    // Geo-based filtering — only apply if keyword is not used (text index + $near conflict)
    if (lat && lng && !keyword) {
      const maxDistance = distance ? parseInt(distance) * 1000 : 10000; // km → metres
      query['location'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: maxDistance,
        },
      };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Item.countDocuments(query);
    const items = await Item.find(query)
      .populate('owner', 'name avatar rating location')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      items,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      total,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single item by ID
// @route   GET /api/items/:id
// @access  Public
const getItemById = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).populate(
      'owner',
      'name avatar rating location bio numReviews'
    );
    if (!item) {
      res.status(404);
      throw new Error('Item not found');
    }
    res.json(item);
  } catch (error) {
    next(error);
  }
};

// @desc    Update an item
// @route   PUT /api/items/:id
// @access  Private
const updateItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      res.status(404);
      throw new Error('Item not found');
    }

    if (item.owner.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to update this item');
    }

    const { name, description, category, availability, address, coordinates, depositAmount } =
      req.body;

    if (name) item.name = name;
    if (description) item.description = description;
    if (category) item.category = category;
    if (availability !== undefined) item.availability = availability === true || availability === 'true';
    if (depositAmount !== undefined) item.depositAmount = depositAmount;

    if (address || coordinates) {
      let parsedCoordinates = item.location.coordinates;
      if (coordinates) {
        parsedCoordinates =
          typeof coordinates === 'string' ? JSON.parse(coordinates) : coordinates;
      }
      item.location = {
        type: 'Point',
        coordinates: parsedCoordinates,
        address: address || item.location.address,
      };
    }

    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file) => ({
        url: `/uploads/${file.filename}`,
        publicId: file.filename,
      }));
      item.images = [...item.images, ...newImages];
    }

    const updated = await item.save();
    await updated.populate('owner', 'name avatar rating location');
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an item
// @route   DELETE /api/items/:id
// @access  Private
const deleteItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      res.status(404);
      throw new Error('Item not found');
    }

    if (item.owner.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to delete this item');
    }

    await item.deleteOne();
    res.json({ message: 'Item removed successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get items listed by the current user
// @route   GET /api/items/my-items
// @access  Private
const getMyItems = async (req, res, next) => {
  try {
    const items = await Item.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    next(error);
  }
};

module.exports = { createItem, getItems, getItemById, updateItem, deleteItem, getMyItems };
