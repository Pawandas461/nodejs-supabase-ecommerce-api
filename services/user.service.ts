import supabase from '../config/db';
import bcrypt from 'bcrypt';

export class UserService {
  static async createUser(userData: any) {
    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('email', userData.email)
      .single();

    if (existingUser) throw new Error('User already exists with this email.');

    const hashedPassword = await bcrypt.hash(userData.password, 10);

    const { data: user, error } = await supabase
      .from('users')
      .insert([{
        ...userData,
        password: hashedPassword
      }])
      .select()
      .single();

    if (error) throw new Error(error.message);
    return user;
  }

  static async getUserById(id: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw new Error('User not found');
    return data;
  }

  static async updateUser(id: string, updateData: any) {
    const updateFields: any = { ...updateData };

    if (updateData.password) {
      updateFields.password = await bcrypt.hash(updateData.password, 10);
    }

    const { data, error } = await supabase
      .from('users')
      .update(updateFields)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  static async deleteUser(id: string) {
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id);

    if (error) throw new Error(error.message);
    return { success: true };
  }

  static async listUsers(filters: any = {}) {
    let query = supabase
      .from('users')
      .select('*');

    if (filters.active !== undefined) {
      query = query.eq('active', filters.active);
    }
    if (filters.blocked !== undefined) {
      query = query.eq('blocked', filters.blocked);
    }

    if (filters.limit) {
      query = query.limit(filters.limit);
    }
    if (filters.offset) {
      query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);
    return data;
  }
}