import { MotionChallenge } from "@/components/motion-challenge"
import { Toaster } from "sonner"

export default function Home() {
  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-4">
      <MotionChallenge />
      <Toaster position="top-center" richColors />
    </main>
  )
}
