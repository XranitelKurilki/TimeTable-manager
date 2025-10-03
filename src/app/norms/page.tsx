"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";
import { Select } from "@/components/ui/Select";

type NormRow = {
    id: number;
    classId: number;
    subjectId: number;
    hoursPerWeek: number;
    className: string;
    subjectName: string;
};

type ClassRow = {
    id: number;
    name: string;
};

type SubjectRow = {
    id: number;
    name: string;
};

export default function NormsPage() {
    const [norms, setNorms] = useState<NormRow[]>([]);
    const [classes, setClasses] = useState<ClassRow[]>([]);
    const [subjects, setSubjects] = useState<SubjectRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedClass, setSelectedClass] = useState<string>("");
    const [selectedSubject, setSelectedSubject] = useState<string>("");
    const [hoursPerWeek, setHoursPerWeek] = useState<string>("");

    async function load() {
        setLoading(true);
        try {
            const [normsRes, classesRes, subjectsRes] = await Promise.all([
                fetch("/api/norms"),
                fetch("/api/classes"),
                fetch("/api/subjects")
            ]);
            const [normsData, classesData, subjectsData] = await Promise.all([
                normsRes.json(),
                classesRes.json(),
                subjectsRes.json()
            ]);
            setNorms(normsData);
            setClasses(classesData);
            setSubjects(subjectsData);
        } catch (error) {
            console.error("Ошибка загрузки данных:", error);
        }
        setLoading(false);
    }

    useEffect(() => {
        void load();
    }, []);

    async function add() {
        if (!selectedClass || !selectedSubject || !hoursPerWeek) return;

        const res = await fetch("/api/norms", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                classId: Number(selectedClass),
                subjectId: Number(selectedSubject),
                hoursPerWeek: Number(hoursPerWeek)
            }),
        });

        if (res.ok) {
            setSelectedClass("");
            setSelectedSubject("");
            setHoursPerWeek("");
            void load();
        } else if (res.status === 409) {
            alert("Норматив для этого класса и предмета уже существует");
        }
    }

    async function updateNorm(id: number, newHours: number) {
        const res = await fetch("/api/norms", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id,
                hoursPerWeek: newHours
            }),
        });

        if (res.ok) {
            void load();
        }
    }

    async function remove(id: number) {
        if (!confirm("Удалить норматив?")) return;

        const res = await fetch(`/api/norms?id=${id}`, { method: "DELETE" });
        if (res.ok) void load();
    }

    // Группируем нормативы по классам
    const normsByClass = norms.reduce((acc, norm) => {
        if (!acc[norm.className]) {
            acc[norm.className] = [];
        }
        acc[norm.className].push(norm);
        return acc;
    }, {} as Record<string, NormRow[]>);

    return (
        <div>
            <h1 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-gray-100">Нормативы часов</h1>

            <Card className="mb-6">
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Добавить норматив</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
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
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Предмет
                        </label>
                        <Select
                            value={selectedSubject}
                            onChange={(e) => setSelectedSubject(e.target.value)}
                            className="w-full"
                        >
                            <option value="">Выберите предмет</option>
                            {subjects.map(subject => (
                                <option key={subject.id} value={subject.id}>{subject.name}</option>
                            ))}
                        </Select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Часов в неделю
                        </label>
                        <Input
                            type="number"
                            value={hoursPerWeek}
                            onChange={(e) => setHoursPerWeek(e.target.value)}
                            placeholder="5"
                            min="1"
                            max="20"
                        />
                    </div>
                    <div className="flex items-end">
                        <Button onClick={add} disabled={!selectedClass || !selectedSubject || !hoursPerWeek}>
                            Добавить
                        </Button>
                    </div>
                </div>
            </Card>

            {loading ? (
                <p className="text-gray-600">Загрузка...</p>
            ) : (
                <div className="space-y-6">
                    {Object.entries(normsByClass).map(([className, classNorms]) => (
                        <Card key={className}>
                            <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
                                Класс {className}
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {classNorms.map((norm) => (
                                    <div key={norm.id} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-md">
                                        <div className="flex-1">
                                            <div className="font-medium text-gray-900 dark:text-gray-100">
                                                {norm.subjectName}
                                            </div>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Input
                                                    type="number"
                                                    value={norm.hoursPerWeek}
                                                    onChange={(e) => {
                                                        const newHours = Number(e.target.value);
                                                        if (newHours > 0 && newHours <= 20) {
                                                            void updateNorm(norm.id, newHours);
                                                        }
                                                    }}
                                                    className="w-16 h-8 text-sm"
                                                    min="1"
                                                    max="20"
                                                />
                                                <span className="text-sm text-gray-600 dark:text-gray-400">ч/нед</span>
                                            </div>
                                        </div>
                                        <Button
                                            variant="secondary"
                                            onClick={() => void remove(norm.id)}
                                            className="h-8 px-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-950"
                                        >
                                            ✕
                                        </Button>
                                    </div>
                                ))}
                            </div>
                            {classNorms.length === 0 && (
                                <p className="text-center text-gray-500 py-4">Нормативы не заданы</p>
                            )}
                        </Card>
                    ))}
                    {Object.keys(normsByClass).length === 0 && (
                        <Card>
                            <p className="text-center text-gray-500 py-8">Нормативы не заданы</p>
                        </Card>
                    )}
                </div>
            )}
        </div>
    );
}
