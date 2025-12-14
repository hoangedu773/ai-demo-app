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

    return (
        <div className="min-h-screen p-4 flex flex-col">
            <header className="max-w-5xl mx-auto mb-8 w-full">
                <Link href="/">
                    <Button variant="outline" className="mb-4">← Quay lại</Button>
                </Link>
                <h1 className="text-4xl font-bold text-white mb-2 text-center">🧩 A* Algorithm</h1>
                <p className="text-slate-400 text-center">Giải bài toán N-Puzzle với thuật toán A* và heuristic Manhattan Distance</p>
            </header>

            <main className="max-w-5xl mx-auto flex-1 flex items-center justify-center w-full">
                <div className="grid md:grid-cols-2 gap-8 w-full">
                    <Card className="bg-slate-800/50 border-slate-700">
                        <CardHeader>
                            <CardTitle className="text-white text-xl">⚙️ Cài đặt</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            <div>
                                <Label className="text-slate-300">Kích thước puzzle</Label>
                                <Select value={String(size)} onValueChange={(v) => setSize(Number(v))}>
                                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-2 h-12">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="3">3x3 (8-puzzle)</SelectItem>
                                        <SelectItem value="4">4x4 (15-puzzle)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex gap-3">
                                <Button onClick={generatePuzzle} variant="outline" className="flex-1 h-12" disabled={loading || animating}>
                                    🎲 Random
                                </Button>
                                <Button onClick={solvePuzzle} disabled={loading || animating}
                                    className="flex-1 h-12 bg-gradient-to-r from-blue-500 to-cyan-500">
                                    {loading ? "Đang giải..." : "🔍 Solve"}
                                </Button>
                            </div>

                            {error && (
                                <div className="p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-400">
                                    ❌ {error}
                                </div>
                            )}

                            {solution.length > 0 && (
                                <>
                                    <div className="p-4 bg-green-500/20 border border-green-500 rounded-lg text-green-400">
                                        ✓ Tìm thấy lời giải!
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="bg-slate-700/50 p-3 rounded-lg text-center">
                                            <div className="text-slate-400 text-sm">Số bước</div>
                                            <div className="text-white font-bold text-xl">{stats.steps}</div>
                                        </div>
                                        <div className="bg-slate-700/50 p-3 rounded-lg text-center">
                                            <div className="text-slate-400 text-sm">Nodes</div>
                                            <div className="text-white font-bold text-xl">{stats.nodes}</div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <Button onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                                            disabled={currentStep === 0 || animating} variant="outline">◀</Button>
                                        <span className="flex-1 text-center text-white font-bold">
                                            Bước {currentStep} / {solution.length}
                                        </span>
                                        <Button onClick={() => setCurrentStep(Math.min(solution.length, currentStep + 1))}
                                            disabled={currentStep === solution.length || animating} variant="outline">▶</Button>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="bg-slate-800/50 border-slate-700">
                        <CardHeader>
                            <CardTitle className="text-white text-xl">🧩 Puzzle</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center gap-6">
                            <div className="text-center">
                                <p className="text-slate-400 mb-3">Trạng thái hiện tại</p>
                                <div className="grid gap-2 bg-slate-900 p-4 rounded-xl"
                                    style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
                                    {displayBoard.flat().map((num, idx) => (
                                        <div key={idx}
                                            className={`w-16 h-16 flex items-center justify-center rounded-xl font-bold text-xl transition-all ${num === 0 ? "bg-slate-700/50" : "bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-lg"
                                                }`}>
                                            {num === 0 ? "" : num}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="text-center">
                                <p className="text-slate-400 mb-2 text-sm">Trạng thái đích</p>
                                <div className="grid gap-1 bg-slate-900/50 p-2 rounded-lg"
                                    style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
                                    {goalBoard.flat().map((num, idx) => (
                                        <div key={idx}
                                            className={`w-10 h-10 flex items-center justify-center rounded font-bold text-sm ${num === 0 ? "bg-slate-700/50" : "bg-gradient-to-br from-green-500 to-emerald-500 text-white"
                                                }`}>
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
