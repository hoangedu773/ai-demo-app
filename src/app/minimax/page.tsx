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

    const cellSize = size === 3 ? "w-16 h-16 md:w-20 md:h-20 text-2xl md:text-3xl"
        : size === 4 ? "w-14 h-14 md:w-16 md:h-16 text-xl md:text-2xl"
            : "w-12 h-12 md:w-14 md:h-14 text-lg md:text-xl";

    return (
        <div className="min-h-screen p-3 md:p-4">
            <header className="max-w-5xl mx-auto mb-4 md:mb-8">
                <Link href="/">
                    <Button variant="outline" className="mb-3 md:mb-4 text-sm active:scale-95 transition-transform">
                        ← Quay lại
                    </Button>
                </Link>
                <h1 className="text-2xl md:text-4xl font-bold text-white mb-1 md:mb-2 text-center">
                    🎮 Minimax TicTacToe
                </h1>
                <p className="text-slate-400 text-center text-sm md:text-base px-4">
                    Chơi cờ Caro với AI sử dụng thuật toán Minimax và Alpha-Beta
                </p>
            </header>

            <main className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                {/* Controls */}
                <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm">
                    <CardHeader className="pb-2 md:pb-4">
                        <CardTitle className="text-white text-lg md:text-xl">⚙️ Cài đặt</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 md:space-y-4">
                        <div>
                            <Label className="text-slate-300 text-sm">Kích thước bàn cờ</Label>
                            <Select value={String(size)} onValueChange={(v) => setSize(Number(v))}>
                                <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-1 h-10">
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
                            <Label className="text-slate-300 text-sm">Ai đi trước?</Label>
                            <Select value={humanFirst ? "human" : "ai"} onValueChange={(v) => setHumanFirst(v === "human")}>
                                <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-1 h-10">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="human">Bạn (X)</SelectItem>
                                    <SelectItem value="ai">AI (X)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <Button
                            onClick={resetGame}
                            variant="outline"
                            className="w-full text-sm active:scale-95 transition-transform"
                        >
                            🔄 Chơi lại
                        </Button>

                        <div className="p-3 bg-slate-700/50 rounded space-y-1 text-sm">
                            <p className="text-slate-300">
                                Bạn là: <span className="text-blue-400 font-bold">{humanPlayer}</span>
                            </p>
                            <p className="text-slate-300">
                                AI là: <span className="text-pink-400 font-bold">{aiPlayer}</span>
                            </p>
                            <p className="text-slate-300">Cần {winLength} ô liên tiếp để thắng</p>
                        </div>

                        {thinking && (
                            <div className="p-3 bg-yellow-500/20 border border-yellow-500 rounded text-yellow-400 text-sm animate-pulse">
                                🤔 AI đang suy nghĩ...
                            </div>
                        )}

                        {gameOver && (
                            <div className={`p-3 rounded font-bold text-center text-sm animate-bounce ${winner === humanPlayer ? "bg-green-500/20 border border-green-500 text-green-400" :
                                    winner === aiPlayer ? "bg-red-500/20 border border-red-500 text-red-400" :
                                        "bg-yellow-500/20 border border-yellow-500 text-yellow-400"
                                }`}>
                                {winner === humanPlayer ? "🎉 Bạn thắng!" : winner === aiPlayer ? "😢 AI thắng!" : "🤝 Hòa!"}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Game Board */}
                <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm">
                    <CardHeader className="pb-2 md:pb-4">
                        <CardTitle className="text-white text-lg md:text-xl">🎮 Bàn cờ {size}x{size}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex justify-center">
                        <div
                            className="grid gap-1.5 md:gap-2 bg-slate-900 p-3 md:p-4 rounded-xl"
                            style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
                        >
                            {board.map((row, i) => row.map((cell, j) => (
                                <button
                                    key={`${i}-${j}`}
                                    onClick={() => handleClick(i, j)}
                                    disabled={gameOver || !!cell || thinking}
                                    className={`${cellSize} flex items-center justify-center rounded-lg md:rounded-xl font-bold transition-all duration-200 transform ${!cell
                                            ? "bg-slate-700 hover:bg-slate-600 hover:scale-105 active:scale-95"
                                            : cell === "X"
                                                ? "bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-lg"
                                                : "bg-gradient-to-br from-pink-500 to-rose-500 text-white shadow-lg"
                                        } ${cell ? "animate-pop" : ""}`}
                                >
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
