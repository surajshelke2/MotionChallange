"use client"

import { useGameStore } from "@/lib/game-store"
import { GameCell } from "./game-cell"
import { useTouchControls } from "@/hooks/use-touch-controls"

export function GameGrid() {
  const { grid, moveBall, moveSelectedBlock, selectedBlockId, isGameWon, isGameOver } = useGameStore()

  useTouchControls({
    onSwipe: (direction) => {
      if (isGameWon || isGameOver) return

      if (selectedBlockId) {
        moveSelectedBlock(direction)
      } else {
        moveBall(direction)
      }
    },
    onTap: () => {
      // Tap handling is done by individual cells
    },
  })

  if (!grid.length) return null

  const gridWidth = grid[0]?.length || 0
  const gridHeight = grid.length

  return (
    <div className="flex justify-center">
      <div
        className={`
          grid gap-1 p-6 bg-gradient-to-br from-muted via-muted/80 to-muted/60
          rounded-xl shadow-xl border-2 border-border backdrop-blur-sm
          ${gridWidth <= 3 ? "max-w-xs" : gridWidth <= 5 ? "max-w-sm" : "max-w-md"}
          touch-none select-none relative overflow-hidden
        `}
        style={{
          gridTemplateColumns: `repeat(${gridWidth}, 1fr)`,
          gridTemplateRows: `repeat(${gridHeight}, 1fr)`,
        }}
      >
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500" />
        </div>

        {grid.map((row, y) => row.map((cell, x) => <GameCell key={`${x}-${y}`} cell={cell} position={{ x, y }} />))}
      </div>
    </div>
  )
}
