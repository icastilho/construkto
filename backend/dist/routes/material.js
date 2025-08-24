"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const material_1 = require("../controllers/material");
const auth_1 = require("../middleware/auth");
const material_2 = require("../types/material");
// Material routes plugin
const materialRoutes = (fastify, options, done) => {
    // Set error handler for material routes
    fastify.setErrorHandler(auth_1.authErrorHandler);
    // All material routes require authentication
    fastify.addHook('preHandler', auth_1.authenticate);
    // Health check
    fastify.get('/health', {
        schema: {
            tags: ['Materials'],
            summary: 'Material service health check',
            description: 'Check if material service is running properly',
            security: [{ bearerAuth: [] }],
            response: {
                200: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean' },
                        data: {
                            type: 'object',
                            properties: {
                                service: { type: 'string' },
                                status: { type: 'string' },
                                timestamp: { type: 'string' }
                            }
                        },
                        message: { type: 'string' }
                    }
                }
            }
        }
    }, material_1.materialController.healthCheck);
    // Get material categories
    fastify.get('/categories', {
        schema: {
            tags: ['Materials'],
            summary: 'Get material categories',
            description: 'Get all available material categories with icons and colors',
            security: [{ bearerAuth: [] }],
            response: {
                200: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean' },
                        data: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string' },
                                    name: { type: 'string' },
                                    icon: { type: 'string' },
                                    color: { type: 'string' },
                                    keywords: { type: 'array', items: { type: 'string' } },
                                    createdAt: { type: 'string' }
                                }
                            }
                        },
                        message: { type: 'string' }
                    }
                }
            }
        }
    }, material_1.materialController.getMaterialCategories);
    // Create new material
    fastify.post('/', {
        preHandler: [(0, auth_1.validateSchema)(material_2.createMaterialSchema)],
        schema: {
            tags: ['Materials'],
            summary: 'Create material',
            description: 'Create a new material for a project',
            security: [{ bearerAuth: [] }],
            body: {
                type: 'object',
                required: ['projectId', 'name', 'category', 'quantity', 'unit', 'unitPrice', 'totalPrice', 'purchaseDate'],
                properties: {
                    projectId: { type: 'string', format: 'uuid', description: 'Project ID' },
                    phaseId: { type: 'string', format: 'uuid', description: 'Phase ID (optional)' },
                    name: { type: 'string', minLength: 2, maxLength: 200, description: 'Material name' },
                    category: { type: 'string', minLength: 1, maxLength: 50, description: 'Material category' },
                    quantity: { type: 'number', minimum: 0.01, description: 'Quantity' },
                    unit: { type: 'string', minLength: 1, maxLength: 20, description: 'Unit of measurement' },
                    unitPrice: { type: 'number', minimum: 0, description: 'Price per unit' },
                    totalPrice: { type: 'number', minimum: 0, description: 'Total price' },
                    purchaseDate: { type: 'string', format: 'date', description: 'Purchase date' },
                    supplier: { type: 'string', maxLength: 200, description: 'Supplier name' },
                    receiptPhotoUrl: { type: 'string', format: 'uri', description: 'Receipt photo URL' },
                    ocrConfidence: { type: 'number', minimum: 0, maximum: 1, description: 'OCR confidence score' },
                    notes: { type: 'string', maxLength: 1000, description: 'Additional notes' }
                }
            },
            response: {
                201: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean' },
                        data: {
                            type: 'object',
                            properties: {
                                id: { type: 'string' },
                                projectId: { type: 'string' },
                                phaseId: { type: 'string' },
                                name: { type: 'string' },
                                category: { type: 'string' },
                                quantity: { type: 'number' },
                                unit: { type: 'string' },
                                unitPrice: { type: 'number' },
                                totalPrice: { type: 'number' },
                                purchaseDate: { type: 'string' },
                                status: { type: 'string' },
                                supplier: { type: 'string' },
                                receiptPhotoUrl: { type: 'string' },
                                ocrConfidence: { type: 'number' },
                                notes: { type: 'string' },
                                createdAt: { type: 'string' },
                                updatedAt: { type: 'string' }
                            }
                        },
                        message: { type: 'string' }
                    }
                }
            }
        }
    }, material_1.materialController.createMaterial);
    // Create materials from OCR
    fastify.post('/ocr', {
        schema: {
            tags: ['Materials'],
            summary: 'Create materials from OCR',
            description: 'Create multiple materials from OCR processed receipt data',
            security: [{ bearerAuth: [] }],
            body: {
                type: 'object',
                required: ['projectId', 'materials', 'receiptPhotoUrl'],
                properties: {
                    projectId: { type: 'string', format: 'uuid', description: 'Project ID' },
                    materials: {
                        type: 'array',
                        items: {
                            type: 'object',
                            required: ['name', 'quantity', 'unit', 'unitPrice', 'totalPrice', 'confidence'],
                            properties: {
                                name: { type: 'string' },
                                quantity: { type: 'number', minimum: 0.01 },
                                unit: { type: 'string' },
                                unitPrice: { type: 'number', minimum: 0 },
                                totalPrice: { type: 'number', minimum: 0 },
                                confidence: { type: 'number', minimum: 0, maximum: 1 },
                                category: { type: 'string' }
                            }
                        }
                    },
                    receiptPhotoUrl: { type: 'string', format: 'uri', description: 'Receipt photo URL' },
                    supplier: { type: 'string', description: 'Supplier name (optional)' }
                }
            },
            response: {
                201: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean' },
                        data: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string' },
                                    projectId: { type: 'string' },
                                    name: { type: 'string' },
                                    category: { type: 'string' },
                                    quantity: { type: 'number' },
                                    unit: { type: 'string' },
                                    unitPrice: { type: 'number' },
                                    totalPrice: { type: 'number' },
                                    status: { type: 'string' },
                                    ocrConfidence: { type: 'number' }
                                }
                            }
                        },
                        message: { type: 'string' }
                    }
                }
            }
        }
    }, material_1.materialController.createMaterialsFromOCR);
    // Get materials with filtering and pagination
    fastify.get('/', {
        schema: {
            tags: ['Materials'],
            summary: 'Get materials',
            description: 'Get materials with filtering, pagination and search',
            security: [{ bearerAuth: [] }],
            querystring: {
                type: 'object',
                required: ['projectId'],
                properties: {
                    projectId: { type: 'string', format: 'uuid', description: 'Project ID' },
                    category: { type: 'string', description: 'Filter by category' },
                    status: { type: 'string', enum: ['planned', 'bought', 'used'], description: 'Filter by status' },
                    phaseId: { type: 'string', format: 'uuid', description: 'Filter by phase' },
                    supplier: { type: 'string', description: 'Filter by supplier' },
                    startDate: { type: 'string', format: 'date', description: 'Filter from date' },
                    endDate: { type: 'string', format: 'date', description: 'Filter to date' },
                    search: { type: 'string', description: 'Search in name, category, supplier' },
                    page: { type: 'integer', minimum: 1, default: 1, description: 'Page number' },
                    limit: { type: 'integer', minimum: 1, maximum: 100, default: 20, description: 'Items per page' },
                    sortBy: { type: 'string', enum: ['name', 'purchaseDate', 'totalPrice', 'createdAt'], default: 'purchaseDate', description: 'Sort field' },
                    sortOrder: { type: 'string', enum: ['asc', 'desc'], default: 'desc', description: 'Sort order' }
                }
            },
            response: {
                200: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean' },
                        data: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string' },
                                    projectId: { type: 'string' },
                                    name: { type: 'string' },
                                    category: { type: 'string' },
                                    quantity: { type: 'number' },
                                    unit: { type: 'string' },
                                    totalPrice: { type: 'number' },
                                    status: { type: 'string' },
                                    purchaseDate: { type: 'string' },
                                    categoryInfo: {
                                        type: 'object',
                                        properties: {
                                            name: { type: 'string' },
                                            icon: { type: 'string' },
                                            color: { type: 'string' }
                                        }
                                    }
                                }
                            }
                        },
                        pagination: {
                            type: 'object',
                            properties: {
                                page: { type: 'number' },
                                limit: { type: 'number' },
                                total: { type: 'number' },
                                pages: { type: 'number' }
                            }
                        },
                        message: { type: 'string' }
                    }
                }
            }
        }
    }, material_1.materialController.getMaterials);
    // Get material by ID
    fastify.get('/:id', {
        schema: {
            tags: ['Materials'],
            summary: 'Get material by ID',
            description: 'Get a specific material by its ID',
            security: [{ bearerAuth: [] }],
            params: {
                type: 'object',
                required: ['id'],
                properties: {
                    id: { type: 'string', format: 'uuid', description: 'Material ID' }
                }
            },
            response: {
                200: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean' },
                        data: {
                            type: 'object',
                            properties: {
                                id: { type: 'string' },
                                projectId: { type: 'string' },
                                name: { type: 'string' },
                                category: { type: 'string' },
                                quantity: { type: 'number' },
                                unit: { type: 'string' },
                                unitPrice: { type: 'number' },
                                totalPrice: { type: 'number' },
                                status: { type: 'string' },
                                supplier: { type: 'string' },
                                notes: { type: 'string' },
                                createdAt: { type: 'string' },
                                updatedAt: { type: 'string' }
                            }
                        },
                        message: { type: 'string' }
                    }
                }
            }
        }
    }, material_1.materialController.getMaterial);
    // Get material with details
    fastify.get('/:id/details', {
        schema: {
            tags: ['Materials'],
            summary: 'Get material details',
            description: 'Get material with category and phase information',
            security: [{ bearerAuth: [] }],
            params: {
                type: 'object',
                required: ['id'],
                properties: {
                    id: { type: 'string', format: 'uuid', description: 'Material ID' }
                }
            }
        }
    }, material_1.materialController.getMaterialDetails);
    // Update material
    fastify.put('/:id', {
        preHandler: [(0, auth_1.validateSchema)(material_2.updateMaterialSchema)],
        schema: {
            tags: ['Materials'],
            summary: 'Update material',
            description: 'Update material information',
            security: [{ bearerAuth: [] }],
            params: {
                type: 'object',
                required: ['id'],
                properties: {
                    id: { type: 'string', format: 'uuid', description: 'Material ID' }
                }
            },
            body: {
                type: 'object',
                properties: {
                    name: { type: 'string', minLength: 2, maxLength: 200 },
                    category: { type: 'string', minLength: 1, maxLength: 50 },
                    quantity: { type: 'number', minimum: 0.01 },
                    unit: { type: 'string', minLength: 1, maxLength: 20 },
                    unitPrice: { type: 'number', minimum: 0 },
                    totalPrice: { type: 'number', minimum: 0 },
                    purchaseDate: { type: 'string', format: 'date' },
                    status: { type: 'string', enum: ['planned', 'bought', 'used'] },
                    supplier: { type: 'string', maxLength: 200 },
                    phaseId: { type: 'string', format: 'uuid' },
                    notes: { type: 'string', maxLength: 1000 }
                }
            }
        }
    }, material_1.materialController.updateMaterial);
    // Update material status (quick action)
    fastify.patch('/:id/status', {
        schema: {
            tags: ['Materials'],
            summary: 'Update material status',
            description: 'Quick update of material status',
            security: [{ bearerAuth: [] }],
            params: {
                type: 'object',
                required: ['id'],
                properties: {
                    id: { type: 'string', format: 'uuid', description: 'Material ID' }
                }
            },
            body: {
                type: 'object',
                required: ['status'],
                properties: {
                    status: { type: 'string', enum: ['planned', 'bought', 'used'], description: 'New status' }
                }
            }
        }
    }, material_1.materialController.updateMaterialStatus);
    // Delete material
    fastify.delete('/:id', {
        schema: {
            tags: ['Materials'],
            summary: 'Delete material',
            description: 'Delete a material from the project',
            security: [{ bearerAuth: [] }],
            params: {
                type: 'object',
                required: ['id'],
                properties: {
                    id: { type: 'string', format: 'uuid', description: 'Material ID' }
                }
            },
            response: {
                200: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean' },
                        message: { type: 'string' }
                    }
                }
            }
        }
    }, material_1.materialController.deleteMaterial);
    // Bulk update materials
    fastify.patch('/bulk', {
        preHandler: [(0, auth_1.validateSchema)(material_2.bulkMaterialUpdateSchema)],
        schema: {
            tags: ['Materials'],
            summary: 'Bulk update materials',
            description: 'Update multiple materials at once',
            security: [{ bearerAuth: [] }],
            body: {
                type: 'object',
                required: ['materialIds', 'operation'],
                properties: {
                    materialIds: {
                        type: 'array',
                        items: { type: 'string', format: 'uuid' },
                        minItems: 1,
                        maxItems: 100,
                        description: 'Array of material IDs'
                    },
                    operation: {
                        type: 'string',
                        enum: ['updateStatus', 'updatePhase', 'delete'],
                        description: 'Bulk operation type'
                    },
                    data: {
                        type: 'object',
                        properties: {
                            status: { type: 'string', enum: ['planned', 'bought', 'used'] },
                            phaseId: { type: 'string', format: 'uuid' }
                        }
                    }
                }
            }
        }
    }, material_1.materialController.bulkUpdateMaterials);
    // Get project materials (shortcut route)
    fastify.get('/project/:projectId', {
        schema: {
            tags: ['Materials'],
            summary: 'Get project materials',
            description: 'Get all materials for a specific project',
            security: [{ bearerAuth: [] }],
            params: {
                type: 'object',
                required: ['projectId'],
                properties: {
                    projectId: { type: 'string', format: 'uuid', description: 'Project ID' }
                }
            },
            querystring: {
                type: 'object',
                properties: {
                    status: { type: 'string', enum: ['planned', 'bought', 'used'] },
                    category: { type: 'string' },
                    page: { type: 'integer', minimum: 1, default: 1 },
                    limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 }
                }
            }
        }
    }, material_1.materialController.getProjectMaterials);
    // Get project material statistics
    fastify.get('/project/:projectId/statistics', {
        schema: {
            tags: ['Materials'],
            summary: 'Get project material statistics',
            description: 'Get comprehensive statistics for project materials',
            security: [{ bearerAuth: [] }],
            params: {
                type: 'object',
                required: ['projectId'],
                properties: {
                    projectId: { type: 'string', format: 'uuid', description: 'Project ID' }
                }
            },
            response: {
                200: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean' },
                        data: {
                            type: 'object',
                            properties: {
                                totalMaterials: { type: 'number' },
                                totalValue: { type: 'number' },
                                materialsByStatus: {
                                    type: 'object',
                                    properties: {
                                        planned: { type: 'object', properties: { count: { type: 'number' }, value: { type: 'number' } } },
                                        bought: { type: 'object', properties: { count: { type: 'number' }, value: { type: 'number' } } },
                                        used: { type: 'object', properties: { count: { type: 'number' }, value: { type: 'number' } } }
                                    }
                                },
                                materialsByCategory: {
                                    type: 'array',
                                    items: {
                                        type: 'object',
                                        properties: {
                                            category: { type: 'string' },
                                            count: { type: 'number' },
                                            value: { type: 'number' },
                                            percentage: { type: 'number' }
                                        }
                                    }
                                }
                            }
                        },
                        message: { type: 'string' }
                    }
                }
            }
        }
    }, material_1.materialController.getProjectMaterialStatistics);
    done();
};
exports.default = materialRoutes;
//# sourceMappingURL=material.js.map