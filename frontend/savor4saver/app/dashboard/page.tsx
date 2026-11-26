"use client";

import Dashboard from "../../../../src/dashboard.js";

export default function TestDashboardRoute() {
  return <Dashboard onOpenPantry={() => console.log("Open pantry clicked")} />;
}