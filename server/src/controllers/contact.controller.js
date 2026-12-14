import { asyncHandler } from "../utils/asyncHandler.js";
import * as contactService from "../services/contact.service.js";

export const list = asyncHandler(async (req, res) => {
  const contacts = await contactService.list(req.user._id, req.query);
  res.json({ success: true, count: contacts.length, contacts });
});

export const get = asyncHandler(async (req, res) => {
  const contact = await contactService.get(req.user._id, req.params.id);
  res.json({ success: true, contact });
});

export const create = asyncHandler(async (req, res) => {
  const contact = await contactService.create(req.user._id, req.body);
  res.status(201).json({ success: true, contact });
});

export const update = asyncHandler(async (req, res) => {
  const contact = await contactService.update(req.user._id, req.params.id, req.body);
  res.json({ success: true, contact });
});

export const remove = asyncHandler(async (req, res) => {
  await contactService.remove(req.user._id, req.params.id);
  res.json({ success: true, message: "Contact deleted" });
});
