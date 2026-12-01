"use client";

import { usePathname } from "next/navigation";
import ContactsDrawer from "./ContactsDrawer";

const PATH_WITH_DRAWER = ["/", "/gallery"];

export default function DrawerGate() {
    const pathname = usePathname();
    const show = PATH_WITH_DRAWER.some((p) => p === "/" ? pathname === "/" : pathname.startsWith(p));
    return show ? <ContactsDrawer /> : null;
}