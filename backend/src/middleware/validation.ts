import { FastifyInstance, FastifyRequest, FastifyReply, FastifySchema } from 'fastify';
import Ajv, { JSONSchemaType } from 'ajv';
import addFormats from 'ajv-formats';
import DOMPurify from 'isomorphic-dompurify';
import validator from 'validator';

// AJV instance with additional formats
const ajv = new Ajv({ 
  removeAdditional: true, // Remove additional properties
  useDefaults: true, // Use default values
  coerceTypes: true, // Coerce types when possible
  allErrors: true, // Return all validation errors
});

// Safely add formats
try {
  addFormats(ajv);
} catch (error) {
  console.warn('Warning: Could not add AJV formats:', error);
}

// Add custom formats for Brazilian context
ajv.addFormat('cpf', {
  type: 'string',
  validate: (cpf: string) => {
    // Remove non-digits
    const cleaned = cpf.replace(/\D/g, '');
    
    // Check length
    if (cleaned.length !== 11) return false;
    
    // Check for repeated digits
    if (/^(\d)\1{10}$/.test(cleaned)) return false;
    
    // Validate CPF algorithm
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(cleaned[i]) * (10 - i);
    }
    let remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cleaned[9])) return false;
    
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(cleaned[i]) * (11 - i);
    }
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    return remainder === parseInt(cleaned[10]);
  }
});

ajv.addFormat('cnpj', {
  type: 'string',
  validate: (cnpj: string) => {
    // Remove non-digits
    const cleaned = cnpj.replace(/\D/g, '');
    
    // Check length
    if (cleaned.length !== 14) return false;
    
    // Check for repeated digits
    if (/^(\d)\1{13}$/.test(cleaned)) return false;
    
    // Validate CNPJ algorithm
    const weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const weights2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      sum += parseInt(cleaned[i]) * weights1[i];
    }
    let remainder = sum % 11;
    const digit1 = remainder < 2 ? 0 : 11 - remainder;
    
    if (digit1 !== parseInt(cleaned[12])) return false;
    
    sum = 0;
    for (let i = 0; i < 13; i++) {
      sum += parseInt(cleaned[i]) * weights2[i];
    }
    remainder = sum % 11;
    const digit2 = remainder < 2 ? 0 : 11 - remainder;
    
    return digit2 === parseInt(cleaned[13]);
  }
});

ajv.addFormat('brazilian-phone', {
  type: 'string',
  validate: (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length === 10 || cleaned.length === 11;
  }
});

ajv.addFormat('brazilian-zipcode', {
  type: 'string',
  validate: (zipcode: string) => {
    const cleaned = zipcode.replace(/\D/g, '');
    return cleaned.length === 8;
  }
});

// Input sanitization functions
export class InputSanitizer {
  static sanitizeString(input: string, options: {
    maxLength?: number;
    allowHtml?: boolean;
    removeScripts?: boolean;
  } = {}): string {
    if (typeof input !== 'string') return '';
    
    const { maxLength = 1000, allowHtml = false, removeScripts = true } = options;
    
    // Trim whitespace
    let sanitized = input.trim();
    
    // Limit length
    if (sanitized.length > maxLength) {
      sanitized = sanitized.substring(0, maxLength);
    }
    
    // Remove or escape HTML
    if (!allowHtml) {
      sanitized = validator.escape(sanitized);
    } else if (removeScripts) {
      sanitized = DOMPurify.sanitize(sanitized, {
        FORBID_TAGS: ['script', 'object', 'embed', 'iframe'],
        FORBID_ATTR: ['onload', 'onerror', 'onclick', 'onmouseover'],
      });
    }
    
    return sanitized;
  }
  
  static sanitizeEmail(email: string): string {
    if (typeof email !== 'string') return '';
    
    const sanitized = email.trim().toLowerCase();
    return validator.isEmail(sanitized) ? sanitized : '';
  }
  
  static sanitizePhone(phone: string): string {
    if (typeof phone !== 'string') return '';
    
    // Keep only digits, spaces, parentheses, hyphens, and plus
    return phone.replace(/[^\d\s()\-+]/g, '').trim();
  }
  
  static sanitizeNumber(input: any, options: {
    min?: number;
    max?: number;
    decimals?: number;
  } = {}): number | null {
    const { min = Number.MIN_SAFE_INTEGER, max = Number.MAX_SAFE_INTEGER, decimals } = options;
    
    const num = parseFloat(input);
    if (isNaN(num)) return null;
    
    // Apply bounds
    const bounded = Math.min(Math.max(num, min), max);
    
    // Apply decimal precision
    if (typeof decimals === 'number') {
      return Math.round(bounded * Math.pow(10, decimals)) / Math.pow(10, decimals);
    }
    
    return bounded;
  }
  
  static sanitizeObject(obj: any, schema: any): any {
    if (!obj || typeof obj !== 'object') return {};
    
    const sanitized: any = {};
    
    // Only include properties defined in schema
    if (schema.properties) {
      for (const [key, propSchema] of Object.entries(schema.properties) as [string, any][]) {
        if (obj.hasOwnProperty(key)) {
          const value = obj[key];
          
          switch (propSchema.type) {
            case 'string':
              sanitized[key] = this.sanitizeString(value, {
                maxLength: propSchema.maxLength,
                allowHtml: propSchema.allowHtml || false,
              });
              break;
            case 'number':
              sanitized[key] = this.sanitizeNumber(value, {
                min: propSchema.minimum,
                max: propSchema.maximum,
              });
              break;
            case 'boolean':
              sanitized[key] = Boolean(value);
              break;
            case 'array':
              if (Array.isArray(value)) {
                sanitized[key] = value.slice(0, propSchema.maxItems || 100);
              }
              break;
            case 'object':
              if (propSchema.properties) {
                sanitized[key] = this.sanitizeObject(value, propSchema);
              }
              break;
            default:
              sanitized[key] = value;
          }
        }
      }
    }
    
    return sanitized;
  }
}

