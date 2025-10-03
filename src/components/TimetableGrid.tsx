"use client";

import { useState, useEffect } from "react";
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent } from "@dnd-kit/core";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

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

type TimetableGridProps = {
    lessons: Lesson[];
    conflicts: Conflict[];
    onLessonMove: (lessonId: number, newDay: number, newLessonIndex: number) => void;
    onLessonDelete: (lessonId: number) => void;
};

const DAYS = [
    { id: 1, name: "Понедельник", short: "ПН" },
    { id: 2, name: "Вторник", short: "ВТ" },
    { id: 3, name: "Среда", short: "СР" },
    { id: 4, name: "Четверг", short: "ЧТ" },
    { id: 5, name: "Пятница", short: "ПТ" },
];

const LESSON_TIMES = [
    "08:00", "08:50", "09:40", "10:30", "11:20", "12:10", "13:00", "13:50"
];

export default function TimetableGrid({ lessons, conflicts, onLessonMove, onLessonDelete }: TimetableGridProps) {
    const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
    const [draggedLesson, setDraggedLesson] = useState<Lesson | null>(null);

    function handleDragStart(event: DragStartEvent) {
        const lessonId = event.active.id as number;
        const lesson = lessons.find(l => l.id === lessonId);
        if (lesson) {
            setActiveLesson(lesson);
            setDraggedLesson(lesson);
        }
    }

    function handleDragEnd(event: DragEndEvent) {
        const lessonId = event.active.id as number;
        const overId = event.over?.id;

        if (overId && typeof overId === "string" && overId.includes("-")) {
            const [dayStr, lessonIndexStr] = overId.split("-");
            const newDay = parseInt(dayStr);
            const newLessonIndex = parseInt(lessonIndexStr);

            if (!isNaN(newDay) && !isNaN(newLessonIndex)) {
                onLessonMove(lessonId, newDay, newLessonIndex);
            }
        }

        setActiveLesson(null);
        setDraggedLesson(null);
    }

    function getLessonConflicts(lessonId: number): Conflict[] {
        return conflicts.filter(c => c.lessonId === lessonId);
    }

    function getConflictColor(lessonId: number): string {
        const lessonConflicts = getLessonConflicts(lessonId);
        if (lessonConflicts.length > 0) {
            return "bg-red-100 border-red-300 text-red-800 dark:bg-red-900 dark:border-red-700 dark:text-red-200";
        }
        return "bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900 dark:border-blue-700 dark:text-blue-200";
    }

    function renderLesson(lesson: Lesson) {
        const lessonConflicts = getLessonConflicts(lesson.id);
        const hasConflicts = lessonConflicts.length > 0;

        return (
            <div
                key={lesson.id}
                id={lesson.id.toString()}
                draggable
                className={`p-2 rounded-md border cursor-move transition-all hover:shadow-md ${getConflictColor(lesson.id)}`}
                title={hasConflicts ? lessonConflicts.map(c => c.message).join("; ") : ""}
            >
                <div className="font-medium text-sm">{lesson.subject}</div>
                <div className="text-xs opacity-75">{lesson.teacherName}</div>
                <div className="text-xs opacity-75">{lesson.roomName}</div>
                {hasConflicts && (
                    <div className="text-xs text-red-600 dark:text-red-400 mt-1">
                        ⚠️ {lessonConflicts.length} конфликт(ов)
                    </div>
                )}
                <Button
                    variant="secondary"
                    size="sm"
                    className="mt-2 h-6 px-2 text-xs"
                    onClick={(e) => {
                        e.stopPropagation();
                        onLessonDelete(lesson.id);
                    }}
                >
                    Удалить
                </Button>
            </div>
        );
    }

    function renderCell(dayId: number, lessonIndex: number) {
        const cellLessons = lessons.filter(
            l => l.dayOfWeek === dayId && l.lessonIndex === lessonIndex
        );

        return (
            <div
                key={`${dayId}-${lessonIndex}`}
                id={`${dayId}-${lessonIndex}`}
                className="min-h-[120px] p-2 border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-md"
            >
                {cellLessons.map(renderLesson)}
            </div>
        );
    }

    return (
        <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
            <div className="overflow-x-auto">
                <div className="min-w-[800px]">
                    {/* Header */}
                    <div className="grid grid-cols-6 gap-2 mb-4">
                        <div className="p-3 font-semibold text-gray-900 dark:text-gray-100">Время</div>
                        {DAYS.map(day => (
                            <div key={day.id} className="p-3 font-semibold text-center text-gray-900 dark:text-gray-100">
                                {day.short}
                            </div>
                        ))}
                    </div>

                    {/* Grid */}
                    <div className="space-y-2">
                        {LESSON_TIMES.map((time, index) => (
                            <div key={index} className="grid grid-cols-6 gap-2">
                                <div className="p-3 text-sm text-gray-600 dark:text-gray-400 font-medium">
                                    {time}
                                </div>
                                {DAYS.map(day => renderCell(day.id, index + 1))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <DragOverlay>
                {activeLesson ? (
                    <div className="p-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg opacity-90">
                        <div className="font-medium text-sm">{activeLesson.subject}</div>
                        <div className="text-xs opacity-75">{activeLesson.teacherName}</div>
                        <div className="text-xs opacity-75">{activeLesson.roomName}</div>
                    </div>
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}
