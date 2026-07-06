const asyncHandler = require('../utils/asyncHandler');
const PgUser = require('../models/PgUser');
const User = require('../models/User');

const pgUserFields = ['user', 'hotelOwner', 'inspector', 'uploadedBy', 'issuedBy', 'createdBy'];

const applyPopulate = (query, populate) => {
  if (!populate) {
    return query;
  }

  let populateArray = Array.isArray(populate) ? populate : [populate];
  
  // Filter out fields that belong to PostgreSQL
  populateArray = populateArray.filter(item => {
    const path = typeof item === 'string' ? item : item.path;
    return !pgUserFields.includes(path);
  });

  populateArray.forEach((item) => {
    query.populate(item);
  });

  return query;
};

const attachPgUsers = async (items) => {
  if (!items) return items;
  
  const isArray = Array.isArray(items);
  const data = isArray ? items : [items];
  
  for (let i = 0; i < data.length; i++) {
    if (!data[i]) continue;
    
    // We need a plain object to attach new properties without Mongoose complaining
    // If it's a mongoose document, toObject() it.
    let plainItem = data[i].toObject ? data[i].toObject() : data[i];
    
    for (const field of pgUserFields) {
      if (plainItem[field] && typeof plainItem[field] === 'string') {
        let resolvedUser = null;
        
        // 1. Try PostgreSQL lookup
        try {
          const user = await PgUser.findByPk(plainItem[field], {
            attributes: ['id', 'name', 'email', 'role', 'phone']
          });
          if (user) {
            resolvedUser = {
              _id: user.id, // map to _id for frontend
              name: user.name,
              email: user.email,
              role: user.role,
              phone: user.phone
            };
          }
        } catch (error) {
          console.warn(`PostgreSQL lookup failed for field ${field}:`, error.message);
        }
        
        // 2. Fallback to MongoDB User model lookup
        if (!resolvedUser) {
          try {
            const user = await User.findById(plainItem[field]).select('name email role phone');
            if (user) {
              resolvedUser = {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone
              };
            }
          } catch (error) {
            console.error(`MongoDB lookup failed for field ${field}:`, error.message);
          }
        }
        
        if (resolvedUser) {
          plainItem[field] = resolvedUser;
        }
      }
    }
    
    data[i] = plainItem;
  }
  
  return isArray ? data : data[0];
};

const createCrudController = ({
  model,
  populate,
  select,
  searchFields = [],
  allowedFilters = [],
  buildFilter,
  preCreate,
  afterCreate,
  preUpdate,
  afterUpdate,
  afterDelete,
}) => {
  const listItems = asyncHandler(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const search = req.query.search?.trim();

    const filter = (await buildFilter?.(req)) || {};

    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }

    allowedFilters.forEach((field) => {
      if (req.query[field] !== undefined && req.query[field] !== '') {
        filter[field] = req.query[field];
      }
    });

    if (search && searchFields.length) {
      filter.$or = searchFields.map((field) => ({
        [field]: { $regex: search, $options: 'i' },
      }));
    }

    let query = model.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit);

    if (select) {
      query = query.select(select);
    }

    query = applyPopulate(query, populate);

    const [items, total] = await Promise.all([query, model.countDocuments(filter)]);
    
    const itemsWithUsers = await attachPgUsers(items);

    res.json({
      items: itemsWithUsers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  });

  const getItem = asyncHandler(async (req, res) => {
    const filter = {
      ...((await buildFilter?.(req)) || {}),
      _id: req.params.id,
    };

    let query = model.findOne(filter);

    if (select) {
      query = query.select(select);
    }

    query = applyPopulate(query, populate);

    let item = await query;

    if (!item) {
      const error = new Error('Resource not found');
      error.statusCode = 404;
      throw error;
    }

    item = await attachPgUsers(item);

    res.json(item);
  });

  const createItem = asyncHandler(async (req, res) => {
    let payload = { ...req.body };

    if (preCreate) {
      payload = (await preCreate(req, payload)) || payload;
    }

    const createdItem = await model.create(payload);

    let query = model.findById(createdItem._id);

    if (select) {
      query = query.select(select);
    }

    query = applyPopulate(query, populate);

    let item = await query;

    if (afterCreate) {
      await afterCreate(req, item);
    }

    item = await attachPgUsers(item);

    res.status(201).json(item);
  });

  const updateItem = asyncHandler(async (req, res) => {
    const filter = {
      ...((await buildFilter?.(req)) || {}),
      _id: req.params.id,
    };

    const currentItem = await model.findOne(filter);

    if (!currentItem) {
      const error = new Error('Resource not found');
      error.statusCode = 404;
      throw error;
    }

    let payload = { ...req.body };

    if (preUpdate) {
      payload = (await preUpdate(req, payload, currentItem)) || payload;
    }

    Object.assign(currentItem, payload);
    await currentItem.save();

    let query = model.findById(currentItem._id);

    if (select) {
      query = query.select(select);
    }

    query = applyPopulate(query, populate);

    let item = await query;

    if (afterUpdate) {
      await afterUpdate(req, item, currentItem);
    }

    item = await attachPgUsers(item);

    res.json(item);
  });

  const deleteItem = asyncHandler(async (req, res) => {
    const filter = {
      ...((await buildFilter?.(req)) || {}),
      _id: req.params.id,
    };

    const item = await model.findOne(filter);

    if (!item) {
      const error = new Error('Resource not found');
      error.statusCode = 404;
      throw error;
    }

    await item.deleteOne();

    if (afterDelete) {
      await afterDelete(req, item);
    }

    res.json({ message: 'Resource deleted successfully' });
  });

  return {
    listItems,
    getItem,
    createItem,
    updateItem,
    deleteItem,
  };
};

module.exports = createCrudController;
