"use client";

import React, { useEffect, useState } from 'react';
import SearchBar from '../../../../../src/searchbar';
import RecipeResults from '../../../../../src/searchresults';
import Link from 'next/link';
import Image from "next/image";
import iconMeaning from "../../../documents/iconList.png";
import bloom from "../../../icons/bloomCream.png";
import bud from "../../../icons/budCream.png";
import wilt from "../../../icons/wiltedCream.png";






const SAMPLE_PANTRY = [
  { id: 1, name: "Cilantro", days: 4 },
  { id: 2, name: "Mango", days: 2 },
  { id: 3, name: "Cucumber", days: 10 },
];

export default function Dashboard(){
  return (
    <div className="min-h-screen bg-cream text-ink">
      <h1 className="font-display px-14 py-7 leading-none text-5xl text-olive sm:text-6xl">
        savor&amp;saver
      </h1>
      <header className="-mt-9 flex flex-col gap-4 px-14 pb-3 md:flex-row md:items-start md:gap-4">
        <Link
          href="/search"
          className="block w-full rounded-[10px] border-3 border-maroon bg-mist py-5 pl-6 pr-4 font-sans text-2xl text-grey md:w-[55%] md:shrink-0"
        >
           Find the recipe for your next meal
        </Link>
        <p className="relative min-w-0 flex-1 text-lg font-bold">
          <span className="text-maroon text-3xl">Tip of day:</span> Save the scraps of
          vegetables to make into a delicious broth later!
        </p>
      </header>

      {/* pantry + fav recipes */}
      <div className="mx-14 flex min-h-[480px] flex-col gap-12 rounded-[10px] border-3 border-olive bg-brown px-4 py-8 md:px-10 md:py-12">
        <Link
          href="/pantry"
          className="block max-w-3xl rounded-xl border-3 border-maroon bg-cream px-14 py-7 pb-6 pt-5 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-maroon"
        >
          <h2 className="mb-4 flex flex-wrap items-baseline gap-3 text-2xl font-semibold">
            Your Current Pantry List
            <span
              tabIndex={0}
              className="group relative cursor-help text-base font-normal text-maroon underline"
            >
              What do the icons mean?

              {/*icon list meaning*/}
              <span
                className="pointer-events-none invisible absolute left-0 top-full z-20 mt-2 w-150 rounded-xl bg-white p-2 opacity-0 shadow-lg transition
                          group-hover:visible group-hover:opacity-100
                          group-focus:visible group-focus:opacity-100"
              >
                <Image
                  src={iconMeaning}
                  alt="Legend explaining the pantry icons"
                  className="h-auto w-full rounded-lg"
                />
              </span>
            </span>
          </h2>

          <ul className="flex flex-wrap gap-x-9 gap-y-6">
            {SAMPLE_PANTRY.map((item) => (
              <li key={item.id} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-maroon bg-olive text-xs"
                >
                  <Image
                    src={bloom}
                    alt="Legend explaining the pantry icons"
                    className="h-auto w-full rounded-lg"
                  />
                </span>
                <span className="rounded-[10px] border border-maroon bg-mist px-3 py-2 text-sm"> {/* change bg mist for shelf life function */}
                  {item.name}: {item.days} days
                </span>
              </li>
            ))}
          </ul>
        </Link>

        {/* Favorites (whole card is a link) */}
        <Link
          href="/favorites"
          className="flex min-h-[8rem] max-w-3xl items-center rounded-xl border-3 border-maroon bg-cream px-8 pb-6 pt-5 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ink]"
        >
          <h2 className="flex flex-wrap items-baseline items-center gap-3 text-2xl font-semibold">
            Your favorite recipes
            <span className="flex flex-wrap Items-center text-base font-normal text-ink">
              Heart a recipe to save it here
            </span>
          </h2>
        </Link>
      </div>
    </div>
  );
}