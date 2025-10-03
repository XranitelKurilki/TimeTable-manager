"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

type RoomRow = {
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

export default function RoomViewPage() {
    const [rooms, setRooms] = useState<RoomRow[]>([]);
    const [selectedRoom, setSelectedRoom] = useState<string>("");
    const [lessons, setLessons] = useState<Lesson[]>([]);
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

            // Фильтруем уроки для выбранного кабинета
            const roomLessons = allLessons.filter((lesson: Lesson) =>
                lesson.roomId === Number(selectedRoom)
            );

            setLessons(roomLessons);
        } catch (error) {
            console.error("Ошибка загрузки расписания:", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadRoomSchedule();
    }, [selectedRoom]);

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

    // Подсчитываем статистику загрузки
    const totalSlots = 5 * 8; // 5 дней * 8 уроков
    const occupiedSlots = lessons.length;
    const occupancyRate = totalSlots > 0 ? (occupiedSlots / totalSlots * 100).toFixed(1) : 0;

    return (
        <div>
            <h1 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-gray-100">Загрузка кабинета</h1>

            <Card className="mb-6">
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Выберите кабинет</h3>
                <div className="flex gap-4 items-end">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Кабинет
                        </label>
                        <Select
                            value={selectedRoom}
                            onChange={(e) => setSelectedRoom(e.target.value)}
                            className="w-full"
                        >
                            <option value="">Выберите кабинет</option>
                            {rooms.map(room => (
                                <option key={room.id} value={room.id}>{room.name}</option>
                            ))}
                        </Select>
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
                    <Card className="mb-6">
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
