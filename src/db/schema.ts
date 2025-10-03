import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const classes = sqliteTable("classes", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull().unique(),
    shift: text("shift").notNull().default("first"), // "first" или "second"
});

export const subjects = sqliteTable("subjects", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull().unique(),
});

export const classSubjectNorms = sqliteTable("class_subject_norms", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    classId: integer("class_id").notNull().references(() => classes.id, { onDelete: "cascade" }),
    subjectId: integer("subject_id").notNull().references(() => subjects.id, { onDelete: "cascade" }),
    hoursPerWeek: integer("hours_per_week").notNull(),
});

export const teachers = sqliteTable("teachers", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    fullName: text("full_name").notNull(),
    availability: text("availability", { mode: "json" }).notNull().default(sql`'[]'`),
});

export const teacherSubjects = sqliteTable("teacher_subjects", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    teacherId: integer("teacher_id").notNull().references(() => teachers.id, { onDelete: "cascade" }),
    subjectId: integer("subject_id").notNull().references(() => subjects.id, { onDelete: "cascade" }),
});

export const teacherClasses = sqliteTable("teacher_classes", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    teacherId: integer("teacher_id").notNull().references(() => teachers.id, { onDelete: "cascade" }),
    classId: integer("class_id").notNull().references(() => classes.id, { onDelete: "cascade" }),
});

export const rooms = sqliteTable("rooms", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull().unique(),
    subjectRestrictions: text("subject_restrictions", { mode: "json" }).notNull().default(sql`'[]'`),
});

export const constraintsTable = sqliteTable("constraints", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    key: text("key").notNull().unique(),
    value: text("value", { mode: "json" }).notNull().default(sql`'{}'`),
});

export const lessons = sqliteTable("lessons", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    classId: integer("class_id").notNull().references(() => classes.id, { onDelete: "cascade" }),
    teacherId: integer("teacher_id").notNull().references(() => teachers.id, { onDelete: "restrict" }),
    roomId: integer("room_id").notNull().references(() => rooms.id, { onDelete: "restrict" }),
    subject: text("subject").notNull(),
    dayOfWeek: integer("day_of_week").notNull(),
    lessonIndex: integer("lesson_index").notNull(),
});

export const lessonConflicts = sqliteTable("lesson_conflicts", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    lessonId: integer("lesson_id").notNull().references(() => lessons.id, { onDelete: "cascade" }),
    conflictType: text("conflict_type").notNull(),
    details: text("details", { mode: "json" }).notNull().default(sql`'{}'`),
});


