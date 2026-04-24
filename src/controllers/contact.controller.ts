import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../types';
import * as contactService from '../services/contact.service';
import { CreateContactInput } from '../validations/contact.validation';

export async function createContactMessage(req: Request, res: Response) {
  const data = req.body as CreateContactInput;
  const message = await contactService.createContactMessage(data);
  res.status(201).json({ success: true, data: message });
}

export async function getContactMessages(_req: AuthenticatedRequest, res: Response) {
  const messages = await contactService.getContactMessages();
  res.status(200).json({ success: true, data: messages });
}

export async function markContactAsRead(req: Request, res: Response) {
  const { id } = req.params;
  const message = await contactService.markContactAsRead(id);
  res.status(200).json({ success: true, data: message });
}

export async function deleteContactMessage(req: Request, res: Response) {
  const { id } = req.params;
  const result = await contactService.deleteContactMessage(id);
  res.status(200).json({ success: true, data: result });
}

