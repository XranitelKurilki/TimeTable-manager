import { db } from "@/db/client";
import { classes, teachers, rooms, lessons, constraintsTable, classSubjectNorms, subjects, teacherSubjects, teacherClasses } from "@/db/schema";
import { eq } from "drizzle-orm";
import { checkConflicts } from "./conflict-checker";

export type TimetableSlot = {
    classId: number;
    teacherId: number;
    roomId: number;
    subject: string;
    dayOfWeek: number;
    lessonIndex: number;
};

export type GenerationResult = {
    success: boolean;
    slots: TimetableSlot[];
    conflicts: Array<{
        type: string;
        message: string;
        slot: TimetableSlot;
    }>;
    warnings: string[];
};

export async function generateTimetable(): Promise<GenerationResult> {
    const result: GenerationResult = {
        success: false,
        slots: [],
        conflicts: [],
        warnings: []
    };

    try {
        // Загружаем все данные
        const [allClasses, allTeachers, allRooms, constraintsData] = await Promise.all([
            db.select().from(classes),
            db.select().from(teachers),
            db.select().from(rooms),
            db.select().from(constraintsTable).where(eq(constraintsTable.key, "timetable"))
        ]);

        const constraints = constraintsData.length > 0 ? constraintsData[0].value as any : {};
        const maxLessonsPerDay = constraints.maxLessonsPerDay || 8;
        const maxLessonsPerWeek = constraints.maxLessonsPerWeek || 40;

        // Очищаем существующие уроки
        await db.delete(lessons);

        const slots: TimetableSlot[] = [];
        const conflicts: Array<{ type: string; message: string; slot: TimetableSlot }> = [];

        // Генерируем расписание для каждого класса
        for (const cls of allClasses) {
            // Получаем нормативы для этого класса
            const norms = await db
                .select({
                    subjectId: classSubjectNorms.subjectId,
                    subjectName: subjects.name,
                    hoursPerWeek: classSubjectNorms.hoursPerWeek
                })
                .from(classSubjectNorms)
                .leftJoin(subjects, eq(classSubjectNorms.subjectId, subjects.id))
                .where(eq(classSubjectNorms.classId, cls.id));

            const classSlots: TimetableSlot[] = [];

            // Создаем уроки для каждого предмета согласно нормативам
            for (const norm of norms) {
                // Находим учителя для этого предмета и класса
                const availableTeachers = await db
                    .select({
                        id: teachers.id,
                        fullName: teachers.fullName,
                        availability: teachers.availability
                    })
                    .from(teachers)
                    .leftJoin(teacherSubjects, eq(teachers.id, teacherSubjects.teacherId))
                    .leftJoin(teacherClasses, eq(teachers.id, teacherClasses.teacherId))
                    .where(
                        eq(teacherSubjects.subjectId, norm.subjectId) &&
                        eq(teacherClasses.classId, cls.id)
                    );

                if (availableTeachers.length === 0) {
                    result.warnings.push(`Нет учителя для предмета "${norm.subjectName}" в классе ${cls.name}`);
                    continue;
                }

                const teacher = availableTeachers[0]; // Берем первого доступного
                let hoursPlaced = 0;

                // Размещаем уроки по дням недели
                for (let day = 1; day <= 5; day++) { // Понедельник-Пятница
                    if (hoursPlaced >= norm.hoursPerWeek) break;

                    for (let lessonIndex = 1; lessonIndex <= maxLessonsPerDay; lessonIndex++) {
                        if (hoursPlaced >= norm.hoursPerWeek) break;

                        // Проверяем доступность учителя
                        const teacherAvailability = teacher.availability || [];
                        const isTeacherUnavailable = Array.isArray(teacherAvailability) &&
                            teacherAvailability.some((slot: any) => slot.day === day && slot.lessonIndex === lessonIndex);

                        if (isTeacherUnavailable) continue;

                        // Находим подходящий кабинет
                        const suitableRooms = allRooms.filter(room => {
                            // Проверяем ограничения кабинета по предметам
                            const restrictions = Array.isArray(room.subjectRestrictions) ? room.subjectRestrictions : [];
                            const subjectName = norm.subjectName || "";
                            const isSubjectAllowed = !restrictions.length ||
                                restrictions.some((restriction: string) =>
                                    restriction.toLowerCase().includes(subjectName.toLowerCase()) ||
                                    subjectName.toLowerCase().includes(restriction.toLowerCase())
                                );

                            return isSubjectAllowed;
                        });

                        if (suitableRooms.length === 0) {
                            result.warnings.push(`Нет подходящего кабинета для предмета "${norm.subjectName || 'Неизвестный предмет'}" в классе ${cls.name}`);
                            continue;
                        }

                        const room = suitableRooms[0];

                        // Проверяем конфликты
                        const slotConflicts = await checkConflicts(
                            cls.id,
                            teacher.id,
                            room.id,
                            day,
                            lessonIndex
                        );

                        if (slotConflicts.length > 0) {
                            conflicts.push(...slotConflicts.map(c => ({
                                type: c.type,
                                message: c.message,
                                slot: {
                                    classId: cls.id,
                                    teacherId: teacher.id,
                                    roomId: room.id,
                                    subject: norm.subjectName || "Неизвестный предмет",
                                    dayOfWeek: day,
                                    lessonIndex
                                }
                            })));
                            continue;
                        }

                        // Создаем урок
                        const subjectName = norm.subjectName || "Неизвестный предмет";
                        const slot: TimetableSlot = {
                            classId: cls.id,
                            teacherId: teacher.id,
                            roomId: room.id,
                            subject: subjectName,
                            dayOfWeek: day,
                            lessonIndex
                        };

                        classSlots.push(slot);
                        hoursPlaced++;

                        // Сохраняем в базу
                        await db.insert(lessons).values({
                            classId: cls.id,
                            teacherId: teacher.id,
                            roomId: room.id,
                            subject: subjectName,
                            dayOfWeek: day,
                            lessonIndex
                        });
                    }
                }

                if (hoursPlaced < norm.hoursPerWeek) {
                    result.warnings.push(`Не удалось разместить все часы для предмета "${norm.subjectName || 'Неизвестный предмет'}" в классе ${cls.name} (размещено ${hoursPlaced} из ${norm.hoursPerWeek})`);
                }
            }

            slots.push(...classSlots);
        }

        result.slots = slots;
        result.conflicts = conflicts;
        result.success = conflicts.length === 0;

        return result;

    } catch (error) {
        result.warnings.push(`Ошибка генерации: ${error instanceof Error ? error.message : 'Неизвестная ошибка'}`);
        return result;
    }
}

export async function getTimetableStats() {
    const [classesData, teachersData, roomsData, lessonsData, normsData, teacherSubjectsData] = await Promise.all([
        db.select().from(classes),
        db.select().from(teachers),
        db.select().from(rooms),
        db.select().from(lessons),
        db.select().from(classSubjectNorms),
        db.select().from(teacherSubjects)
    ]);

    const stats = {
        totalClasses: classesData.length,
        totalTeachers: teachersData.length,
        totalRooms: roomsData.length,
        totalLessons: lessonsData.length,
        classesWithNorms: new Set(normsData.map(n => n.classId)).size,
        teachersWithSubjects: new Set(teacherSubjectsData.map(ts => ts.teacherId)).size
    };

    return stats;
}
