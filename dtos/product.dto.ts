import { z } from 'zod';

const discountTypeEnum = z.enum(['percentage', 'fixed']);

export const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    slug: z.string().optional(),
    short_description: z.string().optional().nullable(),
    full_description: z.string().optional().nullable(),
    featured: z.boolean().optional(),
    active: z.boolean().optional(),
    orderable: z.boolean().optional(),
    sku: z.string().optional().nullable(),
    regular_price: z.number().min(0, 'Price must be positive'),
    offer_price: z.number().min(0, 'Price must be positive'),
    stock_quantity: z.number().int().min(0).optional(),
    discount: z.number().min(0).max(100).optional().nullable(),
    discount_type: discountTypeEnum.optional().nullable(),
    sale_start_at: z.string().datetime().optional().nullable(),
    sale_end_at: z.string().datetime().optional().nullable(),
    sale_price: z.number().min(0).optional().nullable(),
    categories: z.array(z.string().uuid()).optional(),
  }).refine(data => data.offer_price <= data.regular_price, {
    message: "Offer price must be less than or equal to regular price",
    path: ["offer_price"],
  }).refine(data => {
    if ((data.sale_start_at || data.sale_end_at || data.sale_price)) {
      return data.sale_start_at && data.sale_end_at && data.sale_price;
    }
    return true;
  }, {
    message: "Sale requires start date, end date, and sale price",
    path: ["sale_start_at"],
  }),
});

export const updateProductSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid product ID'),
  }),
  body: createProductSchema.shape.body.partial(),
});

export const getProductSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid product ID'),
  }),
});

export const deleteProductSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid product ID'),
  }),
});

export const listProductsSchema = z.object({
  query: z.object({
    active: z.boolean().optional(),
    featured: z.boolean().optional(),
    orderable: z.boolean().optional(),
    category_id: z.string().uuid('Invalid category ID').optional(),
    search: z.string().optional(),
    min_price: z.number().min(0).optional(),
    max_price: z.number().min(0).optional(),
    on_sale: z.boolean().optional(),
    limit: z.number().int().positive().max(100).optional(),
    offset: z.number().int().min(0).optional(),
  }),
});

export const updateProductCategoriesSchema = z.object({
  params: z.object({
    product_id: z.string().uuid('Invalid product ID'),
  }),
  body: z.object({
    categories: z.array(z.string().uuid()),
  }),
});