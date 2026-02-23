import type { Request, Response } from "express";
import * as usersService from "./users.service";

export const listUsers = async (_req: Request, res: Response): Promise<void> => {
  const users = await usersService.listUsers();
  res.status(200).json(users);
};

export const createUser = async (req: Request, res: Response): Promise<void> => {
  const user = await usersService.createUser(req.body);
  res.status(201).json(user);
};

export const changeOwnPassword = async (req: Request, res: Response): Promise<void> => {
  const result = await usersService.changeOwnPassword(req.user!, req.body.currentPassword, req.body.newPassword);
  res.status(200).json(result);
};

export const updateUserRole = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };
  const user = await usersService.updateUserRole(id, req.body.role);
  res.status(200).json(user);
};

export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };
  const result = await usersService.deleteUserCascade(id);
  res.status(200).json(result);
};

export const resetUserPassword = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };
  const result = await usersService.resetUserPassword(id, req.body.newPassword);
  res.status(200).json(result);
};
