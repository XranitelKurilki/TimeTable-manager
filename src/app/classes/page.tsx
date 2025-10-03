"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { RadioButton } from "@/components/ui/RadioButton";
import { secureFetch } from "@/lib/csrf-client";

type ClassRow = {
    id: number;
    name: string;
    shift: "first" | "second";
};

export default function ClassesPage() {
    const [items, setItems] = useState<ClassRow[]>([]);
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(true);
    const [editingShift, setEditingShift] = useState<number | null>(null);

    async function load() {
        setLoading(true);
        try {
            const res = await secureFetch("/api/classes");
            const data = await res.json();
            setItems(data);
        } catch (error) {
            console.error("Error loading classes:", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void load();
    }, []);

    async function add() {
        if (!name.trim()) return;
        try {
            const res = await secureFetch("/api/classes", {
                method: "POST",
                body: JSON.stringify({ name, shift: "first" }),
            });
            if (res.ok) {
                setName("");
                void load();
            } else {
                const error = await res.json();
                console.error("Error adding class:", error);
            }
        } catch (error) {
            console.error("Error adding class:", error);
        }
    }

    async function remove(id: number) {
        try {
            const res = await secureFetch(`/api/classes/${id}`, { method: "DELETE" });
            if (res.ok) void load();
        } catch (error) {
            console.error("Error removing class:", error);
        }
    }

    async function saveShift(id: number, shift: "first" | "second") {
        try {
            const res = await secureFetch(`/api/classes/${id}`, {
                method: "PUT",
                body: JSON.stringify({ shift }),
            });
            if (res.ok) {
                setEditingShift(null);
                void load();
            } else {
                const error = await res.json();
                console.error("Error updating shift:", error);
            }
        } catch (error) {
            console.error("Error updating shift:", error);
        }
    }

    return (
        <div>
            <h1 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-gray-100">Классы</h1>
            <Card className="mb-6">
                <div className="flex gap-2">
                    <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Например, 7А"
                        className="w-64"
                    />
                    <Button onClick={add}>Добавить</Button>
                </div>
            </Card>
            {loading ? (
                <p className="text-gray-600">Загрузка...</p>
            ) : (
                <div className="space-y-4">
                    {items.map((c) => (
                        <Card key={c.id} className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{c.name}</h3>
                                <div className="flex gap-2">
                                    <Button
                                        variant="secondary"
                                        onClick={() => setEditingShift(c.id)}
                                        className="text-sm bg-blue-500 text-white hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
                                    >
                                        Смена
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        onClick={() => remove(c.id)}
                                        className="h-8 px-3 py-1 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-950"
                                    >
                                        Удалить
                                    </Button>
                                </div>
                            </div>

                            {editingShift === c.id ? (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Смена
                                        </label>
                                        <div className="space-y-2">
                                            <label className="flex items-center">
                                                <RadioButton
                                                    name={`shift-${c.id}`}
                                                    value="first"
                                                    checked={c.shift === "first"}
                                                    onChange={() => void saveShift(c.id, "first")}
                                                    className="mr-2"
                                                />
                                                <span className="text-gray-700 dark:text-gray-300">Первая смена (до обеда)</span>
                                            </label>
                                            <label className="flex items-center">
                                                <RadioButton
                                                    name={`shift-${c.id}`}
                                                    value="second"
                                                    checked={c.shift === "second"}
                                                    onChange={() => void saveShift(c.id, "second")}
                                                    className="mr-2"
                                                />
                                                <span className="text-gray-700 dark:text-gray-300">Вторая смена (после обеда)</span>
                                            </label>
                                        </div>
                                    </div>
                                    <Button
                                        variant="secondary"
                                        onClick={() => setEditingShift(null)}
                                        className="bg-gray-500 text-white hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-500"
                                    >
                                        Отмена
                                    </Button>
                                </div>
                            ) : (
                                <div>
                                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Смена:</h4>
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${c.shift === "first"
                                        ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                                        : "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200"
                                        }`}>
                                        {c.shift === "first" ? "Первая смена" : "Вторая смена"}
                                    </span>
                                </div>
                            )}
                        </Card>
                    ))}
                    {items.length === 0 && (
                        <Card>
                            <p className="text-center text-gray-500 py-4">Список классов пуст</p>
                        </Card>
                    )}
                </div>
            )}
        </div>
    );
}