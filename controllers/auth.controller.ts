import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { Validate } from '../decorators/validate.decorator';
import { registerSchema, loginSchema, verifyOTPSchema, completeRegistrationSchema, forgotPasswordSchema, resetPasswordSchema } from '../dtos/auth.dto';
import { id } from 'zod/locales';

export class AuthController {
    @Validate(registerSchema)
    static async register(req: Request, res: Response) {
        /**
         * @swagger
         * tags:
         *   name: Authentication
         *   description: Endpoints related to Authentication
         */
        try {
            const { name, email, password } = req.body;
            const result = await AuthService.register(name, email, password);
            res.status(201).json({
                success: true,
                message: 'OTP sent to email',
                data: { userId: result.user.id, otpSent: result.otpSent },
            });

        } catch (error: any) {

            res.status(400).json({
                success: false,
                message: error.message,
            });
        }
    }

    @Validate(loginSchema)
    static async login(req: Request, res: Response) {
        try {
            const { email, password } = req.body;
            const result = await AuthService.login(email, password);
            res.status(200).json({
                success: true,
                message: 'OTP sent to email',
                data: { userId: result.userId, otpSent: result.otpSent },
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
            });
        }
    }

    @Validate(verifyOTPSchema)
    static async verifyOTP(req: Request, res: Response) {
        try {
            const { userId, otp } = req.body;
            const result = await AuthService.verifyOTP(userId, otp);
            res.status(200).json({
                success: true,
                message: 'OTP verified successfully',
                data: {
                    user: {
                        id: result.user.id,
                        name: result.user.name,
                        email: result.user.email,
                        role: result.user.role
                    },
                    token: result.token,
                },
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
            });
        }
    }

    @Validate(completeRegistrationSchema)
    static async completeRegistration(req: Request, res: Response) {
        try {
            const { userId } = req.params;
            const userData = req.body;
            const user = await AuthService.completeRegistration(userId, userData);
            res.status(200).json({
                success: true,
                message: 'Registration completed successfully',
                data: user,
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
            });
        }
    }

    @Validate(forgotPasswordSchema)
    static async forgotPassword(req: Request, res: Response) {
        try {
            const { email } = req.body;
            const result = await AuthService.forgotPassword(email);
            res.status(200).json({
                success: true,
                message: result.message,
                data: {
                    userId: result.userId,
                    otpSent: result.otpSent
                }
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
            });
        }
    }

    @Validate(resetPasswordSchema)
    static async resetPassword(req: Request, res: Response) {
        try {
            const { userId, otp, newPassword } = req.body;
            const result = await AuthService.resetPassword(userId, otp, newPassword);
            res.status(200).json({
                success: result.success,
                message: result.message,
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
            });
        }
    }
}