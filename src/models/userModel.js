import { query } from "../config/db.js";

const baseSelect = `
  SELECT id, name, email, role, created_at
  FROM users
`;

export const createUser = async ({ id, name, email, password, role = "user" }) => {
  const sql = `
    INSERT INTO users (id, name, email, password, role)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, name, email, role, created_at
  `;
  const { rows } = await query(sql, [id, name, email, password, role]);
  return rows[0];
};

export const findUserByEmail = async (email) => {
  const sql = `
    SELECT id, name, email, password, role, created_at, refresh_token_hash
    FROM users
    WHERE email = $1
    LIMIT 1
  `;
  const { rows } = await query(sql, [email]);
  return rows[0] || null;
};

export const findUserById = async (id) => {
  const sql = `${baseSelect} WHERE id = $1 LIMIT 1`;
  const { rows } = await query(sql, [id]);
  return rows[0] || null;
};

export const findUserByIdWithSecrets = async (id) => {
  const sql = `
    SELECT id, name, email, password, role, created_at, refresh_token_hash
    FROM users
    WHERE id = $1
    LIMIT 1
  `;
  const { rows } = await query(sql, [id]);
  return rows[0] || null;
};

export const updateUserRefreshTokenHash = async (id, refreshTokenHash) => {
  const sql = `
    UPDATE users
    SET refresh_token_hash = $2
    WHERE id = $1
  `;
  await query(sql, [id, refreshTokenHash]);
};

export const clearUserRefreshTokenHash = async (id) => {
  const sql = `
    UPDATE users
    SET refresh_token_hash = NULL
    WHERE id = $1
  `;
  await query(sql, [id]);
};

export const listUsers = async () => {
  const sql = `
    ${baseSelect}
    ORDER BY created_at DESC
  `;
  const { rows } = await query(sql);
  return rows;
};

export const updateUserRole = async (id, role) => {
  const sql = `
    UPDATE users
    SET role = $2
    WHERE id = $1
    RETURNING id, name, email, role, created_at
  `;
  const { rows } = await query(sql, [id, role]);
  return rows[0] || null;
};

export const countUsers = async () => {
  const sql = "SELECT COUNT(*)::int AS count FROM users";
  const { rows } = await query(sql);
  return rows[0].count;
};