// Validation schemas
export const CommonSchemas = {
  email: {
    type: 'string',
    format: 'email',
    maxLength: 255,
  },
  password: {
    type: 'string',
    minLength: 8,
    maxLength: 128,
    pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).*$', // At least one lowercase, uppercase, and digit
  },
  uuid: {
    type: 'string',
    format: 'uuid',
  },
  brazilianPhone: {
    type: 'string',
    format: 'brazilian-phone',
  },
  brazilianZipCode: {
    type: 'string',
    format: 'brazilian-zipcode',
  },
  cpf: {
    type: 'string',
    format: 'cpf',
  },
  cnpj: {
    type: 'string',
    format: 'cnpj',
  },
  currency: {
    type: 'number',
    minimum: 0,
    maximum: 999999999.99,
    multipleOf: 0.01,
  },
  positiveInteger: {
    type: 'integer',
    minimum: 1,
  },
  nonNegativeInteger: {
    type: 'integer',
    minimum: 0,
  },
  percentage: {
    type: 'number',
    minimum: 0,
    maximum: 100,
  },
} as const;

// Validation middleware
export function validationMiddleware(schema: FastifySchema) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      // Validate and sanitize request body
      if (schema.body && request.body) {
        const bodyValidator = ajv.compile(schema.body);
        
        // Sanitize input first
        const sanitizedBody = InputSanitizer.sanitizeObject(request.body, schema.body);
        
        // Validate sanitized input
        const isValid = bodyValidator(sanitizedBody);
        
        if (!isValid) {
          const errors = bodyValidator.errors?.map(error => ({
            field: error.instancePath.substring(1) || error.schemaPath.split('/').pop(),
            message: error.message,
            rejectedValue: error.data,
          }));
          
          request.log.warn({
            requestId: request.security?.requestId,
            errors,
            body: sanitizedBody,
          }, 'Validation: Request body validation failed');
          
          return reply.status(400).send({
            error: 'Validation failed',
            message: 'Request body contains invalid data',
            details: errors,
          });
        }
        
        // Replace request body with sanitized version
        request.body = sanitizedBody;
      }
      
      // Validate query parameters
      if (schema.querystring && request.query) {
        const queryValidator = ajv.compile(schema.querystring);
        const isValid = queryValidator(request.query);
        
        if (!isValid) {
          const errors = queryValidator.errors?.map(error => ({
            parameter: error.instancePath.substring(1) || error.schemaPath.split('/').pop(),
            message: error.message,
            rejectedValue: error.data,
          }));
          
          return reply.status(400).send({
            error: 'Invalid query parameters',
            message: 'Query parameters contain invalid data',
            details: errors,
          });
        }
      }
      
      // Validate URL parameters
      if (schema.params && request.params) {
        const paramsValidator = ajv.compile(schema.params);
        const isValid = paramsValidator(request.params);
        
        if (!isValid) {
          const errors = paramsValidator.errors?.map(error => ({
            parameter: error.instancePath.substring(1) || error.schemaPath.split('/').pop(),
            message: error.message,
            rejectedValue: error.data,
          }));
          
          return reply.status(400).send({
            error: 'Invalid URL parameters',
            message: 'URL parameters contain invalid data',
            details: errors,
          });
        }
      }
      
    } catch (error) {
      request.log.error({
        requestId: request.security?.requestId,
        error: error.message,
      }, 'Validation: Unexpected validation error');
      
      return reply.status(500).send({
        error: 'Validation error',
        message: 'An unexpected error occurred during validation',
      });
    }
  };
}

// File upload validation
export interface FileValidationOptions {
  maxSize: number; // in bytes
  allowedTypes: string[];
  allowedExtensions: string[];
  maxFiles?: number;
}

export function fileValidationMiddleware(options: FileValidationOptions) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    // This would be used with multipart file uploads
    // Implementation depends on your file upload library
    
    const files = (request as any).files;
    if (!files) return;
    
    const fileArray = Array.isArray(files) ? files : [files];
    
    if (options.maxFiles && fileArray.length > options.maxFiles) {
      return reply.status(400).send({
        error: 'Too many files',
        message: `Maximum ${options.maxFiles} files allowed`,
      });
    }
    
    for (const file of fileArray) {
      // Check file size
      if (file.size > options.maxSize) {
        return reply.status(400).send({
          error: 'File too large',
          message: `File size must not exceed ${options.maxSize / 1024 / 1024}MB`,
        });
      }
      
      // Check MIME type
      if (!options.allowedTypes.includes(file.mimetype)) {
        return reply.status(400).send({
          error: 'Invalid file type',
          message: `File type ${file.mimetype} is not allowed`,
        });
      }
      
      // Check file extension
      const extension = file.filename.split('.').pop()?.toLowerCase();
      if (!extension || !options.allowedExtensions.includes(extension)) {
        return reply.status(400).send({
          error: 'Invalid file extension',
          message: `File extension .${extension} is not allowed`,
        });
      }
    }
  };
}

export default validationMiddleware;