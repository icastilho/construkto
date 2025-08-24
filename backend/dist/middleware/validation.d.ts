import { FastifyRequest, FastifyReply, FastifySchema } from 'fastify';
export declare class InputSanitizer {
    static sanitizeString(input: string, options?: {
        maxLength?: number;
        allowHtml?: boolean;
        removeScripts?: boolean;
    }): string;
    static sanitizeEmail(email: string): string;
    static sanitizePhone(phone: string): string;
    static sanitizeNumber(input: any, options?: {
        min?: number;
        max?: number;
        decimals?: number;
    }): number | null;
    static sanitizeObject(obj: any, schema: any): any;
}
export declare const CommonSchemas: {
    readonly email: {
        readonly type: "string";
        readonly format: "email";
        readonly maxLength: 255;
    };
    readonly password: {
        readonly type: "string";
        readonly minLength: 8;
        readonly maxLength: 128;
        readonly pattern: "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).*$";
    };
    readonly uuid: {
        readonly type: "string";
        readonly format: "uuid";
    };
    readonly brazilianPhone: {
        readonly type: "string";
        readonly format: "brazilian-phone";
    };
    readonly brazilianZipCode: {
        readonly type: "string";
        readonly format: "brazilian-zipcode";
    };
    readonly cpf: {
        readonly type: "string";
        readonly format: "cpf";
    };
    readonly cnpj: {
        readonly type: "string";
        readonly format: "cnpj";
    };
    readonly currency: {
        readonly type: "number";
        readonly minimum: 0;
        readonly maximum: 999999999.99;
        readonly multipleOf: 0.01;
    };
    readonly positiveInteger: {
        readonly type: "integer";
        readonly minimum: 1;
    };
    readonly nonNegativeInteger: {
        readonly type: "integer";
        readonly minimum: 0;
    };
    readonly percentage: {
        readonly type: "number";
        readonly minimum: 0;
        readonly maximum: 100;
    };
};
export declare function validationMiddleware(schema: FastifySchema): (request: FastifyRequest, reply: FastifyReply) => Promise<never>;
export interface FileValidationOptions {
    maxSize: number;
    allowedTypes: string[];
    allowedExtensions: string[];
    maxFiles?: number;
}
export declare function fileValidationMiddleware(options: FileValidationOptions): (request: FastifyRequest, reply: FastifyReply) => Promise<never>;
export default validationMiddleware;
//# sourceMappingURL=validation.d.ts.map