import mongoose from "mongoose";
import { Lead } from "../models/Lead.js";
import { Note } from "../models/Note.js";
import { Task } from "../models/Task.js";
import { LEAD_STAGES } from "../config/constants.js";
import { AppError } from "../utils/AppError.js";
import { pick } from "../utils/pick.js";
import { findOwned } from "../utils/ownership.js";
import { escapeRegex } from "../utils/escapeRegex.js";

const FIELDS = ["name", "email", "phone", "company", "status", "priority", "source", "value", "notes", "tags"];

/** List the owner's leads with optional stage/priority/source/search filters. */
export function list(owner, query = {}) {
  const filter = { owner };
  for (const key of ["status", "priority", "source"]) {
    if (typeof query[key] === "string" && query[key]) filter[key] = query[key];
  }
  if (query.search) {
    const rx = new RegExp(escapeRegex(query.search), "i");
    filter.$or = [{ name: rx }, { company: rx }, { email: rx }];
  }
  return Lead.find(filter).sort({ order: 1, createdAt: -1 });
}

export const get = (owner, id) => findOwned(Lead, id, owner, "Lead");

export function create(owner, data) {
  return Lead.create({ ...pick(data, FIELDS), owner });
}

export async function update(owner, id, data) {
  const lead = await findOwned(Lead, id, owner, "Lead");
  lead.set(pick(data, FIELDS));
  return lead.save();
}

/** Delete a lead and detach it from notes/tasks that referenced it. */
export async function remove(owner, id) {
  const lead = await findOwned(Lead, id, owner, "Lead");
  await Promise.all([
    lead.deleteOne(),
    Note.updateMany({ owner, lead: lead._id }, { lead: null }),
    Task.updateMany({ owner, relatedLead: lead._id }, { relatedLead: null }),
  ]);
}

/** Persist Kanban moves: updates = [{ id, status, order }]. */
export async function reorder(owner, updates) {
  if (!Array.isArray(updates) || updates.length === 0) {
    throw new AppError("updates must be a non-empty array", 400);
  }
  const ops = updates.map(({ id, status, order }) => {
    if (!mongoose.isValidObjectId(id)) throw new AppError(`Invalid lead id: ${id}`, 400);
    if (!LEAD_STAGES.includes(status)) throw new AppError(`Invalid stage: ${status}`, 400);
    if (!Number.isInteger(order) || order < 0) throw new AppError(`Invalid order: ${order}`, 400);
    return { updateOne: { filter: { _id: id, owner }, update: { status, order } } };
  });
  await Lead.bulkWrite(ops);
}
