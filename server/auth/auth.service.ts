import bcrypt from "bcrypt";
import { findUserByEmail } from "./auth.sheet";

export async function authenticateUser(
  email: string,
  password: string
) {
  const user = await findUserByEmail(email);
  if (!user) return null;

  const passwordHash = user[2];
  const isValid = await bcrypt.compare(password, passwordHash);

  if (!isValid) return null;

  return {
    id: user[0],
    email: user[1],
    role: user[3],
  };
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}
