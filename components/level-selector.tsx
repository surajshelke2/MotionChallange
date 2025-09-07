"use client"

import { useState } from "react"
import { SAMPLE_LEVELS, getLevelDifficulty, getLevelDescription, getTotalLevels } from "@/lib/game-utils"
import { Button } from "./ui/button"
import { Card } from "./ui/card"
import { Badge } from "./ui/badge"
import { Lock, Play, CheckCircle, Clock, Target } from "lucide-react"
import { cn } from "@/lib/utils"

interface LevelSelectorProps {
  onLevelSelect: (levelId: number) => void
  completedLevels: number[]
  currentLevel: number
}

export function LevelSelector({ onLevelSelect, completedLevels, currentLevel }: LevelSelectorProps) {
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null)

  const isLevelUnlocked = (levelId: number): boolean => {
    if (levelId === 1) return true
    return completedLevels.includes(levelId - 1)
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Tutorial":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "Easy":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "Medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "Hard":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200"
      case "Expert":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold mb-2">Select Level</h2>
        <p className="text-muted-foreground">
          Progress: {completedLevels.length}/{getTotalLevels()} levels completed
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {SAMPLE_LEVELS.map((level) => {
          const unlocked = isLevelUnlocked(level.id)
          const completed = completedLevels.includes(level.id)
          const isCurrent = level.id === currentLevel
          const difficulty = getLevelDifficulty(level.id)

          return (
            <Card
              key={level.id}
              className={cn(
                "p-4 cursor-pointer transition-all duration-200 hover:shadow-md",
                unlocked ? "hover:scale-105" : "opacity-50 cursor-not-allowed",
                selectedLevel === level.id && "ring-2 ring-blue-400",
                isCurrent && "border-blue-500 bg-blue-50 dark:bg-blue-950",
                completed && "border-green-500 bg-green-50 dark:bg-green-950",
              )}
              onClick={() => unlocked && setSelectedLevel(level.id)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold">#{level.id}</span>
                  {completed && <CheckCircle className="w-5 h-5 text-green-500" />}
                  {isCurrent && !completed && <Play className="w-5 h-5 text-blue-500" />}
                  {!unlocked && <Lock className="w-5 h-5 text-gray-400" />}
                </div>
                <Badge className={getDifficultyColor(difficulty)}>{difficulty}</Badge>
              </div>

              <p className="text-sm text-muted-foreground mb-3 min-h-[2.5rem]">{getLevelDescription(level.id)}</p>

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-current rounded-full" />
                  <span>
                    {level.gridWidth}×{level.gridHeight}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Target className="w-3 h-3" />
                  <span>{level.maxMoves} moves</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{Math.floor(level.timeLimit! / 60)}m</span>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      {selectedLevel && (
        <div className="text-center">
          <Button size="lg" onClick={() => onLevelSelect(selectedLevel)} className="px-8">
            Start Level {selectedLevel}
          </Button>
        </div>
      )}
    </div>
  )
}
