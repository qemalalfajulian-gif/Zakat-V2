'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Building2, Menu, X, HandHeart, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';
import { useRouter } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLoading } from '@/context/loading-provider';

const mainMenuItems = [
  { href: '/', label: 'Beranda' },
  { href: '/about', label: 'Tentang Kami' },
];

const exploreMenuItems = [
    { href: '/program', label: 'Program' },
    { href: '/layanan', label: 'Layanan' },
    { href: '/csr', label: 'CSR Management' },
    { href: '/kolaborasi', label: 'Kolaborasi' },
    { href: '/berita', label: 'Berita' },
    { href: '/tata-kelola', label: 'Tata Kelola' },
]

export function PublicHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const isMobile = useIsMobile();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { showLoading } = useLoading();

  const handleTunaikanClick = () => {
    showLoading();
    router.push('/login?type=maal&amount=2500000');
  }

  const handleMobileLinkClick = (href: string) => {
    showLoading();
    router.push(href);
    setIsMobileMenuOpen(false);
  }

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    showLoading();
    router.push(href);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2" onClick={(e) => handleLinkClick(e, '/')}>
            <Building2 className="h-6 w-6 text-primary" />
            <span className="font-bold font-headline text-lg">SIMZAKAT</span>
          </Link>
          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            {mainMenuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                className={`transition-colors hover:text-foreground/80 ${
                  pathname === item.href ? 'text-foreground' : 'text-foreground/60'
                }`}
              >
                {item.label}
              </Link>
            ))}
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-1 text-sm font-medium text-foreground/60 p-0 h-auto hover:text-foreground/80">
                  Jelajahi
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {exploreMenuItems.map((item) => (
                    <DropdownMenuItem key={item.href} asChild>
                        <Link href={item.href} onClick={(e) => handleLinkClick(e, item.href)}>{item.label}</Link>
                    </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>
        </div>
        <div className="flex flex-1 items-center justify-end">
           <Button className="hidden md:flex" onClick={handleTunaikanClick}>
            <HandHeart className="mr-2 h-4 w-4" />
            Tunaikan Zakat
          </Button>
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" className="md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Buka Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
               <SheetTitle className="sr-only">Menu Navigasi</SheetTitle>
               <div className="flex flex-col h-full">
                <div className="flex items-center justify-between p-4 border-b">
                   <Link href="/" className="flex items-center space-x-2" onClick={() => {
                     showLoading();
                     setIsMobileMenuOpen(false);
                   }}>
                      <Building2 className="h-6 w-6 text-primary" />
                      <span className="font-bold font-headline text-lg">SIMZAKAT</span>
                    </Link>
                </div>
                <nav className="flex-1 flex flex-col gap-4 p-4 overflow-y-auto">
                  {[...mainMenuItems, ...exploreMenuItems].map((item) => (
                    <Button 
                      key={item.href}
                      variant={pathname === item.href ? "secondary" : "ghost"}
                      className="justify-start text-base"
                      onClick={() => handleMobileLinkClick(item.href)}
                    >
                      {item.label}
                    </Button>
                  ))}
                </nav>
                <div className="p-4 mt-auto border-t">
                  <Button className="w-full" onClick={handleTunaikanClick}>
                    <HandHeart className="mr-2 h-4 w-4" />
                    Tunaikan Zakat
                  </Button>
                </div>
               </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
