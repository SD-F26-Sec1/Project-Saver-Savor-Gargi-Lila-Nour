"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import dashboardIcon from "../../../icons/dashboard.png";
import pantryIcon from "../../../icons/pantry.png";
import favoritesIcon from "../../../icons/favorites.png";
import searchIcon from "../../../icons/search.png";
import preferencesIcon from "../../../icons/home.png";



const navIcons = [
    {label: "Dashboard", href: "/dashboard", icon: dashboardIcon},
    {label: "Pantry", href: "/pantry", icon: pantryIcon},
    {label: "Favorites", href: "/favorites", icon: favoritesIcon},
    {label: "Search", href: "/searchbar", icon: searchIcon},
    {label: "Preferences", href: "/quiz", icon: preferencesIcon},

]

const hiddenNav = ["/", "/login", "/register" ];

export default function Navbar() {
    const pathname = usePathname();

    if (hiddenNav.includes(pathname)) return null;
    return(
        <nav className="relative z-50 bg-olive border-b-4 border-brown px-30 py-3">
            <ul className="flex flex-row items-center justify-between gap-2 text-2xl font-bold text-cream list-none m-0 p-0">
                {navIcons.map(({ label, href, icon }) => (  
                    <li key={href}>
                        <a href={href} className="flex items-center gap-2 text-cream">
                            <Image src={icon} alt="" width={60} height={60} />
                            <span>{label}</span>
                         </a>
                    </li>
                ))}
            </ul>
        </nav>
    )
}