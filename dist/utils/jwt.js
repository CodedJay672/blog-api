import jwt from "jsonwebtoken";
import { config } from "../config/index.js";
const signJwt = (input, secret, expiresIn) => {
    return jwt.sign(input, secret, { expiresIn });
};
const verifyJwt = (token, secret) => {
    // verify jwt token
    if (!token)
        throw new jwt.JsonWebTokenError("Invalid JsonWebToken");
    // verify the jwt token with hs256
    const payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
    if (!payload || typeof payload !== "object")
        throw new jwt.JsonWebTokenError("Invalid json web token");
    //return user payload
    return payload;
};
export const signRefreshToken = (input) => {
    return signJwt(input, config.security.refreshTokenSecret, config.security.refreshTokenTtl);
};
export const signAccessToken = (input) => {
    return signJwt(input, config.security.accessTokenSecret, config.security.accessTokenTtl);
};
export const verifyRefreshToken = (hash) => {
    return verifyJwt(hash, config.security.refreshTokenSecret);
};
export const verifyAccessToken = (hash) => {
    return verifyJwt(hash, config.security.accessTokenSecret);
};
