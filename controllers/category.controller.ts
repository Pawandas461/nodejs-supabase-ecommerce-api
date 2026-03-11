import { Request, Response } from 'express';
import { CategoryService } from '../services/category.service';
import { Validate } from '../decorators/validate.decorator';
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { v4 as uuidv4 } from "uuid";
import {
  createCategorySchema,
  categoryImageUploadSchema,
  updateCategorySchema,
  getCategorySchema,
  deleteCategorySchema,
  listCategoriesSchema
} from '../dtos/category.dto';

const s3 = new S3Client({
  region: "auto",
  endpoint: `${process.env.R2_PUBLIC_URL}`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID ?? "",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? "",
  },
});

export class CategoryController {
  @Validate(createCategorySchema)
  static async createCategory(req: Request, res: Response) {
    try {
      const checkCategory = await CategoryService.getCategoryBySlug(req.body.slug);
      if (checkCategory) {
        return res.status(400).json({
          success: false,
          message: 'Category with this slug already exists',
        });
      }


      let imageUrl = null;

      // if (req.file) {
      //   // unique key for object
      //   const key = `categories/${uuidv4()}-${req.file.originalname}`;

      //   await s3.send(
      //     new PutObjectCommand({
      //       Bucket: process.env.R2_BUCKET,
      //       Key: key,
      //       Body: req.file.buffer,
      //       ContentType: req.file.mimetype,
      //     })
      //   );

      //   // public link (works if bucket is public or presigned GET is used)
      //   imageUrl = `https://${process.env.R2_BUCKET}.${process.env.CF_ACCOUNT_ID}.r2.cloudflarestorage.com/${key}`;
      // }

      const category = await CategoryService.createCategory({
        ...req.body,
        img: imageUrl,
      });

      res.status(201).json({
        success: true,
        data: category,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Validate(categoryImageUploadSchema)
  static async uploadCategoryImage(req: Request, res: Response) {
    try {
      const categoryId = req.params.id;
      const category = await CategoryService.getCategoryById(categoryId);
      if (!category) {
        return res.status(404).json({ success: false, message: "Category not found" });
      }

      if (!req.file) {
        return res.status(400).json({ success: false, message: "No image file provided" });
      }

      const key = `categories/${uuidv4()}-${req.file.originalname}`;

      await s3.send(
        new PutObjectCommand({
          Bucket: process.env.R2_BUCKET,
          Key: key,
          Body: req.file.buffer,
          ContentType: req.file.mimetype,
        })
      );

      const imageUrl = `https://${process.env.R2_BUCKET}.${process.env.CF_ACCOUNT_ID}.r2.cloudflarestorage.com/${key}`;

      // Update category with image URL
      const updatedCategory = await CategoryService.updateCategory(categoryId, { img: imageUrl });

      res.status(200).json({ success: true, data: updatedCategory });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  @Validate(getCategorySchema)
  static async getCategory(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const category = await CategoryService.getCategoryById(id);
      res.status(200).json({
        success: true,
        data: category,
      });
    } catch (error: any) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Validate(updateCategorySchema)
  static async updateCategory(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const category = await CategoryService.updateCategory(id, req.body);
      res.status(200).json({
        success: true,
        data: category,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Validate(deleteCategorySchema)
  static async deleteCategory(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await CategoryService.deleteCategory(id);
      res.status(200).json({
        success: true,
        message: 'Category deleted successfully',
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Validate(listCategoriesSchema)
  static async listCategories(req: Request, res: Response) {
    try {
      const categories = await CategoryService.listCategories({
        active: req.query.active as boolean | undefined,
        featured: req.query.featured as boolean | undefined,
        parent_id: req.query.parent_id as string | undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
        offset: req.query.offset ? Number(req.query.offset) : undefined,
      });
      res.status(200).json({
        success: true,
        data: categories,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
}