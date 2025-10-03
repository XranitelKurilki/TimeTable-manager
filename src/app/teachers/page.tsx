"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";

type TeacherRow = {
    id: number;
    fullName: string;
    subjects: Array<{ id: number; name: string }>;
    classes: Array<{ id: number; name: string }>;
    availability: any[];
};

type SubjectRow = {
    id: number;
    name: string;
};

type ClassRow = {
    id: number;
    name: string;
};

export default function TeachersPage() {
    const [teachers, setTeachers] = useState<TeacherRow[]>([]);
    const [subjects, setSubjects] = useState<SubjectRow[]>([]);
    const [classes, setClasses] = useState<ClassRow[]>([]);
    const [fullName, setFullName] = useState("");
    const [selectedSubjects, setSelectedSubjects] = useState<number[]>([]);
    const [selectedClasses, setSelectedClasses] = useState<number[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingTeacher, setEditingTeacher] = useState<number | null>(null);

    async function load() {
        setLoading(true);
        try {
            const [teachersRes, subjectsRes, classesRes] = await Promise.all([
                fetch("/api/teachers"),
                fetch("/api/subjects"),
                fetch("/api/classes")
            ]);
            const [teachersData, subjectsData, classesData] = await Promise.all([
                teachersRes.json(),
                subjectsRes.json(),
                classesRes.json()
            ]);
            setTeachers(teachersData);
            setSubjects(subjectsData);
            setClasses(classesData);
        } catch (error) {
            console.error("Ошибка загрузки данных:", error);
        }
        setLoading(false);
    }

    useEffect(() => {
        void load();
    }, []);

    async function add() {
        if (!fullName.trim()) return;

        const res = await fetch("/api/teachers", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                fullName: fullName.trim(),
                subjectIds: selectedSubjects,
                classIds: selectedClasses
            }),
        });

        if (res.ok) {
            setFullName("");
            setSelectedSubjects([]);
            setSelectedClasses([]);
            void load();
        }
    }

    async function updateTeacher(id: number) {
        const res = await fetch(`/api/teachers/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                subjectIds: selectedSubjects,
                classIds: selectedClasses
            }),
        });

        if (res.ok) {
            setEditingTeacher(null);
            setSelectedSubjects([]);
            setSelectedClasses([]);
            void load();
        }
    }

    async function remove(id: number) {
        if (!confirm("Удалить преподавателя?")) return;

        const res = await fetch(`/api/teachers/${id}`, { method: "DELETE" });
        if (res.ok) void load();
    }

    function startEditing(teacher: TeacherRow) {
        setEditingTeacher(teacher.id);
        setSelectedSubjects(teacher.subjects.map(s => s.id));
        setSelectedClasses(teacher.classes.map(c => c.id));
    }

    function toggleSubject(subjectId: number) {
        setSelectedSubjects(prev =>
            prev.includes(subjectId)
                ? prev.filter(id => id !== subjectId)
                : [...prev, subjectId]
        );
    }

    function toggleClass(classId: number) {
        setSelectedClasses(prev =>
            prev.includes(classId)
                ? prev.filter(id => id !== classId)
                : [...prev, classId]
        );
    }

    return (
        <div>
            <h1 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-gray-100">Преподаватели</h1>

            <Card className="mb-6">
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Добавить преподавателя</h3>
                <div className="space-y-4">
                    <Input
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="ФИО преподавателя"
                        className="w-full"
                    />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Предметы
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {subjects.map(subject => (
                                <label key={subject.id} className="flex items-center">
                                    <Checkbox
                                        checked={selectedSubjects.includes(subject.id)}
                                        onChange={() => toggleSubject(subject.id)}
                                        className="mr-2"
                                    />
                                    <span className="text-sm text-gray-700 dark:text-gray-300">{subject.name}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Классы
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {classes.map(cls => (
                                <label key={cls.id} className="flex items-center">
                                    <Checkbox
                                        checked={selectedClasses.includes(cls.id)}
                                        onChange={() => toggleClass(cls.id)}
                                        className="mr-2"
                                    />
                                    <span className="text-sm text-gray-700 dark:text-gray-300">{cls.name}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <Button onClick={add} disabled={!fullName.trim()}>
                        Добавить
                    </Button>
                </div>
            </Card>

            {loading ? (
                <p className="text-gray-600">Загрузка...</p>
            ) : (
                <div className="space-y-4">
                    {teachers.map((teacher) => (
                        <Card key={teacher.id} className="p-6">
                            <div className="flex items-start justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{teacher.fullName}</h3>
                                <div className="flex gap-2">
                                    <Button
                                        variant="secondary"
                                        onClick={() => startEditing(teacher)}
                                        className="text-sm"
                                    >
                                        Редактировать
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        onClick={() => void remove(teacher.id)}
                                        className="h-8 px-3 py-1 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-950"
                                    >
                                        Удалить
                                    </Button>
                                </div>
                            </div>

                            {editingTeacher === teacher.id ? (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Предметы
                                        </label>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                            {subjects.map(subject => (
                                                <label key={subject.id} className="flex items-center">
                                                    <Checkbox
                                                        checked={selectedSubjects.includes(subject.id)}
                                                        onChange={() => toggleSubject(subject.id)}
                                                        className="mr-2"
                                                    />
                                                    <span className="text-sm text-gray-700 dark:text-gray-300">{subject.name}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Классы
                                        </label>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                            {classes.map(cls => (
                                                <label key={cls.id} className="flex items-center">
                                                    <Checkbox
                                                        checked={selectedClasses.includes(cls.id)}
                                                        onChange={() => toggleClass(cls.id)}
                                                        className="mr-2"
                                                    />
                                                    <span className="text-sm text-gray-700 dark:text-gray-300">{cls.name}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <Button onClick={() => void updateTeacher(teacher.id)}>
                                            Сохранить
                                        </Button>
                                        <Button variant="secondary" onClick={() => setEditingTeacher(null)}>
                                            Отмена
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <div>
                                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Предметы:</h4>
                                        {teacher.subjects.length > 0 ? (
                                            <div className="flex flex-wrap gap-2">
                                                {teacher.subjects.map(subject => (
                                                    <span key={subject.id} className="px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded text-sm">
                                                        {subject.name}
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-gray-500 text-sm">Предметы не назначены</p>
                                        )}
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Классы:</h4>
                                        {teacher.classes.length > 0 ? (
                                            <div className="flex flex-wrap gap-2">
                                                {teacher.classes.map(cls => (
                                                    <span key={cls.id} className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded text-sm">
                                                        {cls.name}
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-gray-500 text-sm">Классы не назначены</p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </Card>
                    ))}
                    {teachers.length === 0 && (
                        <Card>
                            <p className="text-center text-gray-500 py-4">Список преподавателей пуст</p>
                        </Card>
                    )}
                </div>
            )}
        </div>
    );
}