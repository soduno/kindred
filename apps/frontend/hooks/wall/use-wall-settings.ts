import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchWallSettings } from "@/lib/api/wall/wall.api";
import { wallKeys } from "@/lib/api/wall/wall.keys";

export function useWallSettings() {
  const client = useApi();
  return useQuery({ queryKey: wallKeys.settings(), queryFn: () => fetchWallSettings(client) });
}
