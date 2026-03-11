import { Request, Response} from "express";
import supabase from "../config/db";
import jwt from 'jsonwebtoken'

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: string;
        verified_at?: string | null;
        blocked: boolean;
      };
    }
  }
}

const JWT_SECRET = process.env.JWT_SECRET || 'pawanauth';

const verifyToken = async (req: Request, res: Response, next: Function): Promise<void> => {
    try {
        const token = req.headers.authorization?.split(' ')[1];

        if (!token) {
            res.status(401).json({ message: 'No token provided' });
            return;
        }

        const decoded = jwt.verify(token, JWT_SECRET);

        const userId = (decoded as jwt.JwtPayload).id;
        // console.log((decoded as jwt.JwtPayload).id);
        // console.log(typeof decoded);
        
        if (!userId) {
            res.status(401).json({ message: 'Invalid token payload' });
            return
        }

        // Get user from Supabase
        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();

        if (error || !user) {
            res.status(401).json({ message: 'Invalid token' });
            return
        }
        req.user = user;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Invalid token' });
        return
    }
};

const isAdmin = async (req: Request, res: Response, next:Function): Promise<void> => {
     try {
        // Check if user is attached to request (should be done by verifyToken)
        if (!req.user) {
            res.status(401).json({ message: 'Authentication required' });
            return;
        }

        // Check if user has admin role
        if (req.user.role !== 'admin') {
            res.status(403).json({ message: 'Admin access required' });
            return;
        }

        next();
    } catch (error) {
        res.status(500).json({ message: 'Server error during admin verification' });
        return;
    }
}

export {isAdmin, verifyToken};