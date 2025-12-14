"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const API_URL = "https://ai-flask-api-f482.onrender.com";

type Cell = "X" | "O" | null;

export default function MinimaxPage() {
    const [size, setSize] = useState(3);
    const [board, setBoard] = useState<Cell[][]>([]);
    const [humanFirst, setHumanFirst] = useState(true);
    const [gameOver, setGameOver] = useState(false);
    const [winner, setWinner] = useState<string | null>(null);
    const [thinking, setThinking] = useState(false);

    const humanPlayer = humanFirst ? "X" : "O";
    const aiPlayer = humanFirst ? "O" : "X";
    const winLength = size === 3 ? 3 : 4;

    useEffect(() => { resetGame(); }, [size, humanFirst]);

    const resetGame = () => {
        setBoard(Array(size).fill(null).map(() => Array(size).fill(null)));
        setGameOver(false);
        setWinner(null);
        setThinking(false);

        if (!humanFirst) {
            setTimeout(() => aiMove(Array(size).fill(null).map(() => Array(size).fill(null))), 500);
        }
    };

    const checkWinner = (b: Cell[][]): string | null => {
        const n = b.length, w = winLength;

        for (let i = 0; i < n; i++) {
            for (let j = 0; j <= n - w; j++) {
                if (b[i][j] && Array.from({ length: w }, (_, k) => b[i][j + k]).every(c => c === b[i][j])) return b[i][j];
            }
        }
        for (let j = 0; j < n; j++) {
            for (let i = 0; i <= n - w; i++) {
                if (b[i][j] && Array.from({ length: w }, (_, k) => b[i + k][j]).every(c => c === b[i][j])) return b[i][j];
            }
        }
        for (let i = 0; i <= n - w; i++) {
            for (let j = 0; j <= n - w; j++) {
                if (b[i][j] && Array.from({ length: w }, (_, k) => b[i + k][j + k]).every(c => c === b[i][j])) return b[i][j];
                if (b[i + w - 1][j] && Array.from({ length: w }, (_, k) => b[i + w - 1 - k][j + k]).every(c => c === b[i + w - 1][j])) return b[i + w - 1][j];
            }
        }
        if (b.every(row => row.every(cell => cell))) return "Draw";
        return null;
    };

    const aiMove = async (currentBoard: Cell[][]) => {
        setThinking(true);
        try {
            const res = await fetch(`${API_URL}/api/tictactoe/move`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ board: currentBoard, aiPlayer }),
            });
            const data = await res.json();

            if (data.row !== undefined) {
                const newBoard = currentBoard.map(r => [...r]);
                newBoard[data.row][data.col] = aiPlayer as Cell;
                setBoard(newBoard);

                const result = checkWinner(newBoard);
                if (result) {
                    setGameOver(true);
                    setWinner(result);
                }
            }
        } catch {
            console.error("AI move error");
        }
        setThinking(false);
    };

    const handleClick = async (row: number, col: number) => {
        if (gameOver || board[row][col] || thinking) return;

        const newBoard = board.map(r => [...r]);
        newBoard[row][col] = humanPlayer as Cell;
        setBoard(newBoard);

        const result = checkWinner(newBoard);
        if (result) {
            setGameOver(true);
            setWinner(result);
            return;
        }

        await aiMove(newBoard);
    };

    return (
        <div className="min-h-screen p-4">
            <header className="max-w-5xl mx-auto mb-8">
                <Link href="/"><Button variant="outline" className="mb-4">← Quay lại</Button></Link>
                <h1 className="text-4xl font-bold text-white mb-2 text-center">🎮 Minimax TicTacToe</h1>
                <p className="text-slate-400 text-center">Chơi cờ Caro với AI sử dụng thuật toán Minimax và Alpha-Beta</p>
            </header>

            <main className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6">
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader><CardTitle className="text-white">⚙️ Cài đặt</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label className="text-slate-300">Kích thước bàn cờ</Label>
                            <Select value={String(size)} onValueChange={(v) => setSize(Number(v))}>
                                <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-1">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="3">3x3</SelectItem>
                                    <SelectItem value="4">4x4</SelectItem>
                                    <SelectItem value="5">5x5</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div>
                            <Label className="text-slate-300">Ai đi trước?</Label>
                            <Select value={humanFirst ? "human" : "ai"} onValueChange={(v) => setHumanFirst(v === "human")}>
                                <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-1">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="human">Bạn (X)</SelectItem>
                                    <SelectItem value="ai">AI (X)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <Button onClick={resetGame} variant="outline" className="w-full">🔄 Chơi lại</Button>

                        <div className="p-3 bg-slate-700/50 rounded space-y-1">
                            <p className="text-slate-300">Bạn là: <span className="text-blue-400 font-bold">{humanPlayer}</span></p>
                            <p className="text-slate-300">AI là: <span className="text-pink-400 font-bold">{aiPlayer}</span></p>
                            <p className="text-slate-300">Cần {winLength} ô liên tiếp để thắng</p>
                        </div>

                        {thinking && <div className="p-3 bg-yellow-500/20 border border-yellow-500 rounded text-yellow-400">🤔 AI đang suy nghĩ...</div>}

                        {gameOver && (
                            <div className={`p-3 rounded font-bold text-center ${winner === humanPlayer ? "bg-green-500/20 border border-green-500 text-green-400" :
                                winner === aiPlayer ? "bg-red-500/20 border border-red-500 text-red-400" :
                                    "bg-yellow-500/20 border border-yellow-500 text-yellow-400"
                                }`}>
                                {winner === humanPlayer ? "🎉 Bạn thắng!" : winner === aiPlayer ? "😢 AI thắng!" : "🤝 Hòa!"}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader><CardTitle className="text-white">🎮 Bàn cờ {size}x{size}</CardTitle></CardHeader>
                    <CardContent className="flex justify-center">
                        <div className="grid gap-2 bg-slate-900 p-4 rounded-xl" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
                            {board.map((row, i) => row.map((cell, j) => (
                                <button key={`${i}-${j}`} onClick={() => handleClick(i, j)}
                                    disabled={gameOver || !!cell || thinking}
                                    className={`w-16 h-16 flex items-center justify-center rounded-xl font-bold text-2xl transition-all ${!cell ? "bg-slate-700 hover:bg-slate-600" :
                                        cell === "X" ? "bg-gradient-to-br from-blue-500 to-cyan-500 text-white" :
                                            "bg-gradient-to-br from-pink-500 to-rose-500 text-white"
                                        }`}>
                                    {cell}
                                </button>
                            )))}
                        </div>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
