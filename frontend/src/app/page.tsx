import React from "react";
import FlightSearchHero from "@/features/flight-search/FlightSearchHero";
import RecommendationSection from "@/features/recommendations/RecommendationSection";

export default function HomePage() {
  return (
    <>
      <FlightSearchHero />
      <RecommendationSection sections={["destinations", "flights"]} />
    </>
  );
}
