import jwt from 'jsonwebtoken'

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET as string;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET as string;

interface Payload {
    id: string,
    role: 
}

export function signAccessToken (payload) {
  jwt.sign(payload, ACCESS_SECRET, {expiresIn: "15m"})
}