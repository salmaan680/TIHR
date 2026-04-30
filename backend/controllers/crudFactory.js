const asyncHandler = require('../utils/asyncHandler');

const applyPopulate = (query, populate) => {
  if (!populate) {
    return query;
  }

  if (Array.isArray(populate)) {
    populate.forEach((item) => {
      query.populate(item);
    });
    return query;
  }

  query.populate(populate);
  return query;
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

    res.json({
      items,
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

    const item = await query;

    if (!item) {
      const error = new Error('Resource not found');
      error.statusCode = 404;
      throw error;
    }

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

    const item = await query;

    if (afterCreate) {
      await afterCreate(req, item);
    }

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

    const item = await query;

    if (afterUpdate) {
      await afterUpdate(req, item, currentItem);
    }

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
