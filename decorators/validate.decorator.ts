import { Request, Response, NextFunction } from 'express';
import { ZodObject  } from 'zod';

export function Validate(schema: ZodObject ) {
    return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
        const originalMethod = descriptor.value;

        descriptor.value = async function (req: Request, res: Response, next: NextFunction) {
            try {
                await schema.parseAsync({
                    body: req.body,
                    query: req.query,
                    params: req.params,
                });
                return originalMethod.apply(this, [req, res, next]);
            } catch (error) {
                return res.status(400).json({
                    success: false,
                    message: 'Validation failed',
                    errors: error
                });
            }
        };

        return descriptor;
    };
}