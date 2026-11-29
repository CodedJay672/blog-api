import jwt from "jsonwebtoken";

import { config } from "../config/index.js";
import { SessionPayload } from "../@types/express/index.js";

const signJwt = (
  input: SessionPayload,
  secret: string,
  expiresIn: jwt.SignOptions["expiresIn"],
): string => {
  return jwt.sign(input, secret, { expiresIn });
};

const verifyJwt = (token: string, secret: string): jwt.JwtPayload => {
  // verify jwt token
  if (!token) throw new jwt.JsonWebTokenError("Invalid JsonWebToken");

  // verify the jwt token with hs256
  const payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
  if (!payload || typeof payload !== "object")
    throw new jwt.JsonWebTokenError("Invalid json web token");

  //return user payload
  return payload;
};

export const signRefreshToken = (input: SessionPayload) => {
  return signJwt(
    input,
    config.security.refreshTokenSecret,
    config.security.refreshTokenTtl,
  );
};

export const signAccessToken = (input: SessionPayload) => {
  return signJwt(
    input,
    config.security.accessTokenSecret,
    config.security.accessTokenTtl,
  );
};

export const verifyRefreshToken = (hash: string) => {
  return verifyJwt(hash, config.security.refreshTokenSecret);
};

export const verifyAccessToken = (hash: string) => {
  return verifyJwt(hash, config.security.accessTokenSecret);
};
