"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

type Constraints = {
    maxLessonsPerDay?: number;
    maxLessonsPerWeek?: number;
    unavailableWindows?: Array<{ teacherId: number; day: number; lessonIndex: number }>;
};

export default function ConstraintsPage() {
    const [constraints, setConstraints] = useState<Constraints>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    async function load() {
        setLoading(true);
        const res = await fetch("/api/constraints");
        const data = await res.json();
        setConstraints(data);
        setLoading(false);
    }

    useEffect(() => {
        void load();
    }, []);

    async function save() {
        setSaving(true);
        const res = await fetch("/api/constraints", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ key: "timetable", value: constraints }),
        });
        if (res.ok) {
            alert("Настройки сохранены");
        }
        setSaving(false);
    }

    function updateConstraint(key: keyof Constraints, value: any) {
        setConstraints(prev => ({ ...prev, [key]: value }));
    }

    if (loading) {
        return (
            <div>
                <h1 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-gray-100">Ограничения расписания</h1>
                <p className="text-gray-600">Загрузка...</p>
            </div>
        );
    }

    return (
        <div>
            <h1 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-gray-100">Ограничения расписания</h1>

            <div className="space-y-6">
                <Card>
                    <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Основные ограничения</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Максимум уроков в день
                            </label>
                            <Input
                                type="number"
                                value={constraints.maxLessonsPerDay || 8}
                                onChange={(e) => updateConstraint("maxLessonsPerDay", Number(e.target.value))}
                                placeholder="8"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Максимум уроков в неделю
                            </label>
                            <Input
                                type="number"
                                value={constraints.maxLessonsPerWeek || 40}
                                onChange={(e) => updateConstraint("maxLessonsPerWeek", Number(e.target.value))}
                                placeholder="40"
                            />
                        </div>
                    </div>
                </Card>


                <div className="flex gap-4">
                    <Button onClick={save} disabled={saving}>
                        {saving ? "Сохранение..." : "Сохранить настройки"}
                    </Button>
                </div>
            </div>
        </div>
    );
}
