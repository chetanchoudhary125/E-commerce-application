import { Request, Response } from "express";
import { prisma } from "../config/prisma";

export const handleRegister = async  (req: Request, res: Response) => {
  const { name, email, password } = req.body;

  const existing = await prisma.user.findUnique({where: {
    email
  }}) 

  if(existing){
    return res.status(409).json({
        success: false,
        message: 'User already exist'
    })
  }

  res.send("Register working ");
};
