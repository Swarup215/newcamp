'use client'

import Link from "next/link"
import { usePathname } from "next/navigation"
import { navItems } from "@/lib/data"
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"
import { useContext } from "react"
import { AuthContext } from "@/contexts/AuthContext"

export default function AppSidebar() {
  const pathname = usePathname()
  const { user } = useContext(AuthContext);

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarHeader className="border-b">
          <Link href="/" className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8 text-primary"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.217"/><path d="M12 12v9"/><path d="m8 17 4 4 4-4"/></svg>
            <span className="font-headline text-2xl font-bold text-primary">CampConnect</span>
          </Link>
        </SidebarHeader>
        <SidebarMenu>
          {navItems.map((item) => {
            const href = item.href === '/profile' ? (user ? `/profile/${user.id}` : '/login') : item.href;
            const isActive = item.href === '/profile' ? pathname.startsWith('/profile') : pathname === href;
            
            return (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    className={cn(
                      "w-full justify-start",
                      isActive && "bg-primary/10 text-primary hover:bg-primary/20"
                    )}
                    isActive={isActive}
                    tooltip={{children: item.title, side: "right"}}
                  >
                    <Link href={href}>
                      <item.icon className="mr-2 h-5 w-5" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  )
}
