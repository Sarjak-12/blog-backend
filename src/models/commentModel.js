import { query } from "../config/db.js";

export const createComment = async ({ id, content, post_id, user_id }) => {
  const sql = `
    INSERT INTO comments (id, content, post_id, user_id)
    VALUES ($1, $2, $3, $4)
    RETURNING id, content, post_id, user_id, created_at
  `;

  const { rows } = await query(sql, [id, content, post_id, user_id]);
  return rows[0];
};

export const listCommentsByPostId = async (postId) => {
  const sql = `
    SELECT
      c.id,
      c.content,
      c.post_id,
      c.user_id,
      c.created_at,
      u.name AS user_name,
      u.role AS user_role
    FROM comments c
    JOIN users u ON u.id = c.user_id
    WHERE c.post_id = $1
    ORDER BY c.created_at ASC
  `;

  const { rows } = await query(sql, [postId]);
  return rows;
};

export const findCommentById = async (id) => {
  const sql = `
    SELECT id, content, post_id, user_id, created_at
    FROM comments
    WHERE id = $1
    LIMIT 1
  `;

  const { rows } = await query(sql, [id]);
  return rows[0] || null;
};

export const deleteCommentById = async (id) => {
  const sql = "DELETE FROM comments WHERE id = $1";
  const result = await query(sql, [id]);
  return result.rowCount > 0;
};

export const countComments = async () => {
  const sql = "SELECT COUNT(*)::int AS count FROM comments";
  const { rows } = await query(sql);
  return rows[0].count;
};