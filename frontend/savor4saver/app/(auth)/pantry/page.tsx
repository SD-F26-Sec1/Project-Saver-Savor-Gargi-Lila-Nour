"use client";

import PantryPage from "../../../../../src/pantry.js";

export default function TestPantryRoute() {
  return <PantryPage onBack={() => console.log("Back clicked")} />;
}