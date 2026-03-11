import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import supabase from '../config/db';
import { OTPService } from './otp.service';

const JWT_SECRET = process.env.JWT_SECRET || 'pawanauth';

export class AuthService {
    static async register(name: string, email: string, password: string) {
        // Check if user exists
        const { data: existingUser } = await supabase
            .from('users')
            .select('*')
            .eq('email', email)
            .single();

        if (existingUser) {
            throw new Error('User already exists with this email.');
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const { data: user, error } = await supabase
            .from('users')
            .insert([{ name, email, password: hashedPassword }])
            .select()
            .single();

        if (error) throw new Error('Failed to create user');

        // Generate and send OTP
        const otp = await OTPService.generateOTP();
        await OTPService.saveOTP(user.id, otp);
        await OTPService.sendOTP(email, otp);

        return { user, otpSent: true };
    }

    static async login(email: string, password: string) {
        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('email', email)
            .single();

        if (error || !user) throw new Error('User not found');
        if (user.blocked) throw new Error('Account is blocked');

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) throw new Error('Invalid credentials');

        // Generate and send OTP
        const otp = await OTPService.generateOTP();
        await OTPService.saveOTP(user.id, otp);
        await OTPService.sendOTP(email, otp);

        return { otpSent: true, userId: user.id };
    }

    static async verifyOTP(userId: string, otp: number) {
        const isValid = await OTPService.verifyOTP(userId, otp);
        if (!isValid) throw new Error('Invalid OTP');

        // Mark user as verified if not already
        await supabase
            .from('users')
            .update({ verified_at: new Date().toISOString(), otp: null })
            .eq('id', userId);

        // Generate JWT token
        const { data: user } = await supabase
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();

        const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, {
            expiresIn: '1h',
        });

        return { user, token };
    }

    static async completeRegistration(userId: string, userData: any) {
        const { error } = await supabase
            .from('users')
            .update(userData)
            .eq('id', userId);

        if (error) throw new Error('Failed to update user');

        const { data: user } = await supabase
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();

        return user;
    }

    static async forgotPassword(email: string) {
        // Check if user exists
        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('email', email)
            .single();

        if (error || !user) throw new Error('User not found. Please register first.');
        if (user.blocked) throw new Error('Account is blocked');

        // Generate and send OTP
        const otp = await OTPService.generateOTP();
        await OTPService.saveOTP(user.id, otp);
        await OTPService.sendOTP(email, otp);

        return {
            otpSent: true,
            userId: user.id,
            message: 'OTP sent to registered email'
        };
    }

    static async resetPassword(userId: string, otp: number, newPassword: string) {
        // Verify OTP first
        const isValid = await OTPService.verifyOTP(userId, otp);
        if (!isValid) throw new Error('Invalid OTP');

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password and clear OTP
        const { error } = await supabase
            .from('users')
            .update({
                password: hashedPassword,
                otp: null
            })
            .eq('id', userId);

        if (error) throw new Error('Failed to reset password');

        return { success: true, message: 'Password reset successfully' };
    }
}