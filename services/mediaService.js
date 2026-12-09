import {
  getFirestore,
  doc,
  setDoc,
  getDocFromServer,
  deleteDoc,
} from "firebase/firestore";
import { app, auth } from "./firebase";
import { validPhoto, validImageData } from "../utils/photo";
function object(uid, photo) {
  if (!uid || auth?.currentUser?.uid !== uid || !validPhoto(photo))
    throw new Error("Invalid photo or account session.");
  return doc(getFirestore(app), "users", uid, "photos", photo.id);
}
export async function uploadPhoto(uid, base64) {
  if (!validImageData(base64))
    throw new Error("Photo is too large or invalid. Choose another image.");
  const photo = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`,
  };
  await setDoc(object(uid, photo), { base64, contentType: "image/jpeg" });
  return photo;
}
export async function readPhoto(uid, photo) {
  const snapshot = await getDocFromServer(object(uid, photo));
  if (auth?.currentUser?.uid !== uid) throw new Error("Account changed.");
  if (!snapshot.exists() || !validImageData(snapshot.data().base64))
    throw new Error("Photo unavailable.");
  return `data:image/jpeg;base64,${snapshot.data().base64}`;
}
export async function removePhoto(uid, photo) {
  if (photo) await deleteDoc(object(uid, photo));
}
