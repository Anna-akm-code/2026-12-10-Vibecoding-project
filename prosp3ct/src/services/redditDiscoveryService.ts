import type { SearchStrategy } from "@/types/search";
import { agent } from "./agent";

export function findRedditConversations(strategy: SearchStrategy, onStage?: (i: number) => void) {
  return agent.discoverConversations(strategy, onStage);
}
