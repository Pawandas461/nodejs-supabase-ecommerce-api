import supabase from '../config/db';

export class CategoryService {
  static async createCategory(categoryData: any) {
    const { data, error } = await supabase
      .from('categories')
      .insert(categoryData)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  static async getCategoryBySlug(slug: string) {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error) throw new Error('Category not found');
    return data;
  }
  static async getCategoryById(id: string) {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw new Error('Category not found');
    return data;
  }

  static async updateCategory(id: string, updateData: any) {
    const { data, error } = await supabase
      .from('categories')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  static async deleteCategory(id: string) {
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id);

    if (error) throw new Error(error.message);
    return { success: true };
  }

  static async listCategories(filters: any = {}) {
    let query = supabase
      .from('categories')
      .select('*');

    // Apply filters
    if (filters.active !== undefined) {
      query = query.eq('active', filters.active);
    }
    if (filters.featured !== undefined) {
      query = query.eq('featured', filters.featured);
    }
    if (filters.parent_id !== undefined) {
      query = filters.parent_id 
        ? query.eq('parent_id', filters.parent_id)
        : query.is('parent_id', null);
    }

    // Pagination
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