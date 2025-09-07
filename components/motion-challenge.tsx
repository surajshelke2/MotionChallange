"use client"

import { useEffect, useState } from "react"
import { useGameStore } from "@/lib/game-store"
import { SAMPLE_LEVELS } from "@/lib/game-utils"
import { GameGrid } from "./game-grid"
import { GameUI } from "./game-ui"
import { GameControls } from "./game-controls"
import { LevelSelector } from "./level-selector"
import { InstructionPage } from "./instruction-page"
import { Card } from "./ui/card"
import { Button } from "./ui/button"
import { Menu, Sparkles } from "lucide-react"
import { toast } from "sonner"

export function MotionChallenge() {
  const [showInstructions, setShowInstructions] = useState(true)

  const {
    initializeGame,
    moveBall,
    moveSelectedBlock,
    selectedBlockId,
    stopTimer,
    isGameWon,
    isGameOver,
    showLevelSelector,
    setShowLevelSelector,
    completedLevels,
    level,
    goToLevel,
  } = useGameStore()

  useEffect(() => {
    // Initialize with first level
    initializeGame(SAMPLE_LEVELS[0])

    return () => {
      stopTimer()
    }
  }, [initializeGame, stopTimer])

  useEffect(() => {
    if (isGameWon) {
      toast.success("You Won!", {
        description: "Great job! Moving to next level...",
        duration: 2000,
      })

      // Auto-advance to next level after 2 seconds
      setTimeout(() => {
        const nextLevelId = level + 1
        if (nextLevelId <= SAMPLE_LEVELS.length) {
          const nextLevel = SAMPLE_LEVELS.find((l) => l.id === nextLevelId)
          if (nextLevel) {
            goToLevel(nextLevel)
          }
        }
      }, 2000)
    } else if (isGameOver) {
      toast.error("Game Over", {
        description: "Time's up or no moves left!",
        duration: 3000,
      })
    }
  }, [isGameWon, isGameOver, level, goToLevel])

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // Prevent default behavior for arrow keys to avoid page scrolling
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
        event.preventDefault()
      }

      // Don't handle keys if game is over
      if (isGameWon || isGameOver) return

      switch (event.key) {
        case "ArrowUp":
          if (selectedBlockId) {
            moveSelectedBlock("up")
          } else {
            moveBall("up")
          }
          break
        case "ArrowDown":
          if (selectedBlockId) {
            moveSelectedBlock("down")
          } else {
            moveBall("down")
          }
          break
        case "ArrowLeft":
          if (selectedBlockId) {
            moveSelectedBlock("left")
          } else {
            moveBall("left")
          }
          break
        case "ArrowRight":
          if (selectedBlockId) {
            moveSelectedBlock("right")
          } else {
            moveBall("right")
          }
          break
        case "Escape":
          // Deselect any selected block
          if (selectedBlockId) {
            useGameStore.getState().selectBlock(null)
          }
          break
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [moveBall, moveSelectedBlock, selectedBlockId, isGameWon, isGameOver])

  if (showInstructions) {
    return <InstructionPage onStartGame={() => setShowInstructions(false)} />
  }

  if (showLevelSelector) {
    return (
      <div className="flex flex-col items-center gap-6 w-full max-w-6xl">
        <LevelSelector
          onLevelSelect={(levelId) => {
            const selectedLevel = SAMPLE_LEVELS.find((l) => l.id === levelId)
            if (selectedLevel) {
              goToLevel(selectedLevel)
            }
          }}
          completedLevels={completedLevels}
          currentLevel={level}
        />
        <Button variant="outline" onClick={() => setShowLevelSelector(false)}>
          Back to Game
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-4xl">
      <div className="text-center relative">
        <div className="flex items-center justify-center gap-4 mb-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-8 h-8 text-blue-500" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Motion Challenge
            </h1>
            <Sparkles className="w-8 h-8 text-pink-500" />
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowLevelSelector(true)}
            className="flex items-center gap-2 hover:bg-blue-50 dark:hover:bg-blue-950"
          >
            <Menu className="w-4 h-4" />
            Levels
          </Button>
        </div>
        <p className="text-muted-foreground text-lg">Guide the red ball through the puzzle to reach the black hole!</p>

        <div className="absolute -top-4 -left-4 w-8 h-8 bg-blue-200 dark:bg-blue-800 rounded-full opacity-20 animate-pulse" />
        <div className="absolute -top-2 -right-6 w-6 h-6 bg-purple-200 dark:bg-purple-800 rounded-full opacity-20 animate-pulse delay-1000" />
        <div className="absolute -bottom-2 left-8 w-4 h-4 bg-pink-200 dark:bg-pink-800 rounded-full opacity-20 animate-pulse delay-2000" />
      </div>

      <Card className="p-6 w-full shadow-2xl border-2 bg-gradient-to-br from-background via-background to-muted/20 backdrop-blur-sm">
        <GameUI />
        <div className="mt-6">
          <GameGrid />
        </div>
        <div className="mt-6">
          <GameControls />
        </div>
      </Card>
    </div>
  )
}
