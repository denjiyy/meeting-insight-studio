import { useMemo } from "react"

import { useSettings } from "@/store/settings-context"
import { getMarketingContent, type MarketingContent } from "./content"

/** Marketing copy for the active language. */
export function useMarketingContent(): MarketingContent {
  const { settings } = useSettings()
  return useMemo(() => getMarketingContent(settings.language), [settings.language])
}
