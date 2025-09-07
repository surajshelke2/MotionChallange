"use client"

import { useGameStore } from "@/lib/game-store"
import { Clock, Target, Star } from "lucide-react"

export function GameUI() {
  const { score, moves, timeRemaining, isGameWon, isGameOver, getCurrentLevel } = useGameStore()

  const currentLevel = getCurrentLevel()

  const formatTime = (seconds: number) => {
    return `${seconds}s`
  }

  const getTimeColor = () => {
    if (timeRemaining <= 30) return "text-red-500 font-bold animate-pulse"
    if (timeRemaining <= 60) return "text-yellow-500 font-semibold"
    return "text-foreground"
  }

  const timeProgress = (timeRemaining / 240) * 100

  const getProgressBarColor = () => {
    if (timeRemaining <= 30) return "bg-red-500"
    if (timeRemaining <= 60) return "bg-yellow-500"
    return "bg-green-500"
  }

  const getPerformanceRating = () => {
    if (!isGameWon || !currentLevel) return null

    const timeEfficiency = timeRemaining / 240
    const moveEfficiency = currentLevel.maxMoves ? (currentLevel.maxMoves - moves) / currentLevel.maxMoves : 1

    const overallScore = (timeEfficiency + moveEfficiency) / 2

    if (overallScore >= 0.8) return { rating: "Perfect", stars: 3, color: "text-yellow-500" }
    if (overallScore >= 0.6) return { rating: "Great", stars: 2, color: "text-blue-500" }
    if (overallScore >= 0.4) return { rating: "Good", stars: 1, color: "text-green-500" }
    return { rating: "Complete", stars: 0, color: "text-gray-500" }
  }

  const performance = getPerformanceRating()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-lg font-semibold">
          <Star className="w-5 h-5 text-yellow-500" />
          <span>{score}</span>
        </div>

        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-muted-foreground" />
          <div className={`text-xl font-bold ${getTimeColor()}`}>{formatTime(timeRemaining)}</div>
        </div>
      </div>

      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
        <div
          className={`h-full transition-all duration-1000 ease-linear ${getProgressBarColor()}`}
          style={{ width: `${timeProgress}%` }}
        />
      </div>

      <div className="flex justify-center">
        <div className="bg-muted/50 rounded-lg px-4 py-2 border">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Moves:</span>
            <span className="text-lg font-bold text-foreground">{moves}</span>
          </div>
        </div>
      </div>

      {/* Game State Messages */}
      {isGameWon && !isGameOver && (
        <div className="text-center p-6 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 rounded-xl border border-green-200 dark:border-green-800 shadow-lg">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Star className="w-6 h-6 text-yellow-500" />
            <h3 className="text-xl font-bold text-green-800 dark:text-green-200">Level Complete!</h3>
          </div>

          {performance && (
            <div className="flex items-center justify-center gap-2 mb-3">
              <span className={`font-semibold ${performance.color}`}>{performance.rating}</span>
              <div className="flex">
                {Array.from({ length: 3 }, (_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i < performance.stars ? "text-yellow-500 fill-yellow-500" : "text-gray-300"}`}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="text-green-700 dark:text-green-300">
              <div className="font-medium">Moves Used</div>
              <div>{moves}</div>
            </div>
            <div className="text-green-700 dark:text-green-300">
              <div className="font-medium">Time Remaining</div>
              <div>{formatTime(timeRemaining)}</div>
            </div>
          </div>
        </div>
      )}

      {isGameWon && isGameOver && (
        <div className="text-center p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 rounded-xl border border-blue-200 dark:border-blue-800 shadow-lg">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Star className="w-8 h-8 text-yellow-500" />
            <h3 className="text-2xl font-bold text-blue-800 dark:text-blue-200">Congratulations!</h3>
          </div>
          <p className="text-blue-700 dark:text-blue-300 mb-2">You've completed all levels!</p>
          <div className="text-lg font-semibold text-blue-800 dark:text-blue-200">Final Score: {score} points</div>
        </div>
      )}

      {isGameOver && !isGameWon && (
        <div className="text-center p-6 bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-950 dark:to-pink-950 rounded-xl border border-red-200 dark:border-red-800 shadow-lg">
          <h3 className="text-xl font-bold text-red-800 dark:text-red-200 mb-2">Game Over</h3>
          <p className="text-red-700 dark:text-red-300 mb-3">
            {timeRemaining <= 0 ? "Time's up!" : "Too many moves used!"}
          </p>
          <p className="text-sm text-red-600 dark:text-red-400">Try again to improve your strategy</p>
        </div>
      )}
    </div>
  )
}
