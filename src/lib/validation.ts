import { z } from "zod";

// Схемы валидации для API endpoints
export const classSchema = z.object({
    name: z.string().min(1, "Название класса обязательно").max(50, "Название класса слишком длинное"),
    shift: z.enum(["first", "second"]).default("first")
});

export const teacherSchema = z.object({
    fullName: z.string().min(1, "ФИО преподавателя обязательно").max(100, "ФИО слишком длинное"),
    subjects: z.array(z.string()).min(1, "Должен быть указан хотя бы один предмет"),
    classes: z.array(z.number()).min(1, "Должен быть указан хотя бы один класс"),
    availability: z.array(z.object({
        day: z.number().min(1).max(5),
        lessonIndex: z.number().min(1).max(13)
    })).default([])
});

export const roomSchema = z.object({
    name: z.string().min(1, "Название кабинета обязательно").max(50, "Название кабинета слишком длинное"),
    subjectRestrictions: z.array(z.string()).default([])
});

export const subjectSchema = z.object({
    name: z.string().min(1, "Название предмета обязательно").max(50, "Название предмета слишком длинное")
});

export const normSchema = z.object({
    classId: z.number().positive("ID класса должен быть положительным"),
    subjectId: z.number().positive("ID предмета должен быть положительным"),
    hoursPerWeek: z.number().min(1, "Количество часов должно быть не менее 1").max(20, "Слишком много часов в неделю")
});

export const lessonSchema = z.object({
    classId: z.number().positive("ID класса должен быть положительным"),
    teacherId: z.number().positive("ID преподавателя должен быть положительным"),
    roomId: z.number().positive("ID кабинета должен быть положительным"),
    subject: z.string().min(1, "Предмет обязателен"),
    dayOfWeek: z.number().min(1, "День недели должен быть от 1 до 5").max(5),
    lessonIndex: z.number().min(1, "Номер урока должен быть от 1 до 13").max(13)
});

export const constraintSchema = z.object({
    maxLessonsPerDay: z.number().min(1, "Минимум 1 урок в день").max(13, "Максимум 13 уроков в день"),
    maxLessonsPerWeek: z.number().min(1, "Минимум 1 урок в неделю").max(65, "Максимум 65 уроков в неделю")
});

// Функция для валидации и санитизации данных
export function validateAndSanitize<T>(schema: z.ZodSchema<T>, data: unknown): { success: true; data: T } | { success: false; errors: string[] } {
    try {
        const result = schema.parse(data);
        return { success: true, data: result };
    } catch (error) {
        if (error instanceof z.ZodError) {
            const errors = error.errors.map(err => `${err.path.join('.')}: ${err.message}`);
            return { success: false, errors };
        }
        return { success: false, errors: ["Неизвестная ошибка валидации"] };
    }
}

// Функция для санитизации строк (защита от XSS)
export function sanitizeString(input: string): string {
    return input
        .replace(/[<>]/g, '') // Удаляем < и >
        .replace(/javascript:/gi, '') // Удаляем javascript: ссылки
        .replace(/on\w+=/gi, '') // Удаляем event handlers
        .trim();
}

// Функция для валидации ID
export function validateId(id: string | number): number | null {
    const numId = typeof id === 'string' ? parseInt(id, 10) : id;
    return Number.isInteger(numId) && numId > 0 ? numId : null;
}
