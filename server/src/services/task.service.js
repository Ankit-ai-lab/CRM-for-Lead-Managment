import { Task } from "../models/Task.js";
import { Lead } from "../models/Lead.js";
import { Contact } from "../models/Contact.js";
import { pick } from "../utils/pick.js";
import { findOwned, ownedRef } from "../utils/ownership.js";

const POPULATE = [
  { path: "relatedLead", select: "name company" },
  { path: "relatedContact", select: "name company" },
];

/** Resolve body fields, validating that linked lead/contact belong to the owner. */
async function resolveFields(owner, data) {
  const fields = pick(data, ["title", "description", "dueDate", "status", "priority"]);
  if (fields.dueDate === "") fields.dueDate = null;
  if ("relatedLead" in data) fields.relatedLead = await ownedRef(Lead, data.relatedLead, owner);
  if ("relatedContact" in data) {
    fields.relatedContact = await ownedRef(Contact, data.relatedContact, owner);
  }
  return fields;
}

/** Soonest due first (tasks without a due date last). Optional ?status / ?priority. */
export async function list(owner, query = {}) {
  const filter = { owner };
  for (const key of ["status", "priority"]) {
    if (typeof query[key] === "string" && query[key]) filter[key] = query[key];
  }
  const tasks = await Task.find(filter).sort({ dueDate: 1, createdAt: -1 }).populate(POPULATE);
  return [...tasks.filter((t) => t.dueDate), ...tasks.filter((t) => !t.dueDate)];
}

export async function create(owner, data) {
  const task = await Task.create({ ...(await resolveFields(owner, data)), owner });
  return task.populate(POPULATE);
}

export async function update(owner, id, data) {
  const task = await findOwned(Task, id, owner, "Task");
  task.set(await resolveFields(owner, data));
  await task.save();
  return task.populate(POPULATE);
}

export async function remove(owner, id) {
  const task = await findOwned(Task, id, owner, "Task");
  await task.deleteOne();
}
