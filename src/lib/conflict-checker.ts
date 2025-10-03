import { db } from "@/db/client";
import { lessons, teachers, classes, rooms } from "@/db/schema";
import { eq, and, not } from "drizzle-orm";

export type ConflictType =
    | "teacher_double_booking"
    | "class_double_booking"
    | "room_double_booking"
    | "teacher_unavailable"
    | "room_capacity_exceeded";

export type Conflict = {
    type: ConflictType;
    message: string;
    lessonId?: number;
    conflictingLessonId?: number;
};

export async function checkConflicts(
    classId: number,
    teacherId: number,
    roomId: number,
    dayOfWeek: number,
    lessonIndex: number,
    excludeLessonId?: number
): Promise<Conflict[]> {
    const conflicts: Conflict[] = [];

    // 1. Проверка двойной занятости учителя
    const teacherConflicts = await db
        .select()
        .from(lessons)
        .where(
            and(
                eq(lessons.teacherId, teacherId),
                eq(lessons.dayOfWeek, dayOfWeek),
                eq(lessons.lessonIndex, lessonIndex),
                excludeLessonId ? not(eq(lessons.id, excludeLessonId)) : undefined
            )
        );

    if (teacherConflicts.length > 0) {
        conflicts.push({
            type: "teacher_double_booking",
            message: "Учитель уже ведёт урок в это время",
            conflictingLessonId: teacherConflicts[0].id
        });
    }

    // 2. Проверка двойной занятости класса
    const classConflicts = await db
        .select()
        .from(lessons)
        .where(
            and(
                eq(lessons.classId, classId),
                eq(lessons.dayOfWeek, dayOfWeek),
                eq(lessons.lessonIndex, lessonIndex),
                excludeLessonId ? not(eq(lessons.id, excludeLessonId)) : undefined
            )
        );

    if (classConflicts.length > 0) {
        conflicts.push({
            type: "class_double_booking",
            message: "Класс уже занят в это время",
            conflictingLessonId: classConflicts[0].id
        });
    }

    // 3. Проверка двойной занятости кабинета
    const roomConflicts = await db
        .select()
        .from(lessons)
        .where(
            and(
                eq(lessons.roomId, roomId),
                eq(lessons.dayOfWeek, dayOfWeek),
                eq(lessons.lessonIndex, lessonIndex),
                excludeLessonId ? not(eq(lessons.id, excludeLessonId)) : undefined
            )
        );

    if (roomConflicts.length > 0) {
        conflicts.push({
            type: "room_double_booking",
            message: "Кабинет уже занят в это время",
            conflictingLessonId: roomConflicts[0].id
        });
    }

    // 4. Проверка недоступности учителя (из настроек)
    const teacher = await db.select().from(teachers).where(eq(teachers.id, teacherId));
    if (teacher.length > 0) {
        const availability = teacher[0].availability;
        if (Array.isArray(availability)) {
            const isUnavailable = availability.some(
                (slot: any) => slot.day === dayOfWeek && slot.lessonIndex === lessonIndex
            );
            if (isUnavailable) {
                conflicts.push({
                    type: "teacher_unavailable",
                    message: "Учитель недоступен в это время"
                });
            }
        }
    }

    // 5. Проверка ограничений кабинета по предметам
    const room = await db.select().from(rooms).where(eq(rooms.id, roomId));

    if (room.length > 0) {
        const restrictions = room[0].subjectRestrictions;
        if (Array.isArray(restrictions) && restrictions.length > 0) {
            const isSubjectAllowed = restrictions.some((restriction: string) =>
                restriction.toLowerCase().includes(subject.toLowerCase()) ||
                subject.toLowerCase().includes(restriction.toLowerCase())
            );
            if (!isSubjectAllowed) {
                conflicts.push({
                    type: "room_subject_restriction",
                    message: `Предмет "${subject}" не может проводиться в кабинете ${room[0].name}`
                });
            }
        }
    }

    return conflicts;
}

export async function getAllConflicts(): Promise<Conflict[]> {
    const allLessons = await db.select().from(lessons);
    const allConflicts: Conflict[] = [];

    for (const lesson of allLessons) {
        const conflicts = await checkConflicts(
            lesson.classId,
            lesson.teacherId,
            lesson.roomId,
            lesson.dayOfWeek,
            lesson.lessonIndex,
            lesson.id
        );

        allConflicts.push(...conflicts.map(c => ({ ...c, lessonId: lesson.id })));
    }

    return allConflicts;
}
