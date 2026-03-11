import supabase from '../config/db';
import { sendEmail } from '../config/mail';

export class OTPService {
    static async generateOTP(): Promise<number> {
        return Math.floor(100000 + Math.random() * 900000);
    }

    static async sendOTP(email: string, otp: number): Promise<boolean> {
        const subject = 'Your Verification OTP';
        const html = `<p>Your OTP is: <strong>${otp}</strong></p>`;
        return await sendEmail(email, subject, html);
    }

    static async saveOTP(userId: string, otp: number): Promise<void> {
        await supabase
            .from('users')
            .update({ otp })
            .eq('id', userId);
    }

    static async verifyOTP(userId: string, otp: number): Promise<boolean> {
        const { data, error } = await supabase
            .from('users')
            .select('otp')
            .eq('id', userId)
            .single();

        if (error || !data) return false;
        return data.otp === otp;
    }
}