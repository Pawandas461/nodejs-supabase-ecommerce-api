import { z } from 'zod';

const discountTypeEnum = z.enum(['percentage', 'fixed']);

export const createCategorySchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    slug: z.string().optional(),
    parent_id: z.string().uuid('Invalid parent ID').optional().nullable(),
    img: z.string().optional().nullable(),
    active: z.boolean().optional(),
    featured: z.boolean().optional(),
    details: z.string().optional().nullable(),
    discount: z.number().min(0).max(100).optional().nullable(),
    discount_type: discountTypeEnum.optional().nullable(),
  }),
});
export const categoryImageUploadSchema = z.object({
  body: z.object({
    id: z.string().uuid('Invalid ID').optional().nullable(),
    img: z.string().optional().nullable(),
  }),
});

export const updateCategorySchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid category ID'),
  }),
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').optional(),
    slug: z.string().optional(),
    parent_id: z.string().uuid('Invalid parent ID').optional().nullable(),
    img: z.string().optional().nullable(),
    active: z.boolean().optional(),
    featured: z.boolean().optional(),
    details: z.string().optional().nullable(),
    discount: z.number().min(0).max(100).optional().nullable(),
    discount_type: discountTypeEnum.optional().nullable(),
  }),
});

export const getCategorySchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid category ID'),
  }),
});

export const deleteCategorySchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid category ID'),
  }),
});

export const listCategoriesSchema = z.object({
  query: z.object({
    active: z.boolean().optional(),
    featured: z.boolean().optional(),
    parent_id: z.string().uuid('Invalid parent ID').optional().nullable(),
    limit: z.number().int().positive().max(100).optional(),
    offset: z.number().int().min(0).optional(),
  }),
});