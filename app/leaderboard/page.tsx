"use client";

import PlayerList from "@/components/leaderboard/PlayerList";
import { REGIONS } from "@/lib/riot";
import { fetchLatestVersion } from "@/lib/riot-server";
import { useState, useEffect } from "react";
import PaginationControls from "../../components/leaderboard/PaginationControls";
import TopThreeDisplay from "@/components/leaderboard/TopThreeDisplay";
import getFrontendRegion from "@/actions/match-history/getFrontendRegion";
import { Button } from "@/components/ui/button";

export interface ChallengerPlayer {
  puuid: string;
  gameName: string;
  tagLine: string;
  region: string;
  summonerLevel: number;
  profileIconId: number;

  queueType: string;
  tier: string; // Challenger, Grandmaster, Master
  rank: number;
  leaguePoints: number;
  wins: number;
  losses: number;

  leaderboardPosition: number;

  revisionDate: number;
  updatedAt: string;
}

function Bone({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded bg-slate-700/40 ${className}`} />
  );
}

const REGION_COUNT = 10;
const ROW_COUNT = 11;

function LeaderboardSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-5xl"
      aria-busy="true"
      aria-label="Loading leaderboard"
    >
      {/* Region tabs */}
      <div className="flex items-center justify-between border-b border-slate-600/60 bg-[#121624] px-8 py-6">
        {Array.from({ length: REGION_COUNT }).map((_, i) => (
          <Bone key={i} className="h-6 w-10" />
        ))}
      </div>

      {/* Top 3 podium */}
      <div className="grid grid-cols-1 gap-6 bg-[#1e1e2e] p-6 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="flex h-[206px] flex-col items-center justify-center gap-3 rounded-2xl bg-black/60 p-4"
          >
            <Bone className="h-8 w-8 rounded-full" /> {/* crown / medal */}
            <Bone className="h-8 w-16" /> {/* 1st / 2nd / 3rd */}
            <Bone className="h-5 w-36" /> {/* name#tag */}
            <Bone className="h-4 w-20" /> {/* WR */}
            <Bone className="h-6 w-28" /> {/* LP */}
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-center gap-3 bg-[#121624] py-4">
        <Bone className="h-8 w-20" /> {/* Previous */}
        <Bone className="h-5 w-24" /> {/* 1 2 3 ... 20 */}
        <Bone className="h-8 w-14" /> {/* Next */}
      </div>

      {/* Player rows */}
      <div className="bg-[#1e1e2e]">
        {Array.from({ length: ROW_COUNT }).map((_, i) => (
          <div
            key={i}
            className="grid h-[73px] grid-cols-[1fr_auto_1.5fr_6rem_6rem_1fr] items-center gap-4 border-b border-slate-700/60 px-6"
          >
            <span /> {/* left spacer, matches the offset before the icon */}
            <Bone className="h-12 w-12" /> {/* summoner icon */}
            <Bone className="h-5 w-48 max-w-full" /> {/* name#tag */}
            <Bone className="h-4 w-full" /> {/* W / L */}
            <Bone className="h-4 w-full" /> {/* WR */}
            <Bone className="ml-auto h-4 w-16" /> {/* LP */}
          </div>
        ))}
      </div>
    </div>
  );
}

const LeaderboardPage = () => {
  const [players, setPlayers] = useState<ChallengerPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [latestVersion, setLatestVersion] = useState<string>("");
  const [selectedRegion, setSelectedRegion] = useState<string>("euw1");

  const [currentPage, setCurrentPage] = useState(1);
  const playersPerPage = 25;

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await fetch("/api/leaderboard");
        if (!response.ok) {
          throw new Error("Failed to fetch leaderboard");
        }
        const data = await response.json();
        setPlayers(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();

    const interval = setInterval(fetchLeaderboard, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);

  useEffect(() => {
    const fetchVersion = async () => {
      const version = await fetchLatestVersion();

      setLatestVersion(version!);
    };

    fetchVersion();
  }, []);

  const topThree = players
    .filter((player) => player.region === selectedRegion)
    .slice(0, 3);
  const remainingPlayers = players.slice(3);
  const filteredPlayers = remainingPlayers.filter(
    (player) => player.region === selectedRegion,
  );

  const paginatedPlayers = filteredPlayers.slice(
    (currentPage - 1) * playersPerPage,
    currentPage * playersPerPage,
  );
  const totalPages = Math.ceil(remainingPlayers.length / playersPerPage);

  if (loading) {
    return <LeaderboardSkeleton />;
  }

  if (error) {
    return (
      <div className="text-white max-w-5xl h-full my-5 container mx-auto flex items-center justify-center">
        <div className="text-xl text-red-400">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="text-white max-w-5xl h-full mt-16 flex flex-col z-10 mx-auto items-center justify-center">
      <div className="container max-w-6xl mx-auto bg-gradient-to-b from-[#1B1F35] to-[#121624] border-b border-slate-400 shadow-[#2A2A40] px-6 sm:px-4 pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 z-10">
        {REGIONS.map((region, index) => {
          const displayRegion = getFrontendRegion(region);
          return (
            <Button
              key={index}
              variant="default"
              onClick={() => setSelectedRegion(region)}
              className="h-full px-4 text-xl text-center bg-transparent flex flex-col relative group items-center justify-between hover:bg-transparent transition-colors duration-200 cursor-pointer"
            >
              <h1 className="text-center flex-1 h-full flex flex-col justify-center font-semibold tracking-wider  text-white hover:text-white">
                {displayRegion}
              </h1>
              {selectedRegion === region && (
                <div className="border border-slate-400 rounded-t-md w-full py-0.5 shadow-inner shadow-sky-500" />
              )}
            </Button>
          );
        })}
      </div>
      <TopThreeDisplay topThree={topThree} latestVersion={latestVersion} />

      <PaginationControls
        position="top"
        currentPage={currentPage}
        totalPages={totalPages}
        setCurrentPage={setCurrentPage}
      />

      {/* Player List */}
      <PlayerList
        paginatedPlayers={paginatedPlayers}
        latestVersion={latestVersion}
      />

      <PaginationControls
        position="bottom"
        currentPage={currentPage}
        totalPages={totalPages}
        setCurrentPage={setCurrentPage}
      />

      {/* Last Updated */}
      <div className="w-full text-center py-4 text-sm text-gray-400">
        Last updated:{" "}
        {players[0] ? new Date(players[0].updatedAt).toLocaleString() : "Never"}
      </div>
    </div>
  );
};

export default LeaderboardPage;
