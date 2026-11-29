import type { Request, Response } from "express";
import { matchedData, validationResult } from "express-validator";

import { AppError } from "@/utils/app.error.js";
import { OTPInsert } from "@/db/schema/otp.js";
import { authRepository } from "../auth.repositories.js";

export const verifyOTPController = async (req: Request, res: Response) => {
  const { verifyOTPService } = await import("./otp-service.js");
  const { authRepository } = await import("../auth.repositories.js");

  // check for validation errors
  const val = validationResult(req);
  if (!val.isEmpty()) {
    return res.status(401).send({ error: val.array() });
  }

  // get validated data
  const data = matchedData<{
    userId: string;
    purpose: OTPInsert["purpose"];
    otp: string;
  }>(req, { locations: ["body", "query"] });

  // get user from DB
  const user = await authRepository.findUserById(data.userId);
  if (!user) throw new AppError(404, "User not found.", "NotFound");

  const result = await verifyOTPService(data.otp, user, data.purpose);

  res.status(200).json(result);
};

export const requestOTPController = async (req: Request, res: Response) => {
  const { requestOTPService } = await import("./otp-service.js");

  // validate request queries
  const validateQueries = validationResult(req);
  if (!validateQueries.isEmpty()) {
    return res.status(400).send({ error: validateQueries.array() });
  }

  // get the matched request data
  const data = matchedData<{ userId: string; purpose: OTPInsert["purpose"] }>(
    req,
    { locations: ["query"] },
  );

  // verify user email
  const user = await authRepository.findUserById(data.userId);
  if (!user) throw new AppError(404, "User not found", "NotFound");

  // request a new otp
  const result = await requestOTPService(user.email, data.purpose);
  res.status(200).json(result);
};
