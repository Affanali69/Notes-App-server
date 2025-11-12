import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

const auth = (req, res, next) => {
  const token = req.cookies.auth_token; 

  if (!token) {
    return res.status(401).json({ msg: 'No token, authorization denied. Please log in.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch (err) {
  
    res.status(401).json({ msg: 'Token is not valid or has expired' });
  }
};

export default auth;