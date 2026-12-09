import {validPhoto} from './photo';
// Shared validation helpers for the existing AsyncStorage data structure.
// These functions validate without silently deleting or rewriting bad records.
export const isValidMemoryDate = (value) => {
  if (typeof value !== "string") 
    return false;

  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) 
    return false;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

export const parseMemoryRecords = (raw) => {
  const records = raw == null ? [] : JSON.parse(raw);
  if (!Array.isArray(records)) throw new Error("Memory storage is not a list.");
  const seen = new Set();
  records.forEach((memory) => {
    if (!memory || typeof memory !== "object" || Array.isArray(memory)) {
      throw new Error("A memory record is not valid.");
    }
    if (typeof memory.id !== "string" || !memory.id.trim()) {
      throw new Error("A memory is missing its ID.");
    }
    if (seen.has(memory.id))
      throw new Error("Duplicate memory IDs were found.");
    seen.add(memory.id);
    if(memory.photo != null && !validPhoto(memory.photo)) throw new Error("Invalid memory photo reference.");
    if (
      typeof memory.title !== "string" ||
      !memory.title.trim() ||
      typeof memory.story !== "string" ||
      !memory.story.trim() ||
      typeof memory.category !== "string" ||
      !memory.category.trim() ||
      !isValidMemoryDate(memory.date)
    ) {
      throw new Error("A memory contains missing or invalid details.");
    }
  });
  return records;
};

export const parseCapsuleRecordsForMemoryLinking = (raw) => {
  const records = raw == null ? [] : JSON.parse(raw);
  if (!Array.isArray(records))
    throw new Error("Capsule storage is not a list.");
  const seen = new Set();
  records.forEach((capsule) => {
    if (
      !capsule ||
      typeof capsule !== "object" ||
      Array.isArray(capsule) ||
      typeof capsule.id !== "string" ||
      !capsule.id.trim()
    ) {
      throw new Error("A capsule record is invalid.");
    }
    if (seen.has(capsule.id))
      throw new Error("Duplicate capsule IDs were found.");
    seen.add(capsule.id);
    if (
      capsule.memoryIds !== undefined &&
      (!Array.isArray(capsule.memoryIds) ||
        capsule.memoryIds.some((id) => typeof id !== "string"))
    ) {
      throw new Error("A capsule has invalid linked memory references.");
    }
  });
  return records;
};
