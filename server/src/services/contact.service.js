import { Contact } from "../models/Contact.js";
import { Note } from "../models/Note.js";
import { Task } from "../models/Task.js";
import { pick } from "../utils/pick.js";
import { findOwned } from "../utils/ownership.js";
import { escapeRegex } from "../utils/escapeRegex.js";

const FIELDS = ["name", "title", "company", "email", "phone", "tags", "favorite", "notes"];

export function list(owner, query = {}) {
  const filter = { owner };
  if (query.search) {
    const rx = new RegExp(escapeRegex(query.search), "i");
    filter.$or = [{ name: rx }, { company: rx }, { email: rx }, { tags: rx }];
  }
  if (query.favorite === "true") filter.favorite = true;
  return Contact.find(filter).sort({ favorite: -1, createdAt: -1 });
}

export const get = (owner, id) => findOwned(Contact, id, owner, "Contact");

export function create(owner, data) {
  return Contact.create({ ...pick(data, FIELDS), owner });
}

export async function update(owner, id, data) {
  const contact = await findOwned(Contact, id, owner, "Contact");
  contact.set(pick(data, FIELDS));
  return contact.save();
}

export async function remove(owner, id) {
  const contact = await findOwned(Contact, id, owner, "Contact");
  await Promise.all([
    contact.deleteOne(),
    Note.updateMany({ owner, contact: contact._id }, { contact: null }),
    Task.updateMany({ owner, relatedContact: contact._id }, { relatedContact: null }),
  ]);
}
