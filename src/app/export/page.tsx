"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { Download, FileSpreadsheet, FileText } from "lucide-react";

type ClassRow = {
    id: number;
    name: string;
};

export default function ExportPage() {
    const [classes, setClasses] = useState<ClassRow[]>([]);
    const [selectedClass, setSelectedClass] = useState<string>("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        async function loadClasses() {
            const res = await fetch("/api/classes");
            const data = await res.json();
            setClasses(data);
        }
        void loadClasses();
    }, []);

    async function exportData(format: 'excel' | 'pdf') {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            params.set('format', format);
            if (selectedClass) {
                params.set('classId', selectedClass);
            }

            const response = await fetch(`/api/export?${params.toString()}`);

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Ошибка при экспорте: ${errorText}`);
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `timetable.${format === 'excel' ? 'xlsx' : 'html'}`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Ошибка экспорта:', error);
            alert('Ошибка при экспорте файла');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <h1 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-gray-100">Экспорт расписания</h1>

            <Card className="mb-6">
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Настройки экспорта</h3>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Класс (опционально)
                        </label>
                        <Select
                            value={selectedClass}
                            onChange={(e) => setSelectedClass(e.target.value)}
                            className="w-64"
                        >
                            <option value="">Все классы</option>
                            {classes.map(cls => (
                                <option key={cls.id} value={cls.id}>{cls.name}</option>
                            ))}
                        </Select>
                    </div>

                    <div className="flex gap-4">
                        <Button
                            onClick={() => void exportData('excel')}
                            disabled={loading}
                            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white dark:bg-green-700 dark:hover:bg-green-600"
                        >
                            <FileSpreadsheet className="h-4 w-4" />
                            {loading ? "Экспорт..." : "Экспорт в Excel"}
                        </Button>

                        <Button
                            onClick={() => void exportData('pdf')}
                            disabled={loading}
                            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white dark:bg-red-700 dark:hover:bg-red-600"
                        >
                            <FileText className="h-4 w-4" />
                            {loading ? "Экспорт..." : "Экспорт в HTML"}
                        </Button>
                    </div>
                </div>
            </Card>

            <Card>
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Информация</h3>
                <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <p>• <strong>Excel:</strong> Расписание будет экспортировано в формате .xlsx с возможностью редактирования</p>
                    <p>• <strong>PDF:</strong> Расписание будет экспортировано в формате .pdf для печати</p>
                    <p>• Если выбран конкретный класс, будет экспортировано расписание только для этого класса</p>
                    <p>• Если класс не выбран, будет экспортировано расписание для всех классов</p>
                </div>
            </Card>
        </div>
    );
}
