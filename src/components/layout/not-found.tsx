import { Compass } from "lucide-react"
import { useNavigate } from "react-router"

import { EmptyState } from "@/components/shared/empty-state"

export function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background">
      <EmptyState
        icon={Compass}
        title="This page drifted away"
        description="The address doesn't match anything in the studio. Head back to the workspace to keep going."
        actionLabel="Open workspace"
        onAction={() => navigate("/app/meetings")}
      />
    </div>
  )
}
