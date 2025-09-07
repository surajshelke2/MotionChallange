import { create } from "zustand"
import type { GameState, Position, Level } from "@/types/game"
import { initializeLevel, SAMPLE_LEVELS, validateLevelSolvability } from "@/lib/game-utils"

interface GameStore extends GameState {
  initializeGame: (level: Level) => void
  moveBall: (direction: "up" | "down" | "left" | "right") => void
  selectBlock: (blockId: string | null) => void
  moveSelectedBlock: (direction: "up" | "down" | "left" | "right") => void
  resetLevel: () => void
  nextLevel: () => void
  startTimer: () => void
  stopTimer: () => void
  checkWinCondition: () => void
  checkLoseCondition: () => void
  getCurrentLevel: () => Level | null
  completedLevels: number[]
  addCompletedLevel: (levelId: number) => void
  goToLevel: (level: Level) => void
  showLevelSelector: boolean
  setShowLevelSelector: (show: boolean) => void
  timerStarted: boolean
}

let timerInterval: NodeJS.Timeout | null = null

export const useGameStore = create<GameStore>((set, get) => ({
  grid: [],
  ballPosition: { x: 0, y: 0 },
  holePosition: { x: 0, y: 0 },
  blocks: [],
  selectedBlockId: null,
  level: 1,
  score: 0,
  moves: 0,
  timeRemaining: 240,
  isGameWon: false,
  isGameOver: false,
  completedLevels: [],
  showLevelSelector: false,
  timerStarted: false,

  initializeGame: (level: Level) => {
    if (!validateLevelSolvability(level)) {
      console.warn(`Level ${level.id} is not solvable, regenerating...`)
      // For now, we'll still load the level but log the warning
      // In production, you might want to regenerate or skip to next level
    }

    const { grid, blocks } = initializeLevel(level)

    const isFirstLevel = get().level === 0 || get().timeRemaining === 240

    if (timerInterval) {
      clearInterval(timerInterval)
    }

    set({
      grid,
      ballPosition: level.ballPosition,
      holePosition: level.holePosition,
      blocks,
      selectedBlockId: null,
      moves: 0,
      timeRemaining: isFirstLevel ? 240 : get().timeRemaining,
      isGameWon: false,
      isGameOver: false,
      level: level.id,
    })

    if (get().timerStarted && !isFirstLevel) {
      get().startTimer()
    }
  },

  startTimer: () => {
    if (timerInterval) clearInterval(timerInterval)

    set({ timerStarted: true })

    timerInterval = setInterval(() => {
      const state = get()
      if (state.isGameWon || state.isGameOver) {
        get().stopTimer()
        return
      }

      const newTime = state.timeRemaining - 1
      set({ timeRemaining: newTime })

      if (newTime <= 0) {
        set({
          isGameOver: true,
          timeRemaining: 0,
          // Game ends completely - no more levels can be attempted
        })
        get().stopTimer()
      }
    }, 1000)
  },

  stopTimer: () => {
    if (timerInterval) {
      clearInterval(timerInterval)
      timerInterval = null
    }
  },

  checkWinCondition: () => {
    const state = get()
    const isWon = state.ballPosition.x === state.holePosition.x && state.ballPosition.y === state.holePosition.y

    if (isWon && !state.isGameWon) {
      get().addCompletedLevel(state.level)

      set({
        isGameWon: true,
        score: state.score + 4,
      })

      // Auto-advance to next level after a brief delay
      setTimeout(() => {
        get().nextLevel()
      }, 1500)
    }
  },

  checkLoseCondition: () => {
    const state = get()
    const currentLevel = get().getCurrentLevel()

    if (currentLevel?.maxMoves && state.moves >= currentLevel.maxMoves) {
      set({
        isGameOver: true,
        score: Math.max(0, state.score - 1), // -1 point penalty for failing a level
      })

      setTimeout(() => {
        get().nextLevel()
      }, 1500)
    }
  },

  getCurrentLevel: () => {
    const state = get()
    return SAMPLE_LEVELS.find((l) => l.id === state.level) || null
  },

  moveBall: (direction) => {
    const state = get()
    if (state.isGameWon || state.isGameOver) return

    if (state.selectedBlockId) {
      get().selectBlock(null)
      return
    }

    const { ballPosition } = state
    const newPosition = getNewPosition(ballPosition, direction)

    if (isValidMove(newPosition, state.grid)) {
      const newGrid = updateGridAfterBallMove(state.grid, ballPosition, newPosition, state.holePosition)

      set({
        grid: newGrid,
        ballPosition: newPosition,
        moves: state.moves + 1,
      })

      setTimeout(() => {
        get().checkWinCondition()
        get().checkLoseCondition()
      }, 100)
    }
  },

  selectBlock: (blockId) => {
    const state = get()
    if (state.isGameWon || state.isGameOver) return

    const newGrid = updateGridSelection(state.grid, state.selectedBlockId, blockId)
    set({
      selectedBlockId: blockId,
      grid: newGrid,
    })
  },

  moveSelectedBlock: (direction) => {
    const state = get()
    if (!state.selectedBlockId || state.isGameWon || state.isGameOver) return

    const block = state.blocks.find((b) => b.id === state.selectedBlockId)
    if (!block || !block.isMovable) return

    const newPositions = block.positions.map((pos) => getNewPosition(pos, direction))

    if (canMoveBlock(newPositions, state.grid, block.id, state.ballPosition, state.holePosition)) {
      const { newGrid, newBlocks } = updateGridAfterBlockMove(
        state.grid,
        state.blocks,
        block,
        newPositions,
        state.ballPosition,
        state.holePosition,
      )

      set({
        grid: newGrid,
        blocks: newBlocks,
        moves: state.moves + 1,
      })

      setTimeout(() => {
        get().checkLoseCondition()
      }, 100)
    }
  },

  resetLevel: () => {
    const state = get()
    const currentLevel = get().getCurrentLevel()
    if (currentLevel) {
      get().initializeGame(currentLevel)
    }
  },

  nextLevel: () => {
    const state = get()

    if (state.timeRemaining <= 0) {
      set({
        isGameOver: true,
      })
      get().stopTimer()
      return
    }

    const nextLevelData = SAMPLE_LEVELS.find((l) => l.id === state.level + 1)

    if (nextLevelData) {
      get().initializeGame(nextLevelData)
    } else {
      set({
        isGameWon: true,
        isGameOver: true,
      })
      get().stopTimer()
    }
  },

  addCompletedLevel: (levelId: number) => {
    const state = get()
    if (!state.completedLevels.includes(levelId)) {
      set({ completedLevels: [...state.completedLevels, levelId] })
    }
  },

  goToLevel: (level: Level) => {
    get().initializeGame(level)
    set({ showLevelSelector: false })
  },

  setShowLevelSelector: (show: boolean) => {
    set({ showLevelSelector: show })
  },
}))

