"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

const API_URL = "https://ai-flask-api-f482.onrender.com";
const COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];

export default function GraphColoringPage() {
    const [vertices, setVertices] = useState(6);
    const [maxColors, setMaxColors] = useState(3);
    const [algorithm, setAlgorithm] = useState("greedy");
    const [graph, setGraph] = useState<number[][]>([]);
    const [edges, setEdges] = useState<number[][]>([]);
    const [colors, setColors] = useState<number[]>([]);
    const [coloredCount, setColoredCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => { generateGraph(); }, [vertices]);
    useEffect(() => { drawGraph(); }, [graph, colors, coloredCount]);

    const generateGraph = async () => {
        try {
            const res = await fetch(`${API_URL}/api/graph/generate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ vertices }),
            });
            const data = await res.json();
            setGraph(data.graph);
            setEdges(data.edges);
            setColors([]);
            setColoredCount(0);
            setError("");
            setSuccess(false);
        } catch {
            setError("Không kết nối được Flask server!");
        }
    };

    const colorGraph = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetch(`${API_URL}/api/graph/color`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ graph, algorithm, maxColors }),
            });
            const data = await res.json();

            if (data.success) {
                setColors(data.colors);
                setSuccess(true);
                // Animate
                for (let i = 1; i <= data.colors.length; i++) {
                    await new Promise(r => setTimeout(r, 500));
                    setColoredCount(i);
                }
            } else {
                setError(data.error);
            }
        } catch {
            setError("Lỗi kết nối Flask server!");
        }
        setLoading(false);
    };

    const drawGraph = () => {
        const canvas = canvasRef.current;
        if (!canvas || graph.length === 0) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const w = canvas.width, h = canvas.height;
        const cx = w / 2, cy = h / 2;
        const r = Math.min(cx, cy) - 50;

        ctx.clearRect(0, 0, w, h);

        const positions = graph.map((_, i) => {
            const angle = (2 * Math.PI * i) / graph.length - Math.PI / 2;
            return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
        });

        // Draw edges
        ctx.strokeStyle = "#4a5568";
        ctx.lineWidth = 2;
        edges.forEach(([i, j]) => {
            const from = positions[i], to = positions[j];
            const diff = Math.abs(i - j);
            const isAdj = diff === 1 || diff === graph.length - 1;

            ctx.beginPath();
            if (isAdj) {
                ctx.moveTo(from.x, from.y);
                ctx.lineTo(to.x, to.y);
            } else {
                const mx = (from.x + to.x) / 2, my = (from.y + to.y) / 2;
                ctx.moveTo(from.x, from.y);
                ctx.quadraticCurveTo(mx + (cx - mx) * 0.3, my + (cy - my) * 0.3, to.x, to.y);
            }
            ctx.stroke();
        });

        // Draw nodes
        positions.forEach((pos, i) => {
            const color = i < coloredCount && colors[i] ? COLORS[colors[i] - 1] : "#64748b";

            ctx.beginPath();
            ctx.arc(pos.x + 2, pos.y + 2, 28, 0, 2 * Math.PI);
            ctx.fillStyle = "rgba(0,0,0,0.3)";
            ctx.fill();

            ctx.beginPath();
            ctx.arc(pos.x, pos.y, 28, 0, 2 * Math.PI);
            ctx.fillStyle = color;
            ctx.fill();
            ctx.strokeStyle = i < coloredCount ? "#fff" : "#94a3b8";
            ctx.lineWidth = 3;
            ctx.stroke();

            ctx.fillStyle = "#fff";
            ctx.font = "bold 16px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(String(i), pos.x, pos.y);
        });
    };

    return (
        <div className="min-h-screen p-4">
            <header className="max-w-5xl mx-auto mb-8">
                <Link href="/"><Button variant="outline" className="mb-4">← Quay lại</Button></Link>
                <h1 className="text-4xl font-bold text-white mb-2 text-center">🎨 Graph Coloring</h1>
                <p className="text-slate-400 text-center">Tô màu đồ thị sao cho 2 đỉnh kề nhau không cùng màu</p>
            </header>

            <main className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6">
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader><CardTitle className="text-white">⚙️ Cài đặt</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label className="text-slate-300">Số đỉnh: {vertices}</Label>
                            <Slider value={[vertices]} onValueChange={(v) => setVertices(v[0])} min={4} max={10} className="mt-2" />
                        </div>

                        <div>
                            <Label className="text-slate-300">Thuật toán</Label>
                            <Select value={algorithm} onValueChange={setAlgorithm}>
                                <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-1">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="greedy">Greedy Coloring</SelectItem>
                                    <SelectItem value="backtrack">Backtracking</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {algorithm === "backtrack" && (
                            <div>
                                <Label className="text-slate-300">Số màu tối đa: {maxColors}</Label>
                                <Slider value={[maxColors]} onValueChange={(v) => setMaxColors(v[0])} min={2} max={8} className="mt-2" />
                            </div>
                        )}

                        <div className="flex gap-2">
                            <Button onClick={generateGraph} variant="outline" className="flex-1" disabled={loading}>🎲 Random</Button>
                            <Button onClick={colorGraph} disabled={loading} className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500">
                                {loading ? "Đang tô..." : "🎨 Tô màu"}
                            </Button>
                        </div>

                        {error && <div className="p-3 bg-red-500/20 border border-red-500 rounded text-red-400">{error}</div>}
                        {success && coloredCount === colors.length && (
                            <>
                                <div className="p-3 bg-green-500/20 border border-green-500 rounded text-green-400">✓ Tô màu thành công!</div>
                                <div className="flex flex-wrap gap-2">
                                    {colors.map((c, i) => (
                                        <div key={i} className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"
                                            style={{ backgroundColor: COLORS[c - 1] }}>{i}</div>
                                    ))}
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>

                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader><CardTitle className="text-white">📊 Đồ thị</CardTitle></CardHeader>
                    <CardContent className="flex justify-center">
                        <canvas ref={canvasRef} width={400} height={400} className="bg-slate-900 rounded-lg" />
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
