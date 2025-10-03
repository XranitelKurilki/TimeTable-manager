"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

type ClassRow = {
    id: number;
    name: string;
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

export default function ClassViewPage() {
    const [classes, setClasses] = useState<ClassRow[]>([]);
    const [selectedClass, setSelectedClass] = useState<string>("");
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        async function loadClasses() {
            const res = await fetch("/api/classes");
            const data = await res.json();
            setClasses(data);
        }
        void loadClasses();
    }, []);

    async function loadClassSchedule() {
        if (!selectedClass) return;

        setLoading(true);
        try {
            const res = await fetch("/api/lessons");
            const allLessons = await res.json();

            // Фильтруем уроки для выбранного класса
            const classLessons = allLessons.filter((lesson: Lesson) =>
                lesson.classId === Number(selectedClass)
            );

            setLessons(classLessons);
        } catch (error) {
            console.error("Ошибка загрузки расписания:", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadClassSchedule();
    }, [selectedClass]);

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
            <h1 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-gray-100">Расписание класса</h1>

            <Card className="mb-6">
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Выберите класс</h3>
                <div className="flex gap-4 items-end">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Класс
                        </label>
                        <Select
                            value={selectedClass}
                            onChange={(e) => setSelectedClass(e.target.value)}
                            className="w-full"
                        >
                            <option value="">Выберите класс</option>
                            {classes.map(cls => (
                                <option key={cls.id} value={cls.id}>{cls.name}</option>
                            ))}
                        </Select>
                    </div>
                    <Button
                        onClick={() => void loadClassSchedule()}
                        disabled={!selectedClass || loading}
                    >
                        {loading ? "Загрузка..." : "Обновить"}
                    </Button>
                </div>
            </Card>

            {selectedClass && (
                <Card>
                    <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
                        Расписание: {classes.find(c => c.id === Number(selectedClass))?.name}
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
                                                            <div key={lesson.id} className="p-2 bg-green-100 dark:bg-green-900 rounded text-xs">
                                                                <div className="font-medium text-green-800 dark:text-green-200">
                                                                    {lesson.subject}
                                                                </div>
                                                                <div className="text-green-600 dark:text-green-300">
                                                                    {lesson.teacherName}
                                                                </div>
                                                                <div className="text-green-500 dark:text-green-400">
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
