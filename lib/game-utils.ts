import type { GameCell, Block, Level } from "@/types/game"

export function createInitialGrid(width: number, height: number): GameCell[][] {
  return Array(height)
    .fill(null)
    .map(() =>
      Array(width)
        .fill(null)
        .map(() => ({ type: "empty" as const })),
    )
}

export function initializeLevel(level: Level) {
  const grid = createInitialGrid(level.gridWidth, level.gridHeight)

  // Place hole first
  grid[level.holePosition.y][level.holePosition.x] = { type: "hole" }

  // Create blocks with IDs and place them
  const blocks: Block[] = level.blocks.map((blockTemplate, index) => {
    const block: Block = {
      id: `block-${index}`,
      ...blockTemplate,
    }

    // Place block on grid
    block.positions.forEach((pos) => {
      grid[pos.y][pos.x] = {
        type: block.isMovable ? "movable" : "barrier",
        color: block.color,
        blockId: block.id,
        isSelected: false,
      }
    })

    return block
  })

  // Place ball last (can be on top of hole)
  grid[level.ballPosition.y][level.ballPosition.x] = { type: "ball" }

  return { grid, blocks }
}

export function validateLevelSolvability(level: Level): boolean {
  const { grid } = initializeLevel(level)

  // Use BFS to check if there's a path from ball to hole
  const visited = new Set<string>()
  const queue = [level.ballPosition]

  while (queue.length > 0) {
    const current = queue.shift()!
    const key = `${current.x},${current.y}`

    if (visited.has(key)) continue
    visited.add(key)

    // Check if we reached the hole
    if (current.x === level.holePosition.x && current.y === level.holePosition.y) {
      return true
    }

    // Check all four directions
    const directions = [
      { x: 0, y: -1 }, // up
      { x: 0, y: 1 }, // down
      { x: -1, y: 0 }, // left
      { x: 1, y: 0 }, // right
    ]

    for (const dir of directions) {
      const next = { x: current.x + dir.x, y: current.y + dir.y }

      // Check bounds
      if (next.y < 0 || next.y >= grid.length || next.x < 0 || next.x >= grid[0].length) {
        continue
      }

      const cell = grid[next.y][next.x]

      // Can move to empty cells, holes, or movable blocks (which can potentially be moved)
      if (cell.type === "empty" || cell.type === "hole" || cell.type === "movable") {
        queue.push(next)
      }
    }
  }

  return false // No path found
}

export function validateBarSizing(level: Level): boolean {
  const difficulty = getLevelDifficulty(level.id)

  for (const block of level.blocks) {
    if (!block.isMovable) continue

    const positions = block.positions
    if (positions.length <= 1) continue

    // Check if it's horizontal or vertical bar
    const isHorizontal = positions.every((pos, index) => index === 0 || pos.y === positions[0].y)
    const isVertical = positions.every((pos, index) => index === 0 || pos.x === positions[0].x)

    if (!isHorizontal && !isVertical) {
      return false // Not a valid bar shape
    }

    const barLength = positions.length

    // Validate bar length based on difficulty
    switch (difficulty) {
      case "Hard":
        if (barLength < 3 || barLength > 4) return false
        break
      case "Moderate":
        if (barLength < 4 || barLength > 5) return false
        break
      case "Expert":
        if (barLength < 5 || barLength > 6) return false
        break
      case "Much Harder":
        if (barLength < 6) return false
        break
    }
  }

  return true
}

