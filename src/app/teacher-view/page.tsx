"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

type TeacherRow = {
    id: number;
    fullName: string;
};

type Lesson = {
    id: number;
    classId: number;
    teacherId: number;
    roomId: number;
    subject: string;
    dayOfWeek: number;
    lessonIndex: number;
    className: string;
    teacherName: string;
    roomName: string;
};

const daysOfWeek = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница"];
const lessonTimes = Array.from({ length: 8 }, (_, i) => `${i + 1} урок`);

export default function TeacherViewPage() {
    const [teachers, setTeachers] = useState<TeacherRow[]>([]);
    const [selectedTeacher, setSelectedTeacher] = useState<string>("");
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        async function loadTeachers() {
            const res = await fetch("/api/teachers");
            const data = await res.json();
            setTeachers(data);
        }
        void loadTeachers();
    }, []);

    async function loadTeacherSchedule() {
        if (!selectedTeacher) return;

        setLoading(true);
        try {
            const res = await fetch("/api/lessons");
            const allLessons = await res.json();

            // Фильтруем уроки для выбранного преподавателя
            const teacherLessons = allLessons.filter((lesson: Lesson) =>
                lesson.teacherId === Number(selectedTeacher)
            );

            setLessons(teacherLessons);
        } catch (error) {
            console.error("Ошибка загрузки расписания:", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadTeacherSchedule();
    }, [selectedTeacher]);

    // Создаем таблицу расписания
    const timetableCells = Array.from({ length: 5 }, (_, day) =>
        Array.from({ length: 8 }, (_, lessonIndex) => ({
            day: day + 1,
            lessonIndex: lessonIndex + 1,
            lessons: lessons.filter(lesson =>
                lesson.dayOfWeek === day + 1 && lesson.lessonIndex === lessonIndex + 1
            )
        }))
    );

    return (
        <div>
            <h1 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-gray-100">Расписание преподавателя</h1>

            <Card className="mb-6">
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Выберите преподавателя</h3>
                <div className="flex gap-4 items-end">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Преподаватель
                        </label>
                        <Select
                            value={selectedTeacher}
                            onChange={(e) => setSelectedTeacher(e.target.value)}
                            className="w-full"
                        >
                            <option value="">Выберите преподавателя</option>
                            {teachers.map(teacher => (
                                <option key={teacher.id} value={teacher.id}>{teacher.fullName}</option>
                            ))}
                        </Select>
                    </div>
                    <Button
                        onClick={() => void loadTeacherSchedule()}
                        disabled={!selectedTeacher || loading}
                    >
                        {loading ? "Загрузка..." : "Обновить"}
                    </Button>
                </div>
            </Card>

            {selectedTeacher && (
                <Card>
                    <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
                        Расписание: {teachers.find(t => t.id === Number(selectedTeacher))?.fullName}
                    </h3>

                    <div className="overflow-x-auto">
                        <div className="min-w-[800px]">
                            <table className="w-full border-collapse border border-gray-300 dark:border-gray-600">
                                <thead>
                                    <tr>
                                        <th className="border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700 p-2 text-sm font-medium text-gray-900 dark:text-gray-100">
                                            Время
                                        </th>
                                        {daysOfWeek.map((day, index) => (
                                            <th key={index} className="border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700 p-2 text-sm font-medium text-center text-gray-900 dark:text-gray-100">
                                                {day}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {lessonTimes.map((time, index) => (
                                        <tr key={index}>
                                            <td className="border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 p-2 text-sm text-gray-600 dark:text-gray-400 font-medium">
                                                {time}
                                            </td>
                                            {timetableCells.map((dayCells, dayIdx) => {
                                                const cell = dayCells[index];
                                                return (
                                                    <td key={dayIdx} className="border border-gray-300 dark:border-gray-600 p-2">
                                                        {cell.lessons.map(lesson => (
                                                            <div key={lesson.id} className="p-2 bg-indigo-100 dark:bg-indigo-900 rounded text-xs">
                                                                <div className="font-medium text-indigo-800 dark:text-indigo-200">
                                                                    {lesson.subject}
                                                                </div>
                                                                <div className="text-indigo-600 dark:text-indigo-300">
                                                                    {lesson.className}
                                                                </div>
                                                                <div className="text-indigo-500 dark:text-indigo-400">
                                                                    {lesson.roomName}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </Card>
            )}
        </div>
    );
}
