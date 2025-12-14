"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const algorithms = [
  {
    id: "a-star",
    title: "A* Algorithm",
    description: "Giải bài toán 15-Puzzle với thuật toán A* và heuristic Manhattan Distance",
    icon: "🧩",
    color: "from-blue-500 to-cyan-500",
    features: ["Kích thước tùy chọn (3x3, 4x4)", "Random hoặc nhập tay", "Animation từng bước"],
  },
  {
    id: "graph-coloring",
    title: "Graph Coloring",
    description: "Tô màu đồ thị sao cho 2 đỉnh kề nhau không cùng màu",
    icon: "🎨",
    color: "from-green-500 to-emerald-500",
    features: ["Greedy & Backtracking", "Visualization đồ thị", "Số màu tùy chọn"],
  },
  {
    id: "minimax",
    title: "Minimax TicTacToe",
    description: "Chơi cờ Caro với AI sử dụng thuật toán Minimax và Alpha-Beta",
    icon: "🎮",
    color: "from-purple-500 to-pink-500",
    features: ["Người vs AI", "Minimax & Alpha-Beta", "Kích thước bàn cờ tùy chọn"],
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="py-12 px-4 text-center">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
          AI Algorithms Demo
        </h1>
        <p className="text-xl text-slate-300 max-w-2xl mx-auto">
          Demo 3 thuật toán AI phổ biến: A* Search, Graph Coloring và Minimax
        </p>
        <p className="text-sm text-slate-500 mt-2">
          Author: <span className="text-purple-400 font-semibold">hoangedu773</span>
        </p>
      </header>

      {/* Cards Grid */}
      <main className="max-w-6xl mx-auto px-4 pb-12">
        <div className="grid md:grid-cols-3 gap-6">
          {algorithms.map((algo) => (
            <Card
              key={algo.id}
              className="bg-slate-800/50 border-slate-700 hover:border-slate-500 transition-all duration-300 hover:scale-105 backdrop-blur-sm"
            >
              <CardHeader>
                <div className="text-5xl mb-4">{algo.icon}</div>
                <CardTitle className="text-2xl text-white">{algo.title}</CardTitle>
                <CardDescription className="text-slate-400">
                  {algo.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 mb-6">
                  {algo.features.map((feature, idx) => (
                    <li key={idx} className="text-sm text-slate-300 flex items-center gap-2">
                      <span className="text-green-400">✓</span> {feature}
                    </li>
                  ))}
                </ul>
                <Link href={`/${algo.id}`}>
                  <Button
                    className={`w-full bg-gradient-to-r ${algo.color} hover:opacity-90 transition-opacity`}
                  >
                    Demo ngay
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-slate-500 border-t border-slate-800">
        <p>
          TH_TTNT - Trí Tuệ Nhân Tạo |
          <a
            href="https://github.com/hoangedu773"
            target="_blank"
            rel="noopener noreferrer"
            className="text-purple-400 hover:text-purple-300 ml-1"
          >
            GitHub: hoangedu773
          </a>
        </p>
      </footer>
    </div>
  );
}
