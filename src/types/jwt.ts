import { JwtPayload } from 'jsonwebtoken';

export interface AuthClaims extends JwtPayload {
  userId: string;
  email?: string;
}
