import { Note } from "../models/Note.js";
import { Lead } from "../models/Lead.js";
import { Contact } from "../models/Contact.js";
import { pick } from "../utils/pick.js";
import { findOwned, ownedRef } from "../utils/ownership.js";
import { escapeRegex } from "../utils/escapeRegex.js";

const POPULATE = [
  { path: "lead", select: "name company" },
  { path: "contact", select: "name company" },
];

/** Resolve body fields, validating that linked lead/contact belong to the owner. */
async function resolveFields(owner, data) {
  const fields = pick(data, ["content", "pinned"]);
  if ("lead" in data) fields.lead = await ownedRef(Lead, data.lead, owner);
  if ("contact" in data) fields.contact = await ownedRef(Contact, data.contact, owner);
  return fields;
}

/** Pinned first, newest first. Optional ?lead=<id> and ?search=<text>. */
export function list(owner, query = {}) {
  const filter = { owner };
  if (typeof query.lead === "string" && query.lead) filter.lead = query.lead;
  if (query.search) filter.content = new RegExp(escapeRegex(query.search), "i");
  return Note.find(filter).sort({ pinned: -1, createdAt: -1 }).populate(POPULATE);
}

export async function create(owner, data) {
  const note = await Note.create({ ...(await resolveFields(owner, data)), owner });
  return note.populate(POPULATE);
}

export async function update(owner, id, data) {
  const note = await findOwned(Note, id, owner, "Note");
  note.set(await resolveFields(owner, data));
  await note.save();
  return note.populate(POPULATE);
}

export async function remove(owner, id) {
  const note = await findOwned(Note, id, owner, "Note");
  await note.deleteOne();
}
