"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface InstructionPageProps {
  onStartGame: () => void
}

export function InstructionPage({ onStartGame }: InstructionPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl bg-slate-800/95 backdrop-blur-md border-slate-600">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-bold text-slate-100 mb-4">Motion Challenge</CardTitle>
          <p className="text-xl text-slate-200">Imagination • Decision Making • Time Management</p>
        </CardHeader>
        <CardContent className="space-y-6 text-slate-100">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-2xl font-semibold text-orange-400">Game Objective</h3>
              <p className="text-slate-200 leading-relaxed">
                Guide the red ball through a grid of colored blocks to reach the black hole. Move colored blocks
                horizontally and vertically to create a clear path for the ball.
              </p>

              <h3 className="text-2xl font-semibold text-orange-400">How to Play</h3>
              <ul className="space-y-2 text-slate-200">
                <li>
                  • <strong className="text-slate-100">Red Ball:</strong> Your character that needs to reach the goal
                </li>
                <li>
                  • <strong className="text-slate-100">Black Hole:</strong> The target destination
                </li>
                <li>
                  • <strong className="text-slate-100">Colored Blocks:</strong> Movable obstacles you can push around
                </li>
                <li>
                  • <strong className="text-slate-100">White Blocks with X:</strong> Fixed barriers that cannot be moved
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="text-2xl font-semibold text-orange-400">Controls</h3>
              <ul className="space-y-2 text-slate-200">
                <li>
                  • <strong className="text-slate-100">Click:</strong> Select the ball or a colored block
                </li>
                <li>
                  • <strong className="text-slate-100">Arrow Keys:</strong> Move the selected object
                </li>
                <li>
                  • <strong className="text-slate-100">Click elsewhere:</strong> Deselect current object
                </li>
              </ul>

              <h3 className="text-2xl font-semibold text-orange-400">Rules</h3>
              <ul className="space-y-2 text-slate-200">
                <li>• You have 4 minutes (240 seconds) total game time</li>
                <li>• Each level has a move limit - use them wisely!</li>
                <li>• Blocks can be moved over the black hole</li>
                <li>• The ball cannot be moved over other blocks</li>
                <li>• Plan your moves carefully for the best score</li>
              </ul>
            </div>
          </div>

          <div className="text-center pt-6">
            <Button
              onClick={onStartGame}
              size="lg"
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-4 text-xl"
            >
              Play Game
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