export const SAMPLE_LEVELS: Level[] = [
  

//   // Hard Level 1 (4×5)
  {
    id: 1,
    gridWidth: 4,
    gridHeight: 5,
    ballPosition: { x: 0, y: 0 },
    holePosition: { x: 3, y: 4 },
    blocks: [
      {
        color: "blue",
        positions: [
          { x: 1, y: 1 },
          { x: 2, y: 1 },
          { x: 3, y: 1 },
        ],
        isMovable: true,
      },
      {
        color: "yellow",
        positions: [
          { x: 1, y: 2 },
          { x: 1, y: 3 },
          { x: 1, y: 4 },
        ],
        isMovable: true,
      },
      {
        color: "white",
        positions: [{ x: 2, y: 2 }],
        isMovable: false,
      },
    ],
    maxMoves: 25,
    timeLimit: 240,
  },

// // Hard Level 2 (4×6) - Fixed
{
  id: 2,
  gridWidth: 3,
  gridHeight: 5,
  ballPosition: { x: 0, y: 0 },   // red
  holePosition: { x: 2, y: 1 },   // black
  blocks: [
    {
      color: "purple",
      positions: [
        { x: 1, y: 1 },
        { x: 1, y: 2 },
      ],
      isMovable: true,
    },
    {
      color: "blue",
      positions: [
        { x: 0, y: 3 },
        { x: 1, y: 3 },
      ],
      isMovable: true,
    },
    {
      color: "yellow",
      positions: [{ x: 2, y: 3 }],
      isMovable: true,
    },
    {
      color: "darkblue",
      positions: [{ x: 1, y: 4 }],
      isMovable: true,
    },
    {
      color: "white",
      positions: [
        { x: 0, y: 2 },
        { x: 2, y: 0 },
      ],
      isMovable: false,
    },
  ],
  maxMoves: 20,
  timeLimit: 180,
},


// // Hard Level 3 (5×5) - Fixed
{
  id: 3,
  gridWidth: 5,
  gridHeight: 5,
  ballPosition: { x: 2, y: 0 },
  holePosition: { x: 4, y: 4 },
  blocks: [
    {
      color: "blue",
      positions: [
        { x: 0, y: 1 },
        { x: 1, y: 1 },
        { x: 2, y: 1 },
        { x: 3, y: 1 },
      ],
      isMovable: true,
    },
    {
      color: "red",
      positions: [
        { x: 1, y: 2 },
        { x: 1, y: 3 },
      ],
      isMovable: true,
    },
    {
      color: "yellow",
      positions: [
        { x: 3, y: 2 },
        { x: 3, y: 3 },
      ],
      isMovable: true,
    },
    {
      color: "white",
      positions: [{ x: 0, y: 0 }],
      isMovable: false,
    },
    {
      color: "white",
      positions: [{ x: 4, y: 0 }],
      isMovable: false,
    },
  ],
  maxMoves: 28,
  timeLimit: 240,
},

//   // Hard Level 4 (5×6)
  {
    id: 4,
    gridWidth: 5,
    gridHeight: 6,
    ballPosition: { x: 0, y: 0 },
    holePosition: { x: 4, y: 5 },
    blocks: [
      {
        color: "green",
        positions: [
          { x: 1, y: 1 },
          { x: 2, y: 1 },
          { x: 3, y: 1 },
        ],
        isMovable: true,
      },
      {
        color: "blue",
        positions: [
          { x: 0, y: 2 },
          { x: 0, y: 3 },
          { x: 0, y: 4 },
          { x: 0, y: 5 },
        ],
        isMovable: true,
      },
      {
        color: "purple",
        positions: [
          { x: 2, y: 3 },
          { x: 3, y: 3 },
          { x: 4, y: 3 },
        ],
        isMovable: true,
      },
      {
        color: "white",
        positions: [{ x: 4, y: 0 }],
        isMovable: false,
      },
      {
        color: "white",
        positions: [{ x: 1, y: 4 }],
        isMovable: false,
      },
    ],
    maxMoves: 32,
    timeLimit: 240,
  },

//   // Hard Level 5 (5×6) - Hidden hole
  {
    id: 5,
    gridWidth: 5,
    gridHeight: 6,
    ballPosition: { x: 0, y: 0 },
    holePosition: { x: 4, y: 5 },
    blocks: [
      {
        color: "red",
        positions: [{ x: 4, y: 5 }], // Covering hole
        isMovable: true,
      },
      {
        color: "blue",
        positions: [
          { x: 1, y: 1 },
          { x: 2, y: 1 },
          { x: 3, y: 1 },
          { x: 4, y: 1 },
        ],
        isMovable: true,
      },
      {
        color: "yellow",
        positions: [
          { x: 2, y: 2 },
          { x: 2, y: 3 },
          { x: 2, y: 4 },
        ],
        isMovable: true,
      },
      {
        color: "white",
        positions: [{ x: 0, y: 2 }],
        isMovable: false,
      },
      {
        color: "white",
        positions: [{ x: 4, y: 3 }],
        isMovable: false,
      },
    ],
    maxMoves: 35,
    timeLimit: 240,
  },

//     // Hard Level 1 (4×5)
//     // Moderate Level 6 (5×6)
{
  id: 6,
  gridWidth: 4,
  gridHeight: 6,
  ballPosition: { x: 0, y: 1 },  // red
  holePosition: { x: 3, y: 4 },  // fixed (inside grid)
  blocks: [
    {
      color: "blue",
      positions: [
        { x: 2, y: 1 },
        { x: 3, y: 0 },
        { x: 2, y: 0 },
        { x: 3, y: 1 }
      ],
      isMovable: true,
    },
    {
      color: "green",
      positions: [
        { x: 0, y: 3 },
        { x: 1, y: 3 }
      ],
      isMovable: true,
    },
    {
      color: "yellow",
      positions: [
        { x: 0, y: 4 },
        { x: 0, y: 5 }
      ],
      isMovable: true,
    },
     {
      color: "red",
      positions: [
        { x: 3, y: 2 },
        { x: 3, y: 3 },
        { x: 3, y: 4 }
      ],
      isMovable: true,
    },
    {
      color: "yellow",
      positions: [
        { x: 1, y: 5 },
        { x: 2, y: 5 },
        { x: 3, y: 5 }
      ],
      isMovable: true,
    },
    {
      color: "white",
      positions: [{ x: 0, y: 2 }],
      isMovable: false,
    },
  ],
  maxMoves: 24,
  timeLimit: 200,
},

// // Moderate Level 7 (5×7)
{
  id: 7,
  gridWidth: 5,
  gridHeight: 6, 
  ballPosition: { x: 4, y: 3 },
  holePosition: { x: 3, y: 5 },
  blocks: [
    {
      color: "purple",
      positions: [
        { x: 2, y: 2 },
        { x: 2, y: 3 },
        { x: 2, y: 4 },
      ],
      isMovable: true,
    },
    {
      color: "blue",
      positions: [
        { x: 3, y: 3 },
        { x: 3, y: 4 }
      ],
      isMovable: true,
    },
    {
      color: "blue",
      positions: [
        { x: 1, y: 0 },
        { x: 2, y: 0 }
      ],
      isMovable: true,
    },
    {
      color: "green",
      positions: [
        { x: 1, y: 5 },
        { x: 2, y: 5 },
        { x: 3, y: 5 },
      ],
      isMovable: true,
    },
    {
      color: "white",
      positions: [
        { x: 4, y: 4 },
        { x: 4, y: 5 },
      ],
      isMovable: false,
    },
    {
      color: "white",
      positions: [
        { x: 3, y: 0 },
        { x: 4, y: 0 },
      ],
      isMovable: false,
    },
    {
      color: "white",
      positions: [
        { x: 0, y: 0 },
        { x: 0, y: 1 },
        { x: 0, y: 2 },
        { x: 0, y: 3 },
        { x: 0, y: 4 },
        { x: 0, y: 5 },
      ],
      isMovable: false,
    },
  ],
  maxMoves: 42,
  timeLimit: 240,
},
 
//   // Moderate Level 8 (6×6)
  {
    id: 8,
    gridWidth: 6,
    gridHeight: 6,
    ballPosition: { x: 0, y: 0 },
    holePosition: { x: 5, y: 5 },
    blocks: [
      {
        color: "green",
        positions: [
          { x: 1, y: 1 },
          { x: 2, y: 1 },
          { x: 3, y: 1 },
          { x: 4, y: 1 },
        ],
        isMovable: true,
      },
      {
        color: "blue",
        positions: [
          { x: 1, y: 2 },
          { x: 1, y: 3 },
          { x: 1, y: 4 },
          { x: 1, y: 5 },
        ],
        isMovable: true,
      },
      {
        color: "red",
        positions: [
          { x: 2, y: 3 },
          { x: 3, y: 3 },
          { x: 4, y: 3 },
          { x: 5, y: 3 },
        ],
        isMovable: true,
      },
      {
        color: "yellow",
        positions: [
          { x: 4, y: 4 },
          { x: 4, y: 5 },
        ],
        isMovable: true,
      },
      {
        color: "white",
        positions: [{ x: 0, y: 1 }],
        isMovable: false,
      },
      {
        color: "white",
        positions: [{ x: 5, y: 1 }],
        isMovable: false,
      },
      {
        color: "white",
        positions: [{ x: 3, y: 2 }],
        isMovable: false,
      },
    ],
    maxMoves: 45,
    timeLimit: 240,
  },

//   // Moderate Level 9 (6×7)
  {
    id: 9,
    gridWidth: 6,
    gridHeight: 7,
    ballPosition: { x: 2, y: 0 },
    holePosition: { x: 5, y: 6 },
    blocks: [
      {
        color: "purple",
        positions: [
          { x: 0, y: 1 },
          { x: 1, y: 1 },
          { x: 2, y: 1 },
          { x: 3, y: 1 },
          { x: 4, y: 1 },
        ],
        isMovable: true,
      },
      {
        color: "blue",
        positions: [
          { x: 0, y: 2 },
          { x: 0, y: 3 },
          { x: 0, y: 4 },
          { x: 0, y: 5 },
        ],
        isMovable: true,
      },
      {
        color: "green",
        positions: [
          { x: 2, y: 3 },
          { x: 3, y: 3 },
          { x: 4, y: 3 },
          { x: 5, y: 3 },
        ],
        isMovable: true,
      },
      {
        color: "yellow",
        positions: [
          { x: 3, y: 4 },
          { x: 3, y: 5 },
          { x: 3, y: 6 },
        ],
        isMovable: true,
      },
      {
        color: "white",
        positions: [{ x: 5, y: 0 }],
        isMovable: false,
      },
      {
        color: "white",
        positions: [{ x: 1, y: 2 }],
        isMovable: false,
      },
      {
        color: "white",
        positions: [{ x: 5, y: 4 }],
        isMovable: false,
      },
    ],
    maxMoves: 48,
    timeLimit: 240,
  },

  // Moderate Level 10 (6×7) - Hidden hole
  {
    id: 10,
    gridWidth: 4,
    gridHeight: 6,
    ballPosition: { x: 2, y: 4 },
    holePosition: { x: 1, y: 0 },
    blocks: [
      {
        color: "red",
        positions: [
          { x: 2, y: 5 },
          { x: 3, y: 5}], // Covering hole
        isMovable: true,
      },
      {
        color: "purple",
        positions: [
          { x: 1, y: 1 },
          { x: 2, y: 1 },
          { x: 3, y: 1 },
        ],
        isMovable: true,
      },
      {
        color: "blue",
        positions: [
          { x: 1, y: 2 },
          { x: 1, y: 3 },
        ],
        isMovable: true,
      },
       {
        color: "yellow",
        positions: [
          { x: 1, y: 4 },
          { x: 1, y: 5 },
        ],
        isMovable: true,
      },
      {
        color: "green",
        positions: [
          { x: 2, y: 2 },
          { x: 3, y: 2 },
        ],
        isMovable: true,
      },
      {
        color: "green",
        positions: [
          { x: 0, y: 3 }
        ],
        isMovable: true,
      },
      {
        color: "green",
        positions: [
          { x: 3, y: 3 }
        ],
        isMovable: true,
      },
      {
        color: "red",
        positions: [
          { x: 2, y: 5 },
          { x: 3, y: 5 },
        ],
        isMovable: true,
      },
      {
        color: "white",
        positions: [{ x: 2, y: 3 }],
        isMovable: false,
      },
    ],
    maxMoves: 50,
    timeLimit: 240,
  },

  // Expert Level 11 (6×7)
  {
    id: 11,
    gridWidth: 5,
    gridHeight: 7,
    ballPosition: { x: 3, y: 6 },
    holePosition: { x: 2, y: 0 },
    blocks: [
      {
        color: "blue",
        positions: [
          { x: 2, y: 3 },
          { x: 2, y: 4 },
          { x: 2, y: 5 },
          { x: 2, y: 6 },
        ],
        isMovable: true,
      },
      {
        color: "green",
        positions: [
          { x: 3, y: 3 },
          { x: 4, y: 3 },
        ],
        isMovable: true,
      },
      {
        color: "yellow",
        positions: [
          { x: 2, y: 0 },
          { x: 2, y: 1 },
          { x: 2, y: 2 },
        ],
        isMovable: true,
      },
      {
        color: "purple",
        positions: [
          { x: 3, y: 0 },
          { x: 3, y: 1 },
          { x: 3, y: 2 },
        ],
        isMovable: true,
      },
      {
        color: "blue",
        positions: [
          { x: 0, y: 1 },
          { x: 1, y: 1 }],
        isMovable: true,
      },
      {
        color: "blue",
        positions: [
          { x: 4, y: 0 }],
        isMovable: true,
      },
       {
        color: "purple",
        positions: [
          { x: 0, y: 2 },
          { x: 1, y: 2 }],
        isMovable: true,
      },
       {
        color: "red",
        positions: [
          { x: 0, y: 3 },
          { x: 1, y: 3 }],
        isMovable: true,
      },
      {
        color: "white",
        positions: [{ x: 0, y: 4 }],
        isMovable: false,
      },
      
    ],
    maxMoves: 55,
    timeLimit: 240,
  },

  // Expert Level 12 (6×8)
  {
    id: 12,
    gridWidth: 5,
    gridHeight: 7,
    ballPosition: { x: 0, y: 6 },
    holePosition: { x: 2, y: 0 },
    blocks: [
      {
        color: "purple",
        positions: [
          { x: 0, y: 1 },
          { x: 1, y: 1 },
          { x: 2, y: 1 },
        ],
        isMovable: true,
      },
      {
        color: "blue",
        positions: [
          { x: 0, y: 2 },
          { x: 0, y: 3 },
          { x: 0, y: 4 },
          { x: 0, y: 5 },
        ],
        isMovable: true,
      },
      {
        color: "blue",
        positions: [
          { x: 2, y: 2 },
          { x: 2, y: 3 },
        ],
        isMovable: true,
      },
      {
        color: "green",
        positions: [
          { x: 1, y: 3 },
          { x: 1, y: 4 },
          { x: 1, y: 5 },
        ],
        isMovable: true,
      },
      {
        color: "yellow",
        positions: [
          { x: 2, y: 5 },
          { x: 3, y: 5 },
        ],
        isMovable: true,
      },
      {
        color: "red",
        positions: [
          { x: 3, y: 1 },
          { x: 4, y: 1 },
          { x: 3, y: 2 },
          { x: 4, y: 2 },
        ],
        isMovable: true,
      },
           {
        color: "red",
        positions: [
          { x: 3, y: 4 },
        ],
        isMovable: true,
      },
    ],
    maxMoves: 51,
    timeLimit: 240,
  },



////////////////////////////////////////////////////////////////////////////////////////////////
//Working is pending (TODO @suraj)
////////////////////////////////////////////////////////////////////////////////////////////////////////////
  // Expert Level 13 (7×7)
  {
    id: 13,
    gridWidth: 5,
    gridHeight: 7,
    ballPosition: { x: 3, y: 1 },
    holePosition: { x: 1, y: 0 },
    blocks: [
      {
        color: "blue",
        positions: [
          { x: 1, y: 3 },
          { x: 2, y: 3 },
        ],
        isMovable: true,
      },
      {
        color: "yellow",
        positions: [
          { x: 1, y: 2},
        ],
        isMovable: true,
      },
      {
        color: "green",
        positions: [
          { x: 1, y: 4 },
        ],
        isMovable: true,
      },
      {
        color: "purple",
        positions: [
          { x: 0, y: 0 },
          { x: 0, y: 1 },
          { x: 0, y: 2 },
        ],
        isMovable: true,
      },
      {
        color: "red",
        positions: [
          { x: 2, y: 2 },
          { x: 3, y: 2 },
        ],
        isMovable: true,
      },
      {
        color: "white",
        positions: [{ x: 1, y: 1 }],
        isMovable: false,
      },
      {
        color: "white",
        positions: [
          { x: 2, y: 0 },
          { x: 3, y: 0 },
        ],
        isMovable: false,
      },
      {
        color: "white",
        positions: [
          { x: 4, y: 1 },
          { x: 4, y: 2 },
        ],
        isMovable: false,
      },
      {
        color: "white",
        positions: [{ x: 3, y: 3 }],
        isMovable: false,
      },
      {
        color: "white",
        positions: [{ x: 2, y: 4 }],
        isMovable: false,
      },
        {
        color: "white",
        positions: [{ x: 1, y: 5 }],
        isMovable: false,
      },
        {
        color: "white",
        positions: [
          { x: 1, y: 6 },
          { x: 2, y: 6 },
          { x: 3, y: 6 },
          { x: 4, y: 6 },
        ],
        isMovable: false,
      },
    ],
    maxMoves: 51,
    timeLimit: 240,
  },

  // // Expert Level 14 (7×8)
  // {
  //   id: 14,
  //   gridWidth: 7,
  //   gridHeight: 8,
  //   ballPosition: { x: 2, y: 0 },
  //   holePosition: { x: 6, y: 7 },
  //   blocks: [
  //     {
  //       color: "purple",
  //       positions: [
  //         { x: 0, y: 1 },
  //         { x: 1, y: 1 },
  //         { x: 2, y: 1 },
  //         { x: 3, y: 1 },
  //         { x: 4, y: 1 },
  //         { x: 5, y: 1 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "blue",
  //       positions: [
  //         { x: 0, y: 2 },
  //         { x: 0, y: 3 },
  //         { x: 0, y: 4 },
  //         { x: 0, y: 5 },
  //         { x: 0, y: 6 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "green",
  //       positions: [
  //         { x: 2, y: 3 },
  //         { x: 3, y: 3 },
  //         { x: 4, y: 3 },
  //         { x: 5, y: 3 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "yellow",
  //       positions: [
  //         { x: 3, y: 4 },
  //         { x: 3, y: 5 },
  //         { x: 3, y: 6 },
  //         { x: 3, y: 7 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "red",
  //       positions: [
  //         { x: 4, y: 6 },
  //         { x: 5, y: 6 },
  //         { x: 6, y: 6 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 6, y: 0 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 1, y: 2 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 6, y: 3 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 1, y: 5 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 5, y: 7 }],
  //       isMovable: false,
  //     },
  //   ],
  //   maxMoves: 70,
  //   timeLimit: 240,
  // },

  // // Expert Level 15 (7×8) - Hidden hole
  // {
  //   id: 15,
  //   gridWidth: 7,
  //   gridHeight: 8,
  //   ballPosition: { x: 0, y: 0 },
  //   holePosition: { x: 3, y: 7 },
  //   blocks: [
  //     {
  //       color: "red",
  //       positions: [{ x: 3, y: 7 }], // Covering hole
  //       isMovable: true,
  //     },
  //     {
  //       color: "blue",
  //       positions: [
  //         { x: 1, y: 1 },
  //         { x: 2, y: 1 },
  //         { x: 3, y: 1 },
  //         { x: 4, y: 1 },
  //         { x: 5, y: 1 },
  //         { x: 6, y: 1 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "green",
  //       positions: [
  //         { x: 1, y: 2 },
  //         { x: 1, y: 3 },
  //         { x: 1, y: 4 },
  //         { x: 1, y: 5 },
  //         { x: 1, y: 6 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "yellow",
  //       positions: [
  //         { x: 2, y: 4 },
  //         { x: 3, y: 4 },
  //         { x: 4, y: 4 },
  //         { x: 5, y: 4 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "purple",
  //       positions: [
  //         { x: 5, y: 5 },
  //         { x: 5, y: 6 },
  //         { x: 5, y: 7 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 0, y: 1 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 3, y: 2 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 6, y: 4 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 0, y: 6 }],
  //       isMovable: false,
  //     },
  //   ],
  //   maxMoves: 75,
  //   timeLimit: 240,
  // },

  // // Much Harder Level 16 (7×8)
  // {
  //   id: 16,
  //   gridWidth: 7,
  //   gridHeight: 8,
  //   ballPosition: { x: 1, y: 0 },
  //   holePosition: { x: 6, y: 7 },
  //   blocks: [
  //     {
  //       color: "blue",
  //       positions: [
  //         { x: 0, y: 1 },
  //         { x: 1, y: 1 },
  //         { x: 2, y: 1 },
  //         { x: 3, y: 1 },
  //         { x: 4, y: 1 },
  //         { x: 5, y: 1 },
  //         { x: 6, y: 1 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "green",
  //       positions: [
  //         { x: 0, y: 2 },
  //         { x: 0, y: 3 },
  //         { x: 0, y: 4 },
  //         { x: 0, y: 5 },
  //         { x: 0, y: 6 },
  //         { x: 0, y: 7 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "yellow",
  //       positions: [
  //         { x: 2, y: 3 },
  //         { x: 3, y: 3 },
  //         { x: 4, y: 3 },
  //         { x: 5, y: 3 },
  //         { x: 6, y: 3 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "purple",
  //       positions: [
  //         { x: 3, y: 4 },
  //         { x: 3, y: 5 },
  //         { x: 3, y: 6 },
  //         { x: 3, y: 7 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "red",
  //       positions: [
  //         { x: 4, y: 5 },
  //         { x: 5, y: 5 },
  //         { x: 6, y: 5 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 0, y: 0 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 2, y: 2 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 6, y: 2 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 1, y: 4 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 5, y: 6 }],
  //       isMovable: false,
  //     },
  //   ],
  //   maxMoves: 80,
  //   timeLimit: 240,
  // },

  // // Much Harder Level 17 (8×8)
  // {
  //   id: 17,
  //   gridWidth: 8,
  //   gridHeight: 8,
  //   ballPosition: { x: 0, y: 0 },
  //   holePosition: { x: 7, y: 7 },
  //   blocks: [
  //     {
  //       color: "purple",
  //       positions: [
  //         { x: 1, y: 1 },
  //         { x: 2, y: 1 },
  //         { x: 3, y: 1 },
  //         { x: 4, y: 1 },
  //         { x: 5, y: 1 },
  //         { x: 6, y: 1 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "blue",
  //       positions: [
  //         { x: 1, y: 2 },
  //         { x: 1, y: 3 },
  //         { x: 1, y: 4 },
  //         { x: 1, y: 5 },
  //         { x: 1, y: 6 },
  //         { x: 1, y: 7 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "green",
  //       positions: [
  //         { x: 2, y: 3 },
  //         { x: 3, y: 3 },
  //         { x: 4, y: 3 },
  //         { x: 5, y: 3 },
  //         { x: 6, y: 3 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "yellow",
  //       positions: [
  //         { x: 4, y: 4 },
  //         { x: 4, y: 5 },
  //         { x: 4, y: 6 },
  //         { x: 4, y: 7 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "red",
  //       positions: [
  //         { x: 5, y: 5 },
  //         { x: 6, y: 5 },
  //         { x: 7, y: 5 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "orange",
  //       positions: [
  //         { x: 2, y: 6 },
  //         { x: 3, y: 6 },
  //         { x: 4, y: 6 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 0, y: 1 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 7, y: 1 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 3, y: 2 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 7, y: 3 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 0, y: 5 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 6, y: 7 }],
  //       isMovable: false,
  //     },
  //   ],
  //   maxMoves: 85,
  //   timeLimit: 240,
  // },

  // // Continue with remaining levels 18-30...
  // // Much Harder Level 18 (8×9)
  // {
  //   id: 18,
  //   gridWidth: 8,
  //   gridHeight: 9,
  //   ballPosition: { x: 2, y: 0 },
  //   holePosition: { x: 7, y: 8 },
  //   blocks: [
  //     {
  //       color: "blue",
  //       positions: [
  //         { x: 0, y: 1 },
  //         { x: 1, y: 1 },
  //         { x: 2, y: 1 },
  //         { x: 3, y: 1 },
  //         { x: 4, y: 1 },
  //         { x: 5, y: 1 },
  //         { x: 6, y: 1 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "green",
  //       positions: [
  //         { x: 0, y: 2 },
  //         { x: 0, y: 3 },
  //         { x: 0, y: 4 },
  //         { x: 0, y: 5 },
  //         { x: 0, y: 6 },
  //         { x: 0, y: 7 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "yellow",
  //       positions: [
  //         { x: 2, y: 3 },
  //         { x: 3, y: 3 },
  //         { x: 4, y: 3 },
  //         { x: 5, y: 3 },
  //         { x: 6, y: 3 },
  //         { x: 7, y: 3 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "purple",
  //       positions: [
  //         { x: 3, y: 4 },
  //         { x: 3, y: 5 },
  //         { x: 3, y: 6 },
  //         { x: 3, y: 7 },
  //         { x: 3, y: 8 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "red",
  //       positions: [
  //         { x: 4, y: 6 },
  //         { x: 5, y: 6 },
  //         { x: 6, y: 6 },
  //         { x: 7, y: 6 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 7, y: 0 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 1, y: 2 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 7, y: 4 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 1, y: 6 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 0, y: 8 }],
  //       isMovable: false,
  //     },
  //   ],
  //   maxMoves: 90,
  //   timeLimit: 240,
  // },

  // // Much Harder Level 19 (8×9) - Hidden hole
  // {
  //   id: 19,
  //   gridWidth: 8,
  //   gridHeight: 9,
  //   ballPosition: { x: 0, y: 0 },
  //   holePosition: { x: 4, y: 8 },
  //   blocks: [
  //     {
  //       color: "red",
  //       positions: [{ x: 4, y: 8 }], // Covering hole
  //       isMovable: true,
  //     },
  //     {
  //       color: "blue",
  //       positions: [
  //         { x: 1, y: 1 },
  //         { x: 2, y: 1 },
  //         { x: 3, y: 1 },
  //         { x: 4, y: 1 },
  //         { x: 5, y: 1 },
  //         { x: 6, y: 1 },
  //         { x: 7, y: 1 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "green",
  //       positions: [
  //         { x: 1, y: 2 },
  //         { x: 1, y: 3 },
  //         { x: 1, y: 4 },
  //         { x: 1, y: 5 },
  //         { x: 1, y: 6 },
  //         { x: 1, y: 7 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "yellow",
  //       positions: [
  //         { x: 2, y: 4 },
  //         { x: 3, y: 4 },
  //         { x: 4, y: 4 },
  //         { x: 5, y: 4 },
  //         { x: 6, y: 4 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "purple",
  //       positions: [
  //         { x: 5, y: 5 },
  //         { x: 5, y: 6 },
  //         { x: 5, y: 7 },
  //         { x: 5, y: 8 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 0, y: 1 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 3, y: 2 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 7, y: 4 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 0, y: 7 }],
  //       isMovable: false,
  //     },
  //   ],
  //   maxMoves: 95,
  //   timeLimit: 240,
  // },

  // // Much Harder Level 20 (9×9)
  // {
  //   id: 20,
  //   gridWidth: 9,
  //   gridHeight: 9,
  //   ballPosition: { x: 1, y: 0 },
  //   holePosition: { x: 8, y: 8 },
  //   blocks: [
  //     {
  //       color: "purple",
  //       positions: [
  //         { x: 0, y: 1 },
  //         { x: 1, y: 1 },
  //         { x: 2, y: 1 },
  //         { x: 3, y: 1 },
  //         { x: 4, y: 1 },
  //         { x: 5, y: 1 },
  //         { x: 6, y: 1 },
  //         { x: 7, y: 1 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "blue",
  //       positions: [
  //         { x: 0, y: 2 },
  //         { x: 0, y: 3 },
  //         { x: 0, y: 4 },
  //         { x: 0, y: 5 },
  //         { x: 0, y: 6 },
  //         { x: 0, y: 7 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "green",
  //       positions: [
  //         { x: 2, y: 3 },
  //         { x: 3, y: 3 },
  //         { x: 4, y: 3 },
  //         { x: 5, y: 3 },
  //         { x: 6, y: 3 },
  //         { x: 7, y: 3 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "yellow",
  //       positions: [
  //         { x: 4, y: 4 },
  //         { x: 4, y: 5 },
  //         { x: 4, y: 6 },
  //         { x: 4, y: 7 },
  //         { x: 4, y: 8 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "red",
  //       positions: [
  //         { x: 5, y: 6 },
  //         { x: 6, y: 6 },
  //         { x: 7, y: 6 },
  //         { x: 8, y: 6 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "orange",
  //       positions: [
  //         { x: 2, y: 7 },
  //         { x: 3, y: 7 },
  //         { x: 4, y: 7 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 8, y: 0 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 8, y: 1 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 1, y: 2 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 8, y: 3 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 2, y: 5 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 7, y: 8 }],
  //       isMovable: false,
  //     },
  //   ],
  //   maxMoves: 100,
  //   timeLimit: 240,
  // },

  // Continue with levels 21-30 following similar patterns...
  // Much Harder Level 21-30 would follow similar complexity increases
  // For brevity, I'll add a few more key levels:

  // // Much Harder Level 25 (9×10) - Triple hidden hole
  // {
  //   id: 25,
  //   gridWidth: 9,
  //   gridHeight: 10,
  //   ballPosition: { x: 0, y: 0 },
  //   holePosition: { x: 4, y: 9 },
  //   blocks: [
  //     {
  //       color: "red",
  //       positions: [{ x: 4, y: 9 }], // Covering hole
  //       isMovable: true,
  //     },
  //     {
  //       color: "orange",
  //       positions: [{ x: 3, y: 9 }], // Also blocking
  //       isMovable: true,
  //     },
  //     {
  //       color: "pink",
  //       positions: [{ x: 5, y: 9 }], // Third block
  //       isMovable: true,
  //     },
  //     {
  //       color: "blue",
  //       positions: [
  //         { x: 1, y: 1 },
  //         { x: 2, y: 1 },
  //         { x: 3, y: 1 },
  //         { x: 4, y: 1 },
  //         { x: 5, y: 1 },
  //         { x: 6, y: 1 },
  //         { x: 7, y: 1 },
  //         { x: 8, y: 1 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "green",
  //       positions: [
  //         { x: 1, y: 2 },
  //         { x: 1, y: 3 },
  //         { x: 1, y: 4 },
  //         { x: 1, y: 5 },
  //         { x: 1, y: 6 },
  //         { x: 1, y: 7 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "yellow",
  //       positions: [
  //         { x: 3, y: 4 },
  //         { x: 4, y: 4 },
  //         { x: 5, y: 4 },
  //         { x: 6, y: 4 },
  //         { x: 7, y: 4 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "purple",
  //       positions: [
  //         { x: 6, y: 5 },
  //         { x: 6, y: 6 },
  //         { x: 6, y: 7 },
  //         { x: 6, y: 8 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 0, y: 1 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 8, y: 2 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 2, y: 3 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 8, y: 5 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 0, y: 8 }],
  //       isMovable: false,
  //     },
  //   ],
  //   maxMoves: 120,
  //   timeLimit: 240,
  // },

  // // Final Much Harder Level 30 (10×10) - Ultimate challenge
  // {
  //   id: 30,
  //   gridWidth: 10,
  //   gridHeight: 10,
  //   ballPosition: { x: 0, y: 0 },
  //   holePosition: { x: 9, y: 9 },
  //   blocks: [
  //     {
  //       color: "blue",
  //       positions: [
  //         { x: 1, y: 1 },
  //         { x: 2, y: 1 },
  //         { x: 3, y: 1 },
  //         { x: 4, y: 1 },
  //         { x: 5, y: 1 },
  //         { x: 6, y: 1 },
  //         { x: 7, y: 1 },
  //         { x: 8, y: 1 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "green",
  //       positions: [
  //         { x: 1, y: 2 },
  //         { x: 1, y: 3 },
  //         { x: 1, y: 4 },
  //         { x: 1, y: 5 },
  //         { x: 1, y: 6 },
  //         { x: 1, y: 7 },
  //         { x: 1, y: 8 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "yellow",
  //       positions: [
  //         { x: 2, y: 3 },
  //         { x: 3, y: 3 },
  //         { x: 4, y: 3 },
  //         { x: 5, y: 3 },
  //         { x: 6, y: 3 },
  //         { x: 7, y: 3 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "purple",
  //       positions: [
  //         { x: 4, y: 4 },
  //         { x: 4, y: 5 },
  //         { x: 4, y: 6 },
  //         { x: 4, y: 7 },
  //         { x: 4, y: 8 },
  //         { x: 4, y: 9 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "red",
  //       positions: [
  //         { x: 5, y: 6 },
  //         { x: 6, y: 6 },
  //         { x: 7, y: 6 },
  //         { x: 8, y: 6 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "orange",
  //       positions: [
  //         { x: 6, y: 7 },
  //         { x: 6, y: 8 },
  //         { x: 6, y: 9 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "pink",
  //       positions: [
  //         { x: 7, y: 8 },
  //         { x: 8, y: 8 },
  //         { x: 9, y: 8 },
  //       ],
  //       isMovable: true,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 0, y: 1 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 9, y: 1 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 3, y: 2 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 8, y: 3 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 2, y: 5 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 9, y: 6 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 0, y: 9 }],
  //       isMovable: false,
  //     },
  //     {
  //       color: "white",
  //       positions: [{ x: 8, y: 9 }],
  //       isMovable: false,
  //     },
  //   ],
  //   maxMoves: 150,
  //   timeLimit: 240,
  // },
]

