"use client"

import { useGameStore } from "@/lib/game-store"
import { Button } from "./ui/button"
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Hand, Gamepad2 } from "lucide-react"

export function GameControls() {
  const { moveBall, moveSelectedBlock, selectedBlockId, selectBlock, isGameWon, isGameOver } = useGameStore()

  const handleDirectionClick = (direction: "up" | "down" | "left" | "right") => {
    if (isGameWon || isGameOver) return

    if (selectedBlockId) {
      moveSelectedBlock(direction)
    } else {
      moveBall(direction)
    }
  }

  const handleDeselectBlock = () => {
    selectBlock(null)
  }

  return (
    <div className="flex flex-col items-center gap-4 p-4 bg-gradient-to-br from-muted/30 to-muted/50 rounded-lg border shadow-inner">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Gamepad2 className="w-4 h-4" />
        <span className="font-medium">Game Controls</span>
      </div>

      {/* Direction Controls */}
      <div className="grid grid-cols-3 gap-2 w-fit">
        <div></div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleDirectionClick("up")}
          disabled={isGameWon || isGameOver}
          className="w-12 h-12 p-0 hover:scale-105 transition-transform shadow-md"
        >
          <ArrowUp className="w-4 h-4" />
        </Button>
        <div></div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => handleDirectionClick("left")}
          disabled={isGameWon || isGameOver}
          className="w-12 h-12 p-0 hover:scale-105 transition-transform shadow-md"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="w-12 h-12 flex items-center justify-center bg-muted/50 rounded-md border-2 border-dashed border-muted-foreground/30">
          {selectedBlockId ? (
            <div className="w-6 h-6 bg-gradient-to-br from-blue-400 to-blue-500 border-2 border-blue-600 rounded-sm shadow-sm animate-pulse" />
          ) : (
            <div className="w-6 h-6 bg-gradient-to-br from-red-400 to-red-500 rounded-full border-2 border-red-600 shadow-sm" />
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleDirectionClick("right")}
          disabled={isGameWon || isGameOver}
          className="w-12 h-12 p-0 hover:scale-105 transition-transform shadow-md"
        >
          <ArrowRight className="w-4 h-4" />
        </Button>

        <div></div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleDirectionClick("down")}
          disabled={isGameWon || isGameOver}
          className="w-12 h-12 p-0 hover:scale-105 transition-transform shadow-md"
        >
          <ArrowDown className="w-4 h-4" />
        </Button>
        <div></div>
      </div>

      {/* Control Status and Actions */}
      <div className="flex flex-col items-center gap-2 text-xs text-center">
        {selectedBlockId ? (
          <div className="flex flex-col items-center gap-2 p-2 bg-blue-50 dark:bg-blue-950 rounded-md border border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-1 text-blue-600 dark:text-blue-400 font-medium">
              <Hand className="w-3 h-3" />
              <span>Block Selected</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDeselectBlock}
              className="text-xs h-6 hover:bg-blue-100 dark:hover:bg-blue-900"
            >
              Press ESC or click to deselect
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-1 text-red-600 dark:text-red-400 font-medium p-2 bg-red-50 dark:bg-red-950 rounded-md border border-red-200 dark:border-red-800">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            <span>Ball Mode Active</span>
          </div>
        )}
      </div>

      {/* Mobile Touch Controls Hint */}
      <div className="text-xs text-muted-foreground text-center md:hidden bg-muted/50 px-3 py-1 rounded-full">
        Tap buttons or swipe on grid to move
      </div>
    </div>
  )
}
