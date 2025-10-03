"use client";

import { useState, useEffect } from "react";
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";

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

type ExcelTimetableProps = {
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

const LESSON_TIMES = Array.from({ length: 13 }, (_, i) => getLessonNumber(i + 1));

// Компонент для перетаскиваемого урока
function DraggableLesson({
    lesson,
    onDelete,
    conflicts,
    isDraggable = true
}: {
    lesson: Lesson;
    onDelete: (id: number) => void;
    conflicts: Conflict[];
    isDraggable?: boolean;
}) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: lesson.id,
        data: {
            lesson,
        },
        disabled: !isDraggable,
    });

    const style = {
        transform: CSS.Translate.toString(transform),
        opacity: isDragging ? 0.5 : 1,
    };

    const lessonConflicts = conflicts.filter(c => c.lessonId === lesson.id);
    const hasConflicts = lessonConflicts.length > 0;

    const conflictColor = hasConflicts
        ? "bg-red-100 border-red-300 text-red-800 dark:bg-red-900 dark:border-red-700 dark:text-red-200"
        : "bg-white border-gray-300 text-gray-800 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-200";

    const cursorClass = isDraggable ? "cursor-move" : "cursor-default";
    const opacityClass = isDraggable ? "" : "opacity-60";

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...(isDraggable ? listeners : {})}
            {...(isDraggable ? attributes : {})}
            className={`p-1 text-xs border transition-all hover:shadow-sm select-none ${conflictColor} ${cursorClass} ${opacityClass}`}
            onDragStart={(e) => e.preventDefault()}
            onDragEnd={(e) => e.preventDefault()}
            title={hasConflicts ? lessonConflicts.map(c => c.message).join("; ") : ""}
        >
            <div className="font-medium truncate">{lesson.subject}</div>
            <div className="text-xs opacity-75 truncate">{lesson.teacherName}</div>
            <div className="text-xs opacity-75 truncate">{lesson.roomName}</div>
            {hasConflicts && (
                <div className="text-xs text-red-600 dark:text-red-400">
                    ⚠️
                </div>
            )}
            <button
                className="text-xs text-red-600 hover:text-red-800 mt-1"
                onClick={(e) => {
                    e.stopPropagation();
                    onDelete(lesson.id);
                }}
            >
                ✕
            </button>
        </div>
    );
}

// Компонент для ячейки, в которую можно перетащить урок
function DroppableCell({
    dayId,
    lessonIndex,
    children,
    isOver
}: {
    dayId: number;
    lessonIndex: number;
    children: React.ReactNode;
    isOver: boolean;
}) {
    const { isOver: isDroppableOver, setNodeRef } = useDroppable({
        id: `${dayId}-${lessonIndex}`,
        data: {
            dayId,
            lessonIndex,
        },
    });

    return (
        <div
            ref={setNodeRef}
            className={`min-h-[80px] p-1 border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 ${isDroppableOver || isOver ? 'bg-blue-100 dark:bg-blue-900' : ''
                }`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => e.preventDefault()}
        >
            {children}
        </div>
    );
}