function getNewPosition(position: Position, direction: string): Position {
  switch (direction) {
    case "up":
      return { x: position.x, y: position.y - 1 }
    case "down":
      return { x: position.x, y: position.y + 1 }
    case "left":
      return { x: position.x - 1, y: position.y }
    case "right":
      return { x: position.x + 1, y: position.y }
    default:
      return position
  }
}

function isValidMove(position: Position, grid: any[][]): boolean {
  if (position.y < 0 || position.y >= grid.length) return false
  if (position.x < 0 || position.x >= grid[0].length) return false

  const cell = grid[position.y][position.x]
  return cell.type === "empty" || cell.type === "hole"
}

function canMoveBlock(
  newPositions: Position[],
  grid: any[][],
  blockId: string,
  ballPosition: Position,
  holePosition: Position,
): boolean {
  return newPositions.every((pos) => {
    if (pos.y < 0 || pos.y >= grid.length) return false
    if (pos.x < 0 || pos.x >= grid[0].length) return false

    if (pos.x === ballPosition.x && pos.y === ballPosition.y) return false

    const cell = grid[pos.y][pos.x]
    return cell.type === "empty" || cell.type === "hole" || (cell.type === "movable" && cell.blockId === blockId)
  })
}

function updateGridAfterBallMove(grid: any[][], oldBallPos: Position, newBallPos: Position, holePosition: Position) {
  const newGrid = grid.map((row) => row.map((cell) => ({ ...cell })))

  if (oldBallPos.x === holePosition.x && oldBallPos.y === holePosition.y) {
    newGrid[oldBallPos.y][oldBallPos.x] = { type: "hole" }
  } else {
    newGrid[oldBallPos.y][oldBallPos.x] = { type: "empty" }
  }

  newGrid[newBallPos.y][newBallPos.x] = { type: "ball" }

  return newGrid
}

function updateGridSelection(grid: any[][], oldSelectedId: string | null, newSelectedId: string | null) {
  return grid.map((row) =>
    row.map((cell) => ({
      ...cell,
      isSelected: cell.blockId === newSelectedId && cell.type === "movable",
    })),
  )
}

function updateGridAfterBlockMove(
  grid: any[][],
  blocks: any[],
  movedBlock: any,
  newPositions: Position[],
  ballPosition: Position,
  holePosition: Position,
) {
  const newGrid = grid.map((row) => row.map((cell) => ({ ...cell })))
  const newBlocks = [...blocks]

  movedBlock.positions.forEach((pos: Position) => {
    if (pos.x === holePosition.x && pos.y === holePosition.y) {
      newGrid[pos.y][pos.x] = { type: "hole" }
    } else if (pos.x === ballPosition.x && pos.y === ballPosition.y) {
      newGrid[pos.y][pos.x] = { type: "ball" }
    } else {
      newGrid[pos.y][pos.x] = { type: "empty" }
    }
  })

  newPositions.forEach((pos) => {
    const cellType = pos.x === ballPosition.x && pos.y === ballPosition.y ? "ball" : "movable"
    newGrid[pos.y][pos.x] = {
      type: cellType,
      color: movedBlock.color,
      blockId: movedBlock.id,
      isSelected: true,
    }
  })

  const blockIndex = newBlocks.findIndex((b) => b.id === movedBlock.id)
  newBlocks[blockIndex] = { ...movedBlock, positions: newPositions }

  return { newGrid, newBlocks }
}

function isDeadlocked(ballPosition: Position, holePosition: Position, blocks: any[], grid: any[][]): boolean {
  const visited = new Set<string>()
  const queue = [ballPosition]

  while (queue.length > 0) {
    const current = queue.shift()!
    const key = `${current.x},${current.y}`

    if (visited.has(key)) continue
    visited.add(key)

    if (current.x === holePosition.x && current.y === holePosition.y) {
      return false
    }

    const directions = [
      { x: 0, y: -1 },
      { x: 0, y: 1 },
      { x: -1, y: 0 },
      { x: 1, y: 0 },
    ]

    for (const dir of directions) {
      const next = { x: current.x + dir.x, y: current.y + dir.y }

      if (isValidMove(next, grid)) {
        queue.push(next)
      }
    }
  }

  return true
}
