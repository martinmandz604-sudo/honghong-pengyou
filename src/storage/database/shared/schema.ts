import { pgTable, serial, text, timestamp, integer, index } from "drizzle-orm/pg-core"

// 系统健康检查表（保留，不要删除）
export const healthCheck = pgTable("health_check", {
  id: serial().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

// 博客文章表
export const blogPosts = pgTable(
  "blog_posts",
  {
    id: serial().primaryKey(),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    content: text("content").notNull(),
    created_at: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  },
  (table) => [
    index("blog_posts_created_at_idx").on(table.created_at),
  ]
);

// 用户表
export const users = pgTable(
  "users",
  {
    id: serial().primaryKey(),
    username: text("username").notNull().unique(),
    password: text("password").notNull(),
    created_at: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  },
  (table) => [
    index("users_username_idx").on(table.username),
  ]
);

// 游戏记录表
export const gameRecords = pgTable(
  "game_records",
  {
    id: serial().primaryKey(),
    user_id: integer("user_id").notNull(),
    scenario: text("scenario").notNull(),
    final_score: integer("final_score").notNull(),
    result: text("result").notNull(), // 'win' | 'lose'
    played_at: timestamp("played_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  },
  (table) => [
    index("game_records_user_id_idx").on(table.user_id),
    index("game_records_played_at_idx").on(table.played_at),
  ]
);
