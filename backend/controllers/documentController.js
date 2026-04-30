const Document = require('../models/Document');
const createCrudController = require('./crudFactory');
const asyncHandler = require('../utils/asyncHandler');
const { notifyRoles } = require('../utils/notificationService');
const { ROLES } = require('../utils/constants');

const adminRoles = [ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER];

const baseController = createCrudController({
  model: Document,
  populate: {
    path: 'uploadedBy',
    select: 'name email role',
  },
  searchFields: ['name', 'type', 'notes', 'ownerModel'],
  allowedFilters: ['ownerModel'],
  buildFilter: async (req) => {
    if (adminRoles.includes(req.user.role)) {
      return {};
    }

    return {
      uploadedBy: req.user._id,
    };
  },
});

const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) {
    const error = new Error('Please upload a document file');
    error.statusCode = 400;
    throw error;
  }

  const document = await Document.create({
    name: req.body.name || req.file.originalname,
    type: req.body.type || 'general',
    ownerModel: req.body.ownerModel,
    ownerId: req.body.ownerId,
    notes: req.body.notes || '',
    status: req.body.status || 'pending',
    path: `/uploads/${req.file.filename}`,
    mimeType: req.file.mimetype,
    size: req.file.size,
    uploadedBy: req.user._id,
  });

  await notifyRoles({
    roles: adminRoles,
    title: 'New document uploaded',
    message: `${document.name} has been uploaded for verification.`,
    type: 'info',
    link: '/documents',
    meta: { documentId: document._id },
  });

  res.status(201).json(document);
});

module.exports = {
  ...baseController,
  uploadDocument,
};
