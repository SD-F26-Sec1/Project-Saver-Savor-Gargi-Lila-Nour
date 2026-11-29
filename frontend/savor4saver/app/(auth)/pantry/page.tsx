"use client";

import Link from "next/link";

const SAMPLE_PANTRY = [
  { id: 1, name: "Cilantro", days: 4 },
  { id: 2, name: "Mango", days: 2 },
  { id: 3, name: "Cucumber", days: 10 },
];

export default function Pantry() {
  return(
    <main>
      <div className="min-h-screen bg-cream text-ink">
          <h1 className="font-display px-7 py-3 leading-none text-5xl text-olive sm:text-6xl">
            savor&amp;saver
          </h1>
      </div>
      {/*Pantry */}
      <div className="big blue box">
      <header className="-mt-6 flex flex-col gap-4 px-7 pb-3 md:flex-row md:items-start md:gap-4">
        <div className="block w-full rounded-[10px] border-3 border-maroon bg-mist py-5 pl-6 pr-4 font-sans text-2xl text-grey underline md:w-[55%] md:shrink-0">
        Add Ingredients to Pantry

           </div>
      </header>


        <h2>
          Add Ingredients to Pantry
        </h2>
        {/*Add Item */}
        <div className="mx-7 flex min-h-[480px] flex-col gap-12 rounded-[10px] border-3 border-olive bg-brown px-4 py-8 md:px-10 md:py-12">
        </div>
        {/*Current Pantry List*/}
      </div>

     
    </main>
  )
}