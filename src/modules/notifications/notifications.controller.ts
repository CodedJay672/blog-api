import type { Request, Response } from "express";
import { matchedData, validationResult } from "express-validator";

import {
  getNotificationsService,
  markNotificationReadService,
} from "./notifications.service.js";

export const getNotificationsController = async (
  req: Request,
  res: Response,
) => {
  const validation = validationResult(req);
  if (!validation.isEmpty()) {
    return res.status(400).send({ error: validation.array() });
  }

  if (!req.profile) {
    return res.status(401).send({ error: "Unauthorized profile request." });
  }

  const { limit = 20, offset = 0 } = matchedData<{
    limit?: number;
    offset?: number;
  }>(req, { locations: ["query"] });

  const result = await getNotificationsService(req.profile.id, limit, offset);
  return res.status(200).json(result);
};

export const markNotificationReadController = async (
  req: Request,
  res: Response,
) => {
  const validation = validationResult(req);
  if (!validation.isEmpty()) {
    return res.status(400).send({ error: validation.array() });
  }

  if (!req.profile) {
    return res.status(401).send({ error: "Unauthorized profile request." });
  }

  const { notificationId } = matchedData<{ notificationId: string }>(req, {
    locations: ["params"],
  });

  const result = await markNotificationReadService(
    notificationId,
    req.profile.id,
  );
  return res.status(200).json(result);
};
