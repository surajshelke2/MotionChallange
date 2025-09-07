"use client"

import type React from "react"

import type { GameCell as GameCellType, Position } from "@/types/game"
import { useGameStore } from "@/lib/game-store"
import { cn } from "@/lib/utils"

interface GameCellProps {
  cell: GameCellType
  position: Position
}

export function GameCell({ cell, position }: GameCellProps) {
  const { selectBlock, selectedBlockId, blocks, isGameWon, isGameOver } = useGameStore()

  const handleClick = () => {
    if (isGameWon || isGameOver) return

    if (cell.type === "movable" && cell.blockId) {
      selectBlock(cell.blockId === selectedBlockId ? null : cell.blockId)
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      handleClick()
    }
  }

  const getBlockInfo = () => {
    if (cell.blockId) {
      const block = blocks.find((b) => b.id === cell.blockId)
      return block
    }
    return null
  }

  const getCellContent = () => {
    const blockInfo = getBlockInfo()

    switch (cell.type) {
      case "ball":
        return (
          <div className="w-10 h-10 bg-gradient-to-br from-red-400 to-red-600 rounded-full border-3 border-red-700 shadow-lg flex items-center justify-center relative overflow-hidden">
            <div className="w-3 h-3 bg-red-200 rounded-full" />
            <div className="absolute top-1 left-2 w-2 h-2 bg-red-100 rounded-full opacity-60" />
          </div>
        )
      case "hole":
        return (
          <div className="w-10 h-10 bg-black rounded-full border-3 border-gray-800 shadow-inner relative overflow-hidden">
            <div className="absolute inset-1 bg-gradient-to-br from-gray-900 to-black rounded-full" />
            <div className="absolute inset-2 bg-gradient-to-tl from-gray-800 to-transparent rounded-full opacity-30" />
          </div>
        )
        case "movable":
        return (
          <div
            className={cn(
              "w-10 h-10 border-3 cursor-pointer transition-all duration-200 hover:scale-105 relative",
              "flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-blue-400",
              "shadow-md hover:shadow-lg",
              getBlockColor(cell.color),
              cell.isSelected && "ring-3 ring-blue-400 ring-offset-2 scale-110 shadow-xl animate-pulse",
              (isGameWon || isGameOver) && "cursor-not-allowed opacity-50",
            )}
            tabIndex={isGameWon || isGameOver ? -1 : 0}
            role="button"
            aria-label={`${cell.color} block ${cell.isSelected ? "(selected)" : ""}`}
          >
            {blockInfo && blockInfo.positions.length > 1 && (
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-white dark:bg-gray-800 rounded-full border-2 border-current text-xs flex items-center justify-center font-bold shadow-sm">
                {blockInfo.positions.length}
              </div>
            )}
            <div className={cn("w-6 h-6 rounded-sm shadow-inner", getBlockInnerColor(cell.color))} />
            <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-sm opacity-20" />
          </div>
        )
      case "barrier":
        return (
          <div className="w-10 h-10 bg-gradient-to-br from-white to-gray-100 dark:from-gray-100 dark:to-gray-200 border-3 border-gray-300 dark:border-gray-400 flex items-center justify-center relative shadow-md">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-0.5 bg-gray-500 dark:bg-gray-600 rotate-45 absolute shadow-sm" />
              <div className="w-8 h-0.5 bg-gray-500 dark:bg-gray-600 -rotate-45 absolute shadow-sm" />
            </div>
            <div className="absolute inset-1 bg-gradient-to-tl from-transparent to-white opacity-30 rounded-sm" />
          </div>
        )
      default:
        return (
          <div className="w-10 h-10 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 border border-gray-200 dark:border-gray-700 rounded-sm shadow-inner" />
        )
    }
  }

  return (
    <div className="flex items-center justify-center p-0.5" onClick={handleClick} onKeyDown={handleKeyDown}>
      {getCellContent()}
    </div>
  )
}

function getBlockColor(color?: string) {
  switch (color) {
    case "red":
      return "bg-gradient-to-br from-red-400 to-red-500 border-red-600 hover:from-red-500 hover:to-red-600"
    case "blue":
      return "bg-gradient-to-br from-blue-400 to-blue-500 border-blue-600 hover:from-blue-500 hover:to-blue-600"
    case "green":
      return "bg-gradient-to-br from-green-400 to-green-500 border-green-600 hover:from-green-500 hover:to-green-600"
    case "yellow":
      return "bg-gradient-to-br from-yellow-400 to-yellow-500 border-yellow-600 hover:from-yellow-500 hover:to-yellow-600"
    case "purple":
      return "bg-gradient-to-br from-purple-400 to-purple-500 border-purple-600 hover:from-purple-500 hover:to-purple-600"
    case "white":
      return "bg-gradient-to-br from-white to-gray-100 border-gray-300 hover:from-gray-50 hover:to-gray-150 dark:from-gray-100 dark:to-gray-200 dark:border-gray-400"
    default:
      return "bg-gradient-to-br from-gray-400 to-gray-500 border-gray-600 hover:from-gray-500 hover:to-gray-600"
  }
}

function getBlockInnerColor(color?: string) {
  switch (color) {
    case "red":
      return "bg-gradient-to-br from-red-200 to-red-300 dark:from-red-600 dark:to-red-700"
    case "blue":
      return "bg-gradient-to-br from-blue-200 to-blue-300 dark:from-blue-600 dark:to-blue-700"
    case "green":
      return "bg-gradient-to-br from-green-200 to-green-300 dark:from-green-600 dark:to-green-700"
    case "yellow":
      return "bg-gradient-to-br from-yellow-200 to-yellow-300 dark:from-yellow-600 dark:to-yellow-700"
    case "purple":
      return "bg-gradient-to-br from-purple-200 to-purple-300 dark:from-purple-600 dark:to-purple-700"
    case "white":
      return "bg-gradient-to-br from-gray-50 to-gray-150 dark:from-gray-200 dark:to-gray-300"
    default:
      return "bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-600 dark:to-gray-700"
  }
}

function getBlockDimensions(blockInfo: any) {
  if (!blockInfo || blockInfo.positions.length <= 1) {
    return "w-10 h-10"
  }

  // Determine if it's a horizontal or vertical bar
  const positions = blockInfo.positions
  const isHorizontal = positions.every((pos: any, index: number) => index === 0 || pos.row === positions[0].row)

  if (isHorizontal) {
    // Horizontal bar
    const length = positions.length
    return `w-${Math.min(length * 10, 60)} h-10`
  } else {
    // Vertical bar
    const length = positions.length
    return `w-10 h-${Math.min(length * 10, 60)}`
  }
}

function getInnerDimensions(blockInfo: any) {
  if (!blockInfo || blockInfo.positions.length <= 1) {
    return "w-6 h-6"
  }

  // Determine if it's a horizontal or vertical bar
  const positions = blockInfo.positions
  const isHorizontal = positions.every((pos: any, index: number) => index === 0 || pos.row === positions[0].row)

  if (isHorizontal) {
    // Horizontal bar inner
    const length = positions.length
    return `w-${Math.min(length * 6, 36)} h-6`
  } else {
    // Vertical bar inner
    const length = positions.length
    return `w-6 h-${Math.min(length * 6, 36)}`
  }
}
