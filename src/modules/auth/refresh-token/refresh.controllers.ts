import { setAuthCookie } from "@/utils/cookie.js";
import type { Request, Response } from "express";
import { matchedData, validationResult } from "express-validator";

export const refreshController = async (req: Request, res: Response) => {
  const { refreshAccessTokenService } = await import("./refresh.services.js");

  const validationData = validationResult(req);
  if (!validationData.isEmpty()) {
    return res.status(400).send({ error: validationData.array() });
  }

  const data = matchedData<{ refreshToken: string }>(req, {
    locations: ["cookies"],
  });

  const result = await refreshAccessTokenService(data.refreshToken, res);

  setAuthCookie(res, {
    accessToken: result.newAccessToken,
    refreshToken: result.newToken,
  });

  res.status(200).json(result.user);
};
