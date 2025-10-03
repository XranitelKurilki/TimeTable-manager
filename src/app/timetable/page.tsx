"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import ExcelTimetable from "@/components/ExcelTimetable";

type TimetableStats = {
    totalClasses: number;
    totalTeachers: number;
    totalRooms: number;
    totalLessons: number;
    classesWithNorms: number;
    teachersWithSubjects: number;
};

type GenerationResult = {
    success: boolean;
    slots: any[];
    conflicts: any[];
    warnings: string[];
    stats: TimetableStats;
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

type Conflict = {
    type: string;
    message: string;
    lessonId?: number;
    conflictingLessonId?: number;
};

export default function TimetablePage() {
    const [mounted, setMounted] = useState(false);
    const [stats, setStats] = useState<TimetableStats | null>(null);
    const [generating, setGenerating] = useState(false);
    const [result, setResult] = useState<GenerationResult | null>(null);
    const [loading, setLoading] = useState(true);
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [conflicts, setConflicts] = useState<Conflict[]>([]);
    const [activeTab, setActiveTab] = useState<"generate" | "edit" | "teacher-view" | "class-view" | "room-view">("generate");

    useEffect(() => {
        setMounted(true);
    }, []);

    async function loadStats() {
        setLoading(true);
        try {
            const res = await fetch("/api/timetable/generate");
            const data = await res.json();
            setStats(data.stats);
        } catch (error) {
            console.error("Ошибка загрузки статистики:", error);
        }
        setLoading(false);
    }

    async function loadLessons() {
        try {
            const [lessonsRes, conflictsRes] = await Promise.all([
                fetch("/api/lessons"),
                fetch("/api/lessons/conflicts")
            ]);
            const lessonsData = await lessonsRes.json();
            const conflictsData = await conflictsRes.json();
            setLessons(lessonsData);
            setConflicts(conflictsData);
        } catch (error) {
            console.error("Ошибка загрузки уроков:", error);
        }
    }

    useEffect(() => {
        void loadStats();
        void loadLessons();
    }, []);

    async function generateTimetable() {
        setGenerating(true);
        try {
            const res = await fetch("/api/timetable/generate", {
                method: "POST",
            });
            const data = await res.json();
            setResult(data);
            setStats(data.stats);
            await loadLessons(); // Перезагружаем уроки после генерации
        } catch (error) {
            console.error("Ошибка генерации:", error);
        }
        setGenerating(false);
    }

    async function moveLesson(lessonId: number, newDay: number, newLessonIndex: number) {
        try {
            const res = await fetch("/api/lessons", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: lessonId,
                    dayOfWeek: newDay,
                    lessonIndex: newLessonIndex
                }),
            });

            if (res.ok) {
                await loadLessons(); // Перезагружаем уроки и конфликты
            }
        } catch (error) {
            console.error("Ошибка перемещения урока:", error);
        }
    }

    async function deleteLesson(lessonId: number) {
        if (!confirm("Удалить урок?")) return;

        try {
            const res = await fetch(`/api/lessons?id=${lessonId}`, {
                method: "DELETE",
            });

            if (res.ok) {
                await loadLessons(); // Перезагружаем уроки и конфликты
            }
        } catch (error) {
            console.error("Ошибка удаления урока:", error);
        }
    }

    if (!mounted) {
        return (
            <div>
                <h1 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-gray-100">Расписание</h1>
                <p className="text-gray-600">Загрузка...</p>
            </div>
        );
    }

    if (loading) {
        return (
            <div>
                <h1 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-gray-100">Расписание</h1>
                <p className="text-gray-600">Загрузка...</p>
            </div>
        );
    }

    return (
        <div>
            <h1 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-gray-100">Расписание</h1>

            {/* Tabs */}
            <div className="mb-6">
                <div className="flex flex-wrap gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
                    <button
                        onClick={() => setActiveTab("generate")}
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === "generate"
                            ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm"
                            : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                            }`}
                    >
                        Генерация
                    </button>
                    <button
                        onClick={() => setActiveTab("edit")}
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === "edit"
                            ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm"
                            : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                            }`}
                    >
                        Редактирование
                    </button>
                    <button
                        onClick={() => setActiveTab("teacher-view")}
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === "teacher-view"
                            ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm"
                            : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                            }`}
                    >
                        Преподаватель
                    </button>
                    <button
                        onClick={() => setActiveTab("class-view")}
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === "class-view"
                            ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm"
                            : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                            }`}
                    >
                        Класс
                    </button>
                    <button
                        onClick={() => setActiveTab("room-view")}
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === "room-view"
                            ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm"
                            : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                            }`}
                    >
                        Кабинет
                    </button>
                </div>
            </div>

            {activeTab === "generate" && (
                <>
                    {stats && (
                        <Card className="mb-6">
                            <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Статистика</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                                <div>
                                    <span className="text-gray-600 dark:text-gray-400">Классов:</span>
                                    <span className="ml-2 font-medium text-gray-900 dark:text-gray-100">{stats.totalClasses}</span>
                                </div>
                                <div>
                                    <span className="text-gray-600 dark:text-gray-400">Учителей:</span>
                                    <span className="ml-2 font-medium text-gray-900 dark:text-gray-100">{stats.totalTeachers}</span>
                                </div>
                                <div>
                                    <span className="text-gray-600 dark:text-gray-400">Кабинетов:</span>
                                    <span className="ml-2 font-medium text-gray-900 dark:text-gray-100">{stats.totalRooms}</span>
                                </div>
                                <div>
                                    <span className="text-gray-600 dark:text-gray-400">Уроков:</span>
                                    <span className="ml-2 font-medium text-gray-900 dark:text-gray-100">{stats.totalLessons}</span>
                                </div>
                                <div>
                                    <span className="text-gray-600 dark:text-gray-400">Классов с нормативами:</span>
                                    <span className="ml-2 font-medium text-gray-900 dark:text-gray-100">{stats.classesWithNorms}</span>
                                </div>
                                <div>
                                    <span className="text-gray-600 dark:text-gray-400">Учителей с предметами:</span>
                                    <span className="ml-2 font-medium text-gray-900 dark:text-gray-100">{stats.teachersWithSubjects}</span>
                                </div>
                            </div>
                        </Card>
                    )}

                    <Card className="mb-6">
                        <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Автогенерация расписания</h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-4">
                            Система автоматически создаст расписание с учётом всех ограничений и нормативов часов.
                        </p>
                        <Button
                            onClick={generateTimetable}
                            disabled={generating}
                            className="bg-green-600 hover:bg-green-700 text-white dark:bg-green-700 dark:hover:bg-green-600"
                        >
                            {generating ? "Генерация..." : "Сгенерировать расписание"}
                        </Button>
                    </Card>

                    {result && (
                        <div className="space-y-6">
                            <Card className={result.success ? "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950" : "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950"}>
                                <h3 className={`mb-4 text-lg font-semibold ${result.success ? "text-green-800 dark:text-green-200" : "text-red-800 dark:text-red-200"}`}>
                                    {result.success ? "✅ Расписание успешно сгенерировано" : "❌ Ошибки при генерации"}
                                </h3>
                                <div className="space-y-2 text-sm">
                                    <div>
                                        <span className="text-gray-600 dark:text-gray-400">Создано уроков:</span>
                                        <span className="ml-2 font-medium text-gray-900 dark:text-gray-100">{result.slots.length}</span>
                                    </div>
                                    {result.conflicts.length > 0 && (
                                        <div>
                                            <span className="text-red-600 dark:text-red-400">Конфликтов:</span>
                                            <span className="ml-2 font-medium text-red-800 dark:text-red-200">{result.conflicts.length}</span>
                                        </div>
                                    )}
                                    {result.warnings.length > 0 && (
                                        <div>
                                            <span className="text-yellow-600 dark:text-yellow-400">Предупреждений:</span>
                                            <span className="ml-2 font-medium text-yellow-800 dark:text-yellow-200">{result.warnings.length}</span>
                                        </div>
                                    )}
                                </div>
                            </Card>

                            {result.conflicts.length > 0 && (
                                <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
                                    <h3 className="mb-4 text-lg font-semibold text-red-800 dark:text-red-200">Конфликты</h3>
                                    <div className="space-y-2">
                                        {result.conflicts.map((conflict, index) => (
                                            <div key={index} className="p-3 bg-red-100 dark:bg-red-900 rounded-md">
                                                <div className="font-medium text-red-800 dark:text-red-200">{conflict.message}</div>
                                                <div className="text-sm text-red-600 dark:text-red-400">
                                                    {conflict.slot.subject} - День {conflict.slot.dayOfWeek}, Урок {conflict.slot.lessonIndex}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </Card>
                            )}

                            {result.warnings.length > 0 && (
                                <Card className="border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
                                    <h3 className="mb-4 text-lg font-semibold text-yellow-800 dark:text-yellow-200">Предупреждения</h3>
                                    <div className="space-y-2">
                                        {result.warnings.map((warning, index) => (
                                            <div key={index} className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-md">
                                                <div className="text-yellow-800 dark:text-yellow-200">{warning}</div>
                                            </div>
                                        ))}
                                    </div>
                                </Card>
                            )}
                        </div>
                    )}
                </>
            )}

            {activeTab === "edit" && (
                <div className="space-y-6">
                    <Card>
                        <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Редактирование расписания</h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-4">
                            Перетаскивайте уроки для изменения времени. Конфликты подсвечиваются красным цветом.
                        </p>
                        <div className="mb-4 flex gap-4">
                            <Button onClick={loadLessons} variant="secondary">
                                Обновить
                            </Button>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                Всего уроков: {lessons.length} | Конфликтов: {conflicts.length}
                            </div>
                        </div>
                    </Card>

                    {conflicts.length > 0 && (
                        <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
                            <h3 className="mb-4 text-lg font-semibold text-red-800 dark:text-red-200">Конфликты в расписании</h3>
                            <div className="space-y-2">
                                {conflicts.map((conflict, index) => {
                                    const lesson = lessons.find(l => l.id === conflict.lessonId);
                                    return (
                                        <div key={index} className="p-3 bg-red-100 dark:bg-red-900 rounded-md">
                                            <div className="font-medium text-red-800 dark:text-red-200">{conflict.message}</div>
                                            {lesson && (
                                                <div className="text-sm text-red-600 dark:text-red-400">
                                                    {lesson.subject} - {lesson.className} - День {lesson.dayOfWeek}, Урок {lesson.lessonIndex}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </Card>
                    )}

                    <Card>
                        <ExcelTimetable
                            lessons={lessons}
                            conflicts={conflicts}
                            onLessonMove={moveLesson}
                            onLessonDelete={deleteLesson}
                        />
                    </Card>
                </div>
            )}

            {activeTab === "teacher-view" && (
                <TeacherViewTab />
            )}

            {activeTab === "class-view" && (
                <ClassViewTab />
            )}

            {activeTab === "room-view" && (
                <RoomViewTab />
            )}
        </div>
    );
}

// Компонент для просмотра расписания преподавателя
function TeacherViewTab() {
    const [teachers, setTeachers] = useState<{ id: number; fullName: string }[]>([]);
    const [selectedTeacher, setSelectedTeacher] = useState<string>("");
    const [teacherLessons, setTeacherLessons] = useState<Lesson[]>([]);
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
            const teacherLessons = allLessons.filter((lesson: Lesson) =>
                lesson.teacherId === Number(selectedTeacher)
            );
            setTeacherLessons(teacherLessons);
        } catch (error) {
            console.error("Ошибка загрузки расписания:", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadTeacherSchedule();
    }, [selectedTeacher]);

    const daysOfWeek = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница"];

    // Функция для получения номера урока с учетом смен
    function getLessonNumber(lessonIndex: number): string {
        if (lessonIndex <= 6) {
            return `${lessonIndex} (1 смена)`;
        } else if (lessonIndex === 7) {
            return `7(0) (1 и 2 смена)`;
        } else {
            return `${lessonIndex - 7} (2 смена)`;
        }
    }

    const lessonTimes = Array.from({ length: 13 }, (_, i) => getLessonNumber(i + 1));

    const timetableCells = Array.from({ length: 5 }, (_, day) =>
        Array.from({ length: 13 }, (_, lessonIndex) => ({
            day: day + 1,
            lessonIndex: lessonIndex + 1,
            lessons: teacherLessons.filter(lesson =>
                lesson.dayOfWeek === day + 1 && lesson.lessonIndex === lessonIndex + 1
            )
        }))
    );

    return (
        <div className="space-y-6">
            <Card>
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Выберите преподавателя</h3>
                <div className="flex gap-4 items-end">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Преподаватель
                        </label>
                        <select
                            value={selectedTeacher}
                            onChange={(e) => setSelectedTeacher(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                        >
                            <option value="">Выберите преподавателя</option>
                            {teachers.map(teacher => (
                                <option key={teacher.id} value={teacher.id}>{teacher.fullName}</option>
                            ))}
                        </select>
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

// Компонент для просмотра расписания класса
function ClassViewTab() {
    const [classes, setClasses] = useState<{ id: number; name: string }[]>([]);
    const [selectedClass, setSelectedClass] = useState<string>("");
    const [classLessons, setClassLessons] = useState<Lesson[]>([]);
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
            const classLessons = allLessons.filter((lesson: Lesson) =>
                lesson.classId === Number(selectedClass)
            );
            setClassLessons(classLessons);
        } catch (error) {
            console.error("Ошибка загрузки расписания:", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadClassSchedule();
    }, [selectedClass]);

    const daysOfWeek = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница"];

    // Функция для получения номера урока с учетом смен
    function getLessonNumber(lessonIndex: number): string {
        if (lessonIndex <= 6) {
            return `${lessonIndex} (1 смена)`;
        } else if (lessonIndex === 7) {
            return `7(0) (1 и 2 смена)`;
        } else {
            return `${lessonIndex - 7} (2 смена)`;
        }
    }

    const lessonTimes = Array.from({ length: 13 }, (_, i) => getLessonNumber(i + 1));

    const timetableCells = Array.from({ length: 5 }, (_, day) =>
        Array.from({ length: 13 }, (_, lessonIndex) => ({
            day: day + 1,
            lessonIndex: lessonIndex + 1,
            lessons: classLessons.filter(lesson =>
                lesson.dayOfWeek === day + 1 && lesson.lessonIndex === lessonIndex + 1
            )
        }))
    );

    return (
        <div className="space-y-6">
            <Card>
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Выберите класс</h3>
                <div className="flex gap-4 items-end">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Класс
                        </label>
                        <select
                            value={selectedClass}
                            onChange={(e) => setSelectedClass(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                        >
                            <option value="">Выберите класс</option>
                            {classes.map(cls => (
                                <option key={cls.id} value={cls.id}>{cls.name}</option>
                            ))}
                        </select>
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

// Компонент для просмотра загрузки кабинета
function RoomViewTab() {
    const [rooms, setRooms] = useState<{ id: number; name: string }[]>([]);
    const [selectedRoom, setSelectedRoom] = useState<string>("");
    const [roomLessons, setRoomLessons] = useState<Lesson[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        async function loadRooms() {
            const res = await fetch("/api/rooms");
            const data = await res.json();
            setRooms(data);
        }
        void loadRooms();
    }, []);

    async function loadRoomSchedule() {
        if (!selectedRoom) return;

        setLoading(true);
        try {
            const res = await fetch("/api/lessons");
            const allLessons = await res.json();
            const roomLessons = allLessons.filter((lesson: Lesson) =>
                lesson.roomId === Number(selectedRoom)
            );
            setRoomLessons(roomLessons);
        } catch (error) {
            console.error("Ошибка загрузки расписания:", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadRoomSchedule();
    }, [selectedRoom]);

    const daysOfWeek = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница"];

    // Функция для получения номера урока с учетом смен
    function getLessonNumber(lessonIndex: number): string {
        if (lessonIndex <= 6) {
            return `${lessonIndex} (1 смена)`;
        } else if (lessonIndex === 7) {
            return `7(0) (1 и 2 смена)`;
        } else {
            return `${lessonIndex - 7} (2 смена)`;
        }
    }

    const lessonTimes = Array.from({ length: 13 }, (_, i) => getLessonNumber(i + 1));

    const timetableCells = Array.from({ length: 5 }, (_, day) =>
        Array.from({ length: 13 }, (_, lessonIndex) => ({
            day: day + 1,
            lessonIndex: lessonIndex + 1,
            lessons: roomLessons.filter(lesson =>
                lesson.dayOfWeek === day + 1 && lesson.lessonIndex === lessonIndex + 1
            )
        }))
    );

    const totalSlots = 5 * 13;
    const occupiedSlots = roomLessons.length;
    const occupancyRate = totalSlots > 0 ? (occupiedSlots / totalSlots * 100).toFixed(1) : 0;

    return (
        <div className="space-y-6">
            <Card>
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Выберите кабинет</h3>
                <div className="flex gap-4 items-end">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Кабинет
                        </label>
                        <select
                            value={selectedRoom}
                            onChange={(e) => setSelectedRoom(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                        >
                            <option value="">Выберите кабинет</option>
                            {rooms.map(room => (
                                <option key={room.id} value={room.id}>{room.name}</option>
                            ))}
                        </select>
                    </div>
                    <Button
                        onClick={() => void loadRoomSchedule()}
                        disabled={!selectedRoom || loading}
                    >
                        {loading ? "Загрузка..." : "Обновить"}
                    </Button>
                </div>
            </Card>

            {selectedRoom && (
                <>
                    <Card>
                        <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
                            Статистика загрузки: {rooms.find(r => r.id === Number(selectedRoom))?.name}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900 rounded-lg">
                                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{occupiedSlots}</div>
                                <div className="text-sm text-blue-600 dark:text-blue-400">Занятых слотов</div>
                            </div>
                            <div className="text-center p-4 bg-green-50 dark:bg-green-900 rounded-lg">
                                <div className="text-2xl font-bold text-green-600 dark:text-green-400">{totalSlots - occupiedSlots}</div>
                                <div className="text-sm text-green-600 dark:text-green-400">Свободных слотов</div>
                            </div>
                            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900 rounded-lg">
                                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{occupancyRate}%</div>
                                <div className="text-sm text-purple-600 dark:text-purple-400">Загрузка</div>
                            </div>
                        </div>
                    </Card>

                    <Card>
                        <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
                            Расписание: {rooms.find(r => r.id === Number(selectedRoom))?.name}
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
                                                                <div key={lesson.id} className="p-2 bg-orange-100 dark:bg-orange-900 rounded text-xs">
                                                                    <div className="font-medium text-orange-800 dark:text-orange-200">
                                                                        {lesson.subject}
                                                                    </div>
                                                                    <div className="text-orange-600 dark:text-orange-300">
                                                                        {lesson.className}
                                                                    </div>
                                                                    <div className="text-orange-500 dark:text-orange-400">
                                                                        {lesson.teacherName}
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
                </>
            )}
        </div>
    );
}