export default function ExcelTimetable({ lessons, conflicts, onLessonMove, onLessonDelete }: ExcelTimetableProps) {
    const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
    const [draggedLesson, setDraggedLesson] = useState<Lesson | null>(null);
    const [selectedClass, setSelectedClass] = useState<string>("all");

    // Получаем уникальные классы
    const classes = Array.from(new Set(lessons.map(l => l.className))).sort();

    function handleDragStart(event: DragStartEvent) {
        const lessonId = event.active.id as number;
        const lesson = lessons.find(l => l.id === lessonId);
        if (lesson) {
            setActiveLesson(lesson);
        }
    }

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;

        if (!over) {
            setActiveLesson(null);
            return;
        }

        const lessonId = active.id as number;
        const overId = over.id as string;

        if (overId && overId.includes("-")) {
            const [dayStr, lessonIndexStr] = overId.split("-");
            const newDay = parseInt(dayStr);
            const newLessonIndex = parseInt(lessonIndexStr);

            if (!isNaN(newDay) && !isNaN(newLessonIndex)) {
                onLessonMove(lessonId, newDay, newLessonIndex);
            }
        }

        setActiveLesson(null);
    }

    function getLessonConflicts(lessonId: number): Conflict[] {
        return conflicts.filter(c => c.lessonId === lessonId);
    }

    function getConflictColor(lessonId: number): string {
        const lessonConflicts = getLessonConflicts(lessonId);
        if (lessonConflicts.length > 0) {
            return "bg-red-100 border-red-300 text-red-800 dark:bg-red-900 dark:border-red-700 dark:text-red-200";
        }
        return "bg-white border-gray-300 text-gray-800 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-200";
    }

    function renderCell(dayId: number, lessonIndex: number) {
        const cellLessons = lessons.filter(
            l => l.dayOfWeek === dayId && l.lessonIndex === lessonIndex &&
                (selectedClass === "all" || l.className === selectedClass)
        );

        return (
            <DroppableCell key={`${dayId}-${lessonIndex}`} dayId={dayId} lessonIndex={lessonIndex} isOver={false}>
                {cellLessons.map(lesson => {
                    // Все отображаемые уроки перетаскиваемые (фильтр уже применен выше)
                    const isDraggable = true;

                    return (
                        <DraggableLesson
                            key={lesson.id}
                            lesson={lesson}
                            onDelete={onLessonDelete}
                            conflicts={conflicts}
                            isDraggable={isDraggable}
                        />
                    );
                })}
            </DroppableCell>
        );
    }

    return (
        <div
            className="space-y-4"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => e.preventDefault()}
        >
            {/* Фильтр по классам */}
            <div className="flex gap-2 items-center">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Класс:</span>
                <Select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="px-3 py-1"
                >
                    <option value="all">Все классы</option>
                    {classes.map(cls => (
                        <option key={cls} value={cls}>{cls}</option>
                    ))}
                </Select>
            </div>

            <DndContext
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
            >
                <div
                    className="overflow-x-auto"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => e.preventDefault()}
                >
                    <div
                        className="min-w-[800px]"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => e.preventDefault()}
                    >
                        {/* Excel-стиль таблица */}
                        <table
                            className="w-full border-collapse border border-gray-300 dark:border-gray-600"
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => e.preventDefault()}
                        >
                            <thead>
                                <tr>
                                    <th className="border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700 p-2 text-sm font-medium text-gray-900 dark:text-gray-100">
                                        Время
                                    </th>
                                    {DAYS.map(day => (
                                        <th key={day.id} className="border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700 p-2 text-sm font-medium text-center text-gray-900 dark:text-gray-100">
                                            {day.short}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={(e) => e.preventDefault()}
                            >
                                {LESSON_TIMES.map((time, index) => (
                                    <tr
                                        key={index}
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={(e) => e.preventDefault()}
                                    >
                                        <td className="border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 p-2 text-sm text-gray-600 dark:text-gray-400 font-medium">
                                            {time}
                                        </td>
                                        {DAYS.map(day => (
                                            <td
                                                key={day.id}
                                                className="border border-gray-300 dark:border-gray-600 p-0"
                                                onDragOver={(e) => e.preventDefault()}
                                                onDrop={(e) => e.preventDefault()}
                                            >
                                                {renderCell(day.id, index + 1)}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <DragOverlay>
                    {activeLesson ? (
                        <div className="p-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded shadow-lg opacity-90">
                            <div className="font-medium text-sm">{activeLesson.subject}</div>
                            <div className="text-xs opacity-75">{activeLesson.teacherName}</div>
                            <div className="text-xs opacity-75">{activeLesson.roomName}</div>
                        </div>
                    ) : null}
                </DragOverlay>
            </DndContext>
        </div>
    );
}