export function getLevelDifficulty(levelId: number): "Hard" | "Moderate" | "Expert" | "Much Harder" {
  if (levelId <= 5) return "Hard"
  if (levelId <= 10) return "Moderate"
  if (levelId <= 15) return "Expert"
  return "Much Harder"
}

export function getLevelDescription(levelId: number): string {
  const descriptions: Record<number, string> = {
    1: "Navigate through basic bar-shaped obstacles",
    2: "Plan your moves around strategic barriers",
    3: "Multi-path puzzle with complex arrangements",
    4: "Tight spaces require precision movement",
    5: "Hidden goal behind movable blocks",
    6: "Moderate challenge with longer bars",
    7: "Complex maze with multiple solutions",
    8: "Strategic block positioning required",
    9: "Advanced puzzle mechanics",
    10: "Hidden goal with moderate difficulty",
    11: "Expert-level strategic thinking",
    12: "Complex multi-bar arrangements",
    13: "Large grid with intricate patterns",
    14: "Advanced spatial reasoning required",
    15: "Hidden goal expert challenge",
    16: "Much harder - ultimate bar manipulation",
    17: "Massive grid with complex solutions",
    18: "Advanced strategic planning required",
    19: "Hidden goal with extreme difficulty",
    20: "Master-level puzzle solving",
    25: "Triple hidden goal challenge",
    30: "Ultimate puzzle mastery test",
  }
  return descriptions[levelId] || "Challenge yourself with this advanced puzzle"
}

export function getTotalLevels(): number {
  return SAMPLE_LEVELS.length
}

export function isLevelUnlocked(levelId: number, completedLevels: number[]): boolean {
  if (levelId === 1) return true
  return completedLevels.includes(levelId - 1)
}
