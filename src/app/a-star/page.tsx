"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const API_URL = "https://ai-flask-api-f482.onrender.com";

export default function AStarPage() {
    const [size, setSize] = useState(3);
    const [puzzle, setPuzzle] = useState<number[][]>([]);
    const [solution, setSolution] = useState<{ move: string, board: number[][] }[]>([]);
    const [currentStep, setCurrentStep] = useState(0);
    const [stats, setStats] = useState({ steps: 0, nodes: 0 });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [animating, setAnimating] = useState(false);

    useEffect(() => {
        generatePuzzle();
    }, [size]);

    const generatePuzzle = async () => {
        try {
            const res = await fetch(`${API_URL}/api/puzzle/generate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ size }),
            });
            const data = await res.json();
            setPuzzle(data.puzzle);
            setSolution([]);
            setCurrentStep(0);
            setError("");
        } catch {
            setError("Không kết nối được Flask server!");
        }
    };

    const solvePuzzle = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetch(`${API_URL}/api/puzzle/solve`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ puzzle }),
            });
            const data = await res.json();

            if (data.success) {
                setSolution(data.path);
                setStats({ steps: data.steps, nodes: data.nodes });
                setCurrentStep(0);

                // Auto animate
                setAnimating(true);
                for (let i = 0; i <= data.path.length; i++) {
                    await new Promise(r => setTimeout(r, 400));
                    setCurrentStep(i);
                }
                setAnimating(false);
            } else {
                setError(data.error || "Không tìm thấy lời giải!");
            }
        } catch {
            setError("Lỗi kết nối Flask server!");
        }
        setLoading(false);
    };

    const displayBoard = solution.length > 0 && currentStep > 0
        ? solution[currentStep - 1].board
        : puzzle;

    const goalBoard = Array.from({ length: size }, (_, i) =>
        Array.from({ length: size }, (_, j) => {
            const val = i * size + j + 1;
            return val === size * size ? 0 : val;
        })
    );

    const cellSize = size === 3 ? "w-14 h-14 md:w-16 md:h-16 text-lg md:text-xl" : "w-12 h-12 md:w-14 md:h-14 text-base md:text-lg";
    const goalCellSize = size === 3 ? "w-8 h-8 md:w-10 md:h-10 text-xs md:text-sm" : "w-7 h-7 md:w-9 md:h-9 text-xs";

    return (
        <div className="min-h-screen p-3 md:p-4 flex flex-col">
            {/* Header */}
            <header className="max-w-5xl mx-auto mb-4 md:mb-8 w-full">
                <Link href="/">
                    <Button variant="outline" className="mb-3 md:mb-4 text-sm active:scale-95 transition-transform">
                        ← Quay lại
                    </Button>
                </Link>
                <h1 className="text-2xl md:text-4xl font-bold text-white mb-1 md:mb-2 text-center">
                    🧩 A* Algorithm
                </h1>
                <p className="text-slate-400 text-center text-sm md:text-base px-4">
                    Giải bài toán N-Puzzle với thuật toán A* và heuristic Manhattan Distance
                </p>
            </header>

            <main className="max-w-5xl mx-auto flex-1 w-full">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
                    {/* Control Panel */}
                    <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm">
                        <CardHeader className="pb-2 md:pb-4">
                            <CardTitle className="text-white text-lg md:text-xl">⚙️ Cài đặt</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 md:space-y-5">
                            <div>
                                <Label className="text-slate-300 text-sm md:text-base">Kích thước puzzle</Label>
                                <Select value={String(size)} onValueChange={(v) => setSize(Number(v))}>
                                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-1 md:mt-2 h-10 md:h-12">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="3">3x3 (8-puzzle)</SelectItem>
                                        <SelectItem value="4">4x4 (15-puzzle)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex gap-2 md:gap-3">
                                <Button
                                    onClick={generatePuzzle}
                                    variant="outline"
                                    className="flex-1 h-10 md:h-12 text-sm md:text-base active:scale-95 transition-transform"
                                    disabled={loading || animating}
                                >
                                    🎲 Random
                                </Button>
                                <Button
                                    onClick={solvePuzzle}
                                    disabled={loading || animating}
                                    className="flex-1 h-10 md:h-12 text-sm md:text-base bg-gradient-to-r from-blue-500 to-cyan-500 active:scale-95 transition-transform"
                                >
                                    {loading ? "Đang giải..." : "🔍 Solve"}
                                </Button>
                            </div>

                            {error && (
                                <div className="p-3 md:p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-400 text-sm animate-shake">
                                    ❌ {error}
                                </div>
                            )}

                            {solution.length > 0 && (
                                <div className="space-y-3 md:space-y-4 animate-fade-in">
                                    <div className="p-3 md:p-4 bg-green-500/20 border border-green-500 rounded-lg text-green-400 text-sm">
                                        ✓ Tìm thấy lời giải!
                                    </div>

                                    <div className="grid grid-cols-2 gap-2 md:gap-3">
                                        <div className="bg-slate-700/50 p-2 md:p-3 rounded-lg text-center">
                                            <div className="text-slate-400 text-xs md:text-sm">Số bước</div>
                                            <div className="text-white font-bold text-lg md:text-xl">{stats.steps}</div>
                                        </div>
                                        <div className="bg-slate-700/50 p-2 md:p-3 rounded-lg text-center">
                                            <div className="text-slate-400 text-xs md:text-sm">Nodes</div>
                                            <div className="text-white font-bold text-lg md:text-xl">{stats.nodes}</div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 md:gap-3">
                                        <Button
                                            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                                            disabled={currentStep === 0 || animating}
                                            variant="outline"
                                            size="sm"
                                            className="active:scale-95"
                                        >
                                            ◀
                                        </Button>
                                        <span className="flex-1 text-center text-white font-bold text-sm md:text-base">
                                            Bước {currentStep} / {solution.length}
                                        </span>
                                        <Button
                                            onClick={() => setCurrentStep(Math.min(solution.length, currentStep + 1))}
                                            disabled={currentStep === solution.length || animating}
                                            variant="outline"
                                            size="sm"
                                            className="active:scale-95"
                                        >
                                            ▶
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Puzzle Display */}
                    <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm">
                        <CardHeader className="pb-2 md:pb-4">
                            <CardTitle className="text-white text-lg md:text-xl">🧩 Puzzle</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center gap-4 md:gap-6">
                            {/* Current State */}
                            <div className="text-center w-full">
                                <p className="text-slate-400 mb-2 md:mb-3 text-sm md:text-base">Trạng thái hiện tại</p>
                                <div
                                    className="grid gap-1.5 md:gap-2 bg-slate-900 p-3 md:p-4 rounded-xl mx-auto w-fit"
                                    style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
                                >
                                    {displayBoard.flat().map((num, idx) => (
                                        <div
                                            key={idx}
                                            className={`${cellSize} flex items-center justify-center rounded-lg md:rounded-xl font-bold transition-all duration-300 transform ${num === 0
                                                    ? "bg-slate-700/50"
                                                    : "bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-lg hover:scale-105"
                                                }`}
                                        >
                                            {num === 0 ? "" : num}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Goal State */}
                            <div className="text-center">
                                <p className="text-slate-400 mb-1 md:mb-2 text-xs md:text-sm">Trạng thái đích</p>
                                <div
                                    className="grid gap-1 bg-slate-900/50 p-2 rounded-lg mx-auto w-fit"
                                    style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
                                >
                                    {goalBoard.flat().map((num, idx) => (
                                        <div
                                            key={idx}
                                            className={`${goalCellSize} flex items-center justify-center rounded font-bold ${num === 0
                                                    ? "bg-slate-700/50"
                                                    : "bg-gradient-to-br from-green-500 to-emerald-500 text-white"
                                                }`}
                                        >
                                            {num === 0 ? "" : num}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}
