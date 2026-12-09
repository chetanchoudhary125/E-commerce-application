import express from 'express'
import { handleRegister } from '../controllers/auth.controller';


const router = express.Router()


router.post('/register', handleRegister)




export default router