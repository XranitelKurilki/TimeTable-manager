import { db } from "@/db/client";
import { lessons, classes, teachers, rooms, subjects } from "@/db/schema";
import { eq } from "drizzle-orm";
import * as XLSX from 'xlsx';

export async function GET(request: Request) {
    const url = new URL(request.url);
    const format = url.searchParams.get('format'); // 'excel' или 'pdf'
    const classId = url.searchParams.get('classId'); // опционально, для фильтрации по классу

    try {
        // Получаем все уроки с связанными данными
        const lessonsData = await db.select({
            id: lessons.id,
            classId: lessons.classId,
            teacherId: lessons.teacherId,
            roomId: lessons.roomId,
            subject: lessons.subject,
            dayOfWeek: lessons.dayOfWeek,
            lessonIndex: lessons.lessonIndex,
            className: classes.name,
            teacherName: teachers.fullName,
            roomName: rooms.name,
        })
            .from(lessons)
            .leftJoin(classes, eq(lessons.classId, classes.id))
            .leftJoin(teachers, eq(lessons.teacherId, teachers.id))
            .leftJoin(rooms, eq(lessons.roomId, rooms.id));

        // Фильтруем по классу если указан
        const filteredLessons = classId
            ? lessonsData.filter(lesson => lesson.classId === Number(classId))
            : lessonsData;

        if (format === 'excel') {
            return await exportToExcel(filteredLessons);
        } else if (format === 'pdf') {
            return await exportToPDF(filteredLessons);
        } else {
            return new Response('Неверный формат. Используйте ?format=excel или ?format=pdf', { status: 400 });
        }
    } catch (error) {
        console.error('Ошибка экспорта:', error);
        return new Response(`Ошибка при экспорте данных: ${error instanceof Error ? error.message : 'Неизвестная ошибка'}`, {
            status: 500,
            headers: {
                'Content-Type': 'text/plain; charset=utf-8'
            }
        });
    }
}

async function exportToExcel(lessons: any[]) {
    // Создаем рабочую книгу
    const workbook = XLSX.utils.book_new();

    // Создаем данные для таблицы
    const worksheetData = [
        ['День недели', 'Урок', 'Класс', 'Предмет', 'Преподаватель', 'Кабинет']
    ];

    const daysOfWeek = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница'];

    lessons.forEach(lesson => {
        worksheetData.push([
            daysOfWeek[lesson.dayOfWeek - 1] || `День ${lesson.dayOfWeek}`,
            lesson.lessonIndex,
            lesson.className || '',
            lesson.subject || '',
            lesson.teacherName || '',
            lesson.roomName || ''
        ]);
    });

    // Создаем лист
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

    // Добавляем лист в книгу
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Расписание');

    // Генерируем Excel файл
    const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    return new Response(excelBuffer, {
        headers: {
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition': 'attachment; filename="timetable.xlsx"',
        },
    });
}

async function exportToPDF(lessons: any[]) {
    // Создаем HTML таблицу для PDF
    const daysOfWeek = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница'];

    // Группируем уроки по дням недели
    const lessonsByDay = lessons.reduce((acc, lesson) => {
        const day = lesson.dayOfWeek;
        if (!acc[day]) acc[day] = [];
        acc[day].push(lesson);
        return acc;
    }, {} as Record<number, any[]>);

    let html = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Расписание уроков</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { text-align: center; color: #333; }
            h2 { color: #666; border-bottom: 2px solid #333; padding-bottom: 5px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; font-weight: bold; }
            tr:nth-child(even) { background-color: #f9f9f9; }
        </style>
    </head>
    <body>
        <h1>Расписание уроков</h1>
    `;

    // Создаем таблицу для каждого дня
    Object.keys(lessonsByDay).forEach(dayNum => {
        const day = Number(dayNum);
        const dayLessons = lessonsByDay[day];

        html += `<h2>${daysOfWeek[day - 1] || `День ${day}`}</h2>`;
        html += `
        <table>
            <thead>
                <tr>
                    <th>Урок</th>
                    <th>Класс</th>
                    <th>Предмет</th>
                    <th>Преподаватель</th>
                    <th>Кабинет</th>
                </tr>
            </thead>
            <tbody>
        `;

        // Данные таблицы
        dayLessons
            .sort((a, b) => a.lessonIndex - b.lessonIndex)
            .forEach(lesson => {
                html += `
                <tr>
                    <td>${lesson.lessonIndex}</td>
                    <td>${lesson.className || ''}</td>
                    <td>${lesson.subject || ''}</td>
                    <td>${lesson.teacherName || ''}</td>
                    <td>${lesson.roomName || ''}</td>
                </tr>
                `;
            });

        html += `
            </tbody>
        </table>
        `;
    });

    html += `
    </body>
    </html>
    `;

    return new Response(html, {
        headers: {
            'Content-Type': 'text/html',
            'Content-Disposition': 'attachment; filename="timetable.html"',
        },
    });
}
