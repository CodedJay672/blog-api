import type { Request, Response } from "express";
import { matchedData, validationResult } from "express-validator";

import { setAuthCookie } from "@/utils/cookie.js";
import { AppError } from "@/utils/app.error.js";

export const registerController = async (req: Request, res: Response) => {
  const { registerService } = await import("./auth.services.js");

  // handle vaidation erors
  const hasErrors = validationResult(req);
  if (!hasErrors.isEmpty()) {
    return res.status(401).send({ error: hasErrors.array() });
  }

  // get the matched validated data
  const data = matchedData<{ email: string; password: string }>(req, {
    locations: ["body"],
  });

  // proceed to register the user
  const result = await registerService(data);

  res.status(200).json(result);
};

export const loginController = async (req: Request, res: Response) => {
  const { loginService } = await import("./auth.services.js");

  // handle validation error
  const isValid = validationResult(req);
  if (!isValid.isEmpty()) {
    return res.status(401).send({ error: isValid.array() });
  }

  // get parsed req body data
  const data = matchedData<{ email: string; password: string }>(req, {
    locations: ["body"],
  });

  const result = await loginService(data);

  // create all the auth cookies
  setAuthCookie(res, {
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
  });

  // return success
  res.status(200).json({
    id: result.id,
    email: result.email,
    isVerified: result.isVerified,
    accessToken: result.accessToken,
  });
};

export const requestPasswordResetController = async (
  req: Request,
  res: Response,
) => {
  const { requestPasswordResetService } = await import("./auth.services.js");
  const hasErrors = validationResult(req);
  if (!hasErrors.isEmpty()) {
    return res.status(400).send({ error: hasErrors.array() });
  }

  const { email } = matchedData<{ email: string }>(req, {
    locations: ["body"],
  });
  await requestPasswordResetService(email);

  res.status(200).json({
    message:
      "If an account exists for this email, a password reset link has been sent.",
  });
};

export const resetPasswordController = async (req: Request, res: Response) => {
  const { resetPasswordService } = await import("./auth.services.js");
  const hasErrors = validationResult(req);
  if (!hasErrors.isEmpty()) {
    return res.status(400).send({ error: hasErrors.array() });
  }

  const data = matchedData<{ token: string; password: string }>(req, {
    locations: ["body"],
  });
  const result = await resetPasswordService(data);

  res.status(200).json(result);
};

export const logOutController = async (req: Request, res: Response) => {
  const { logOutService } = await import("./auth.services.js");
  const { clearCookie } = await import("@/utils/cookie.js");

  // verify auth cookies
  const isValidate = validationResult(req);
  if (!isValidate.isEmpty()) {
    return res.status(403).send({ error: isValidate.array() });
  }

  // get auth cookies data
  const data = matchedData<{
    refreshToken: string;
    accessToken: string;
    authorization: string;
  }>(req, {
    locations: ["cookies", "headers"],
  });

  // call the logOut service
  const result = await logOutService(data.refreshToken);
  if (!result?.isLoggedOut)
    throw new AppError(500, "Failed to log user out.", "ServerError");

  // clear the auth cookies
  clearCookie(res);

  res.status(200).send({ message: "Logged out successfully." });
};
