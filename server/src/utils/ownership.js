import mongoose from "mongoose";
import { AppError } from "./AppError.js";

/** Load a document that belongs to `owner`, or throw 404. */
export async function findOwned(Model, id, owner, label = Model.modelName) {
  if (!mongoose.isValidObjectId(id)) throw new AppError(`${label} not found`, 404);
  const doc = await Model.findOne({ _id: id, owner });
  if (!doc) throw new AppError(`${label} not found`, 404);
  return doc;
}

/** Normalise an optional reference: "" / null → null, otherwise must be owned. */
export async function ownedRef(Model, id, owner) {
  if (!id) return null;
  const doc = await findOwned(Model, id, owner);
  return doc._id;
}
