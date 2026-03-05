import { query } from "../config/db.js";

export const createPost = async ({ id, title, content, image_url, author_id }) => {
  const sql = `
    INSERT INTO posts (id, title, content, image_url, author_id)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, title, content, image_url, author_id, created_at, updated_at
  `;

  const { rows } = await query(sql, [id, title, content, image_url, author_id]);
  return rows[0];
};

export const findPostById = async (id) => {
  const sql = `
    SELECT
      p.id,
      p.title,
      p.content,
      p.image_url,
      p.author_id,
      p.created_at,
      p.updated_at,
      u.name AS author_name,
      u.email AS author_email
    FROM posts p
    JOIN users u ON u.id = p.author_id
    WHERE p.id = $1
    LIMIT 1
  `;

  const { rows } = await query(sql, [id]);
  return rows[0] || null;
};

export const listPosts = async () => {
  const sql = `
    SELECT
      p.id,
      p.title,
      p.content,
      p.image_url,
      p.author_id,
      p.created_at,
      p.updated_at,
      u.name AS author_name,
      COUNT(c.id)::int AS comment_count
    FROM posts p
    JOIN users u ON u.id = p.author_id
    LEFT JOIN comments c ON c.post_id = p.id
    GROUP BY p.id, u.name
    ORDER BY p.created_at DESC
  `;

  const { rows } = await query(sql);
  return rows;
};

export const updatePost = async ({ id, title, content, image_url }) => {
  const sql = `
    UPDATE posts
    SET title = $2,
        content = $3,
        image_url = $4,
        updated_at = NOW()
    WHERE id = $1
    RETURNING id, title, content, image_url, author_id, created_at, updated_at
  `;

  const { rows } = await query(sql, [id, title, content, image_url]);
  return rows[0] || null;
};

export const deletePostById = async (id) => {
  const sql = "DELETE FROM posts WHERE id = $1";
  const result = await query(sql, [id]);
  return result.rowCount > 0;
};

export const countPosts = async () => {
  const sql = "SELECT COUNT(*)::int AS count FROM posts";
  const { rows } = await query(sql);
  return rows[0].count;
};

export const listPostsByAuthor = async (authorId) => {
  const sql = `
    SELECT id, title, content, image_url, author_id, created_at, updated_at
    FROM posts
    WHERE author_id = $1
    ORDER BY created_at DESC
  `;

  const { rows } = await query(sql, [authorId]);
  return rows;
};