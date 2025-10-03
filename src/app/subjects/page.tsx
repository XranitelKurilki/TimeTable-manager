"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

type SubjectRow = {
    id: number;
    name: string;
};

export default function SubjectsPage() {
    const [items, setItems] = useState<SubjectRow[]>([]);
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(true);

    async function load() {
        setLoading(true);
        const res = await fetch("/api/subjects");
        const data = await res.json();
        setItems(data);
        setLoading(false);
    }

    useEffect(() => {
        void load();
    }, []);

    async function add() {
        if (!name.trim()) return;

        const res = await fetch("/api/subjects", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: name.trim() }),
        });
        if (res.ok) {
            setName("");
            void load();
        } else if (res.status === 409) {
            alert("Предмет с таким названием уже существует");
        }
    }

    async function remove(id: number) {
        if (!confirm("Удалить предмет?")) return;

        const res = await fetch(`/api/subjects/${id}`, { method: "DELETE" });
        if (res.ok) void load();
    }

    return (
        <div>
            <h1 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-gray-100">Предметы</h1>
            <Card className="mb-6">
                <div className="flex gap-2">
                    <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Название предмета (например, Математика)"
                        className="w-64"
                        onKeyDown={(e) => e.key === "Enter" && void add()}
                    />
                    <Button onClick={add}>Добавить</Button>
                </div>
            </Card>
            {loading ? (
                <p className="text-gray-600">Загрузка...</p>
            ) : (
                <Card>
                    <div className="space-y-2">
                        {items.map((s) => (
                            <div key={s.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                                <span className="font-medium text-gray-900 dark:text-gray-100">{s.name}</span>
                                <Button
                                    variant="secondary"
                                    onClick={() => void remove(s.id)}
                                    className="h-8 px-3 py-1 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-950"
                                >
                                    Удалить
                                </Button>
                            </div>
                        ))}
                        {items.length === 0 && (
                            <p className="text-center text-gray-500 py-4">Список предметов пуст</p>
                        )}
                    </div>
                </Card>
            )}
        </div>
    );
}
