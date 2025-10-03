"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";

type RoomRow = {
    id: number;
    name: string;
    subjectRestrictions: string[];
};

type SubjectRow = {
    id: number;
    name: string;
};

export default function RoomsPage() {
    const [rooms, setRooms] = useState<RoomRow[]>([]);
    const [subjects, setSubjects] = useState<SubjectRow[]>([]);
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(true);
    const [editingRoom, setEditingRoom] = useState<number | null>(null);
    const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);

    async function load() {
        setLoading(true);
        try {
            const [roomsRes, subjectsRes] = await Promise.all([
                fetch("/api/rooms"),
                fetch("/api/subjects")
            ]);
            const [roomsData, subjectsData] = await Promise.all([
                roomsRes.json(),
                subjectsRes.json()
            ]);
            setRooms(roomsData);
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
        if (!name.trim()) return;

        const res = await fetch("/api/rooms", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: name.trim(),
                subjectRestrictions: [] // По умолчанию все предметы разрешены
            }),
        });

        if (res.ok) {
            setName("");
            void load();
        }
    }

    async function updateRoom(id: number) {
        const res = await fetch(`/api/rooms/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                subjectRestrictions: selectedSubjects
            }),
        });

        if (res.ok) {
            setEditingRoom(null);
            setSelectedSubjects([]);
            void load();
        }
    }

    async function remove(id: number) {
        if (!confirm("Удалить кабинет?")) return;

        const res = await fetch(`/api/rooms/${id}`, { method: "DELETE" });
        if (res.ok) void load();
    }

    function startEditing(room: RoomRow) {
        setEditingRoom(room.id);
        setSelectedSubjects(room.subjectRestrictions || []);
    }

    function toggleSubject(subjectName: string) {
        setSelectedSubjects(prev =>
            prev.includes(subjectName)
                ? prev.filter(name => name !== subjectName)
                : [...prev, subjectName]
        );
    }

    return (
        <div>
            <h1 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-gray-100">Кабинеты</h1>

            <Card className="mb-6">
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Добавить кабинет</h3>
                <div className="flex gap-2">
                    <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Название кабинета (например, 137)"
                        className="w-64"
                        onKeyDown={(e) => e.key === "Enter" && void add()}
                    />
                    <Button onClick={add}>Добавить</Button>
                </div>
            </Card>

            {loading ? (
                <p className="text-gray-600">Загрузка...</p>
            ) : (
                <div className="space-y-4">
                    {rooms.map((room) => (
                        <Card key={room.id} className="p-6">
                            <div className="flex items-start justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{room.name}</h3>
                                <div className="flex gap-2">
                                    <Button
                                        variant="secondary"
                                        onClick={() => startEditing(room)}
                                        className="text-sm"
                                    >
                                        Редактировать
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        onClick={() => void remove(room.id)}
                                        className="h-8 px-3 py-1 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-950"
                                    >
                                        Удалить
                                    </Button>
                                </div>
                            </div>

                            {editingRoom === room.id ? (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Разрешенные предметы (отметьте предметы, которые можно проводить в этом кабинете)
                                        </label>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                            {subjects.map(subject => (
                                                <label key={subject.id} className="flex items-center">
                                                    <Checkbox
                                                        checked={selectedSubjects.includes(subject.name)}
                                                        onChange={() => toggleSubject(subject.name)}
                                                        className="mr-2"
                                                    />
                                                    <span className="text-sm text-gray-700 dark:text-gray-300">{subject.name}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <Button onClick={() => void updateRoom(room.id)}>
                                            Сохранить
                                        </Button>
                                        <Button variant="secondary" onClick={() => setEditingRoom(null)}>
                                            Отмена
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Разрешенные предметы:</h4>
                                    {room.subjectRestrictions && room.subjectRestrictions.length > 0 ? (
                                        <div className="flex flex-wrap gap-2">
                                            {room.subjectRestrictions.map(subject => (
                                                <span key={subject} className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded text-sm">
                                                    {subject}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-gray-500 text-sm">Все предметы разрешены</p>
                                    )}
                                </div>
                            )}
                        </Card>
                    ))}
                    {rooms.length === 0 && (
                        <Card>
                            <p className="text-center text-gray-500 py-4">Список кабинетов пуст</p>
                        </Card>
                    )}
                </div>
            )}
        </div>
    );
}