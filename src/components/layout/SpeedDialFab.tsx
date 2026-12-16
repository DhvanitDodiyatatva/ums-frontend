"use client";

import { SpeedDial, SpeedDialAction, SpeedDialIcon } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import { useRouter } from "next/navigation";

interface SpeedDialFabProps {
  onOpenSearch: () => void;
}

export function SpeedDialFab({ onOpenSearch }: SpeedDialFabProps) {
  const router = useRouter();

  return (
    <SpeedDial
      ariaLabel="Quick actions"
      sx={{ position: "fixed", bottom: 24, right: 24 }}
      icon={<SpeedDialIcon />}
    >
      <SpeedDialAction
        icon={<SearchIcon />}
        tooltipTitle="Quick Search (Ctrl+K)"
        onClick={onOpenSearch}
      />
      <SpeedDialAction
        icon={<HomeOutlinedIcon />}
        tooltipTitle="Faculties"
        onClick={() => router.push("/ums/faculty")}
      />
      <SpeedDialAction
        icon={<RefreshIcon />}
        tooltipTitle="Reload Page"
        onClick={() => router.refresh()}
      />
    </SpeedDial>
  );
}
