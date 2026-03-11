import supabase from '../config/db';

export class ProductService {
  static async createProduct(productData: any) {
    const { categories, ...product } = productData;

    // Start transaction
    const { data, error } = await supabase
      .from('products')
      .insert(product)
      .select()
      .single();

    if (error) throw new Error(error.message);

    // Handle categories if provided
    if (categories && categories.length > 0) {
      await this.updateProductCategories(data.id, categories);
    }

    return await this.getProductWithCategories(data.id);
  }

  static async getProductById(id: string) {
    return await this.getProductWithCategories(id);
  }

  static async updateProduct(id: string, updateData: any) {
    const { categories, ...product } = updateData;

    const { data, error } = await supabase
      .from('products')
      .update(product)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);

    // Update categories if provided
    if (categories) {
      await this.updateProductCategories(id, categories);
    }

    return await this.getProductWithCategories(id);
  }

  static async deleteProduct(id: string) {
    // Delete will cascade to product_categories
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) throw new Error(error.message);
    return { success: true };
  }

  static async listProducts(filters: any = {}) {
    let query = supabase
      .from('products')
      .select('*');

    // Apply filters
    if (filters.active !== undefined) {
      query = query.eq('active', filters.active);
    }
    if (filters.featured !== undefined) {
      query = query.eq('featured', filters.featured);
    }
    if (filters.orderable !== undefined) {
      query = query.eq('orderable', filters.orderable);
    }
    if (filters.min_price !== undefined) {
      query = query.gte('offer_price', filters.min_price);
    }
    if (filters.max_price !== undefined) {
      query = query.lte('offer_price', filters.max_price);
    }
    if (filters.search) {
      query = query.ilike('name', `%${filters.search}%`);
    }
    if (filters.on_sale) {
      const now = new Date().toISOString();
      query = query
        .not('sale_start_at', 'is', null)
        .not('sale_end_at', 'is', null)
        .lte('sale_start_at', now)
        .gte('sale_end_at', now);
    }

    // Filter by category if specified
    if (filters.category_id) {
      const { data: productIds } = await supabase
        .from('product_categories')
        .select('product_id')
        .eq('category_id', filters.category_id);

      if (productIds && productIds.length > 0) {
        query = query.in('id', productIds.map(p => p.product_id));
      } else {
        // No products in this category
        return [];
      }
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

  static async updateProductCategories(productId: string, categoryIds: string[]) {
    // First remove existing categories
    await supabase
      .from('product_categories')
      .delete()
      .eq('product_id', productId);

    // Then add new ones
    const { error } = await supabase
      .from('product_categories')
      .insert(categoryIds.map(category_id => ({
        product_id: productId,
        category_id,
      })));

    if (error) throw new Error(error.message);
    return { success: true };
  }

  private static async getProductWithCategories(id: string) {
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (productError) throw new Error(productError.message);

    const { data: categories } = await supabase
      .from('product_categories')
      .select('category_id')
      .eq('product_id', id);

    return {
      ...product,
      categories: categories?.map(c => c.category_id) || [],
    };
  }
}