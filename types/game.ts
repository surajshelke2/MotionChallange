export type CellType = "empty" | "ball" | "hole" | "movable" | "barrier"

export type BlockColor = "blue" | "green" | "yellow" | "red" | "purple" | "orange" | "pink" | "white" | "darkblue"

export interface Position {
  x: number
  y: number
}

export interface GameCell {
  type: CellType
  color?: BlockColor
  blockId?: string
  isSelected?: boolean
}

export interface Block {
  id: string
  color: BlockColor
  positions: Position[]
  isMovable: boolean
}

export interface GameState {
  grid: GameCell[][]
  ballPosition: Position
  holePosition: Position
  blocks: Block[]
  selectedBlockId: string | null
  level: number
  score: number
  moves: number
  timeRemaining: number
  isGameWon: boolean
  isGameOver: boolean
  completedLevels: number[]
  showLevelSelector: boolean
}

export interface Level {
  id: number
  gridWidth: number
  gridHeight: number
  ballPosition: Position
  holePosition: Position
  blocks: Omit<Block, "id">[]
  maxMoves?: number
  timeLimit?: number
}
