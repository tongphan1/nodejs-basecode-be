import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Express, Request, Response, NextFunction } from 'express';
import { channelLogger } from '../../utils/logger';
import { StatusCode } from '../../shared/enums/status-code.enum';

// Swagger definition
const swaggerDefinition = {
    // allowed ip access to access the swagger docs apis: ['127.0.0.1', 'localhost']
    openapi: '3.0.0',
    info: {
        title: 'Familiar Backend API Documentation',
        version: '1.0.0',
        description: 'Documentation for the Familiar Backend API services',
        // contact: {
        //     name: 'API Support',
        //     email: 'support@example.com'
        // },
        // license: {
        //     name: 'MIT',
        //     url: 'https://opensource.org/licenses/MIT'
        // }
    },
    servers: [
        {
            url: '/api/v1',
            description: 'Development server'
        }
    ],
    components: {
        securitySchemes: {
            BearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT'
            },
            // Header API Key
            ApiKeyAuth: {
                type: 'apiKey',
                in: 'header',
                name: 'x-api-key',
                description: 'API Key for authentication'
            }
        },
        schemas: {
            Error: {
                type: 'object',
                properties: {
                    success: {
                        type: 'boolean',
                        example: false
                    },
                    message: {
                        type: 'string',
                        example: 'Error message'
                    },
                    error: {
                        type: 'object',
                        properties: {
                            code: {
                                type: 'string',
                                example: 'ERROR_CODE'
                            },
                            details: {
                                type: 'array',
                                items: {
                                    type: 'object',
                                    properties: {
                                        field: {
                                            type: 'string',
                                            example: 'field name'
                                        },
                                        message: {
                                            type: 'string',
                                            example: 'Field-specific error message'
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            },
            Pagination: {
                type: 'object',
                properties: {
                    total: {
                        type: 'integer',
                        example: 50
                    },
                    page: {
                        type: 'integer',
                        example: 1
                    },
                    limit: {
                        type: 'integer',
                        example: 10
                    },
                    totalPages: {
                        type: 'integer',
                        example: 5
                    },
                    hasNextPage: {
                        type: 'boolean',
                        example: true
                    },
                    hasPreviousPage: {
                        type: 'boolean',
                        example: false
                    }
                }
            }
        }
    }
};

const allowedIPs = ['127.0.0.1', '::1', 'localhost'];
function ipFilter(req: Request, res: Response, next: NextFunction) {
    const ip = req.ip || req.connection.remoteAddress;
    const cleanIP = ip?.replace(/^::ffff:/, '');
    if (allowedIPs.includes(cleanIP ?? '')) {
        return next();
    }

    return res.status(StatusCode.FORBIDDEN).json({ message: 'Forbidden' });
}

// Options for the swagger specification
const options = {
    swaggerDefinition,
    // Path to the API docs
    apis: ['./src/routes/*.ts', './src/swagger/*.ts', './src/swagger/*.yaml']
};

// Initialize swagger-jsdoc
const swaggerSpec = swaggerJSDoc(options);

// Function to setup our docs
export const setupSwagger = (app: Express) => {
    channelLogger('swagger').info(` ----- Swagger docs available at /api/v1/docs`);

    // Route for swagger docs
    app.use('/api/v1/docs', ipFilter, swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
        customCss: '.swagger-ui .topbar { display: none }',
        customSiteTitle: 'Familiar API Documentation'
    }));

    // Route to get swagger.json
    // app.get('/api/v1/swagger.json', (req, res) => {
    //     res.setHeader('Content-Type', 'application/json');
    //     res.send(swaggerSpec);
    // });

};