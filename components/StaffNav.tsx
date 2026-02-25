"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { Button, Flex } from "@radix-ui/themes";

const NAV_ITEMS = [
  { href: "/admin", label: "Admin" },
  { href: "/host", label: "Host" },
  { href: "/results", label: "Set List" },
  { href: "/docs", label: "Staff Guide" },
];

const SIGNUP_PAGES = new Set(["/admin", "/host"]);

export function StaffNav() {
  const pathname = usePathname();

  const items = SIGNUP_PAGES.has(pathname)
    ? [...NAV_ITEMS, { href: "/", label: "Sign-up Screen" }]
    : NAV_ITEMS;

  return (
    <Flex gap="4">
      {items.filter(({ href }) => href !== pathname).map(({ href, label }) => (
        <Button key={href} asChild>
          <NextLink href={href}>{label}</NextLink>
        </Button>
      ))}
    </Flex>
  );
}
