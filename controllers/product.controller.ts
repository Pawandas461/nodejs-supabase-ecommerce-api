import { Request, Response } from 'express';
import { ProductService } from '../services/product.service';
import { Validate } from '../decorators/validate.decorator';
import { 
  createProductSchema, 
  updateProductSchema, 
  getProductSchema, 
  deleteProductSchema,
  listProductsSchema,
  updateProductCategoriesSchema
} from '../dtos/product.dto';

export class ProductController {
  @Validate(createProductSchema)
  static async createProduct(req: Request, res: Response) {
    try {
      const product = await ProductService.createProduct(req.body);
      res.status(201).json({
        success: true,
        data: product,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Validate(getProductSchema)
  static async getProduct(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const product = await ProductService.getProductById(id);
      res.status(200).json({
        success: true,
        data: product,
      });
    } catch (error: any) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Validate(updateProductSchema)
  static async updateProduct(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const product = await ProductService.updateProduct(id, req.body);
      res.status(200).json({
        success: true,
        data: product,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Validate(deleteProductSchema)
  static async deleteProduct(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await ProductService.deleteProduct(id);
      res.status(200).json({
        success: true,
        message: 'Product deleted successfully',
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Validate(listProductsSchema)
  static async listProducts(req: Request, res: Response) {
    try {
      const products = await ProductService.listProducts({
        active: req.query.active as boolean | undefined,
        featured: req.query.featured as boolean | undefined,
        orderable: req.query.orderable as boolean | undefined,
        category_id: req.query.category_id as string | undefined,
        search: req.query.search as string | undefined,
        min_price: req.query.min_price ? Number(req.query.min_price) : undefined,
        max_price: req.query.max_price ? Number(req.query.max_price) : undefined,
        on_sale: req.query.on_sale as boolean | undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
        offset: req.query.offset ? Number(req.query.offset) : undefined,
      });
      res.status(200).json({
        success: true,
        data: products,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  @Validate(updateProductCategoriesSchema)
  static async updateProductCategories(req: Request, res: Response) {
    try {
      const { product_id } = req.params;
      const { categories } = req.body;
      await ProductService.updateProductCategories(product_id, categories);
      const product = await ProductService.getProductById(product_id);
      res.status(200).json({
        success: true,
        data: product,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
}