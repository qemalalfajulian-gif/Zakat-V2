
'use client';

import { useState, useEffect, useMemo } from 'react';
import { doc } from 'firebase/firestore';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HandHeart, ShieldCheck, Target, BookOpen, Stethoscope, Briefcase, Info, Component, Users, Handshake, Newspaper, Scale, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';
import { imageSlots } from '@/lib/image-config';
import { getDefaultContent } from '@/lib/content-config';
import { useLoading } from '@/context/loading-provider';

// Helper to get content data
const usePublicContent = (pageId: string) => {
  const firestore = useFirestore();
  const docRef = useMemoFirebase(() => firestore ? doc(firestore, 'site_settings', `content_${pageId}`) : null, [firestore, pageId]);
  const { data, isLoading } = useDoc<any>(docRef);
  const defaultContent = getDefaultContent(pageId);
  
  const content = useMemo(() => {
    if (!data) return defaultContent;
    // Deep merge to ensure all keys from default are present
    const mergedContent = { ...defaultContent };
    for (const sectionId in defaultContent) {
        if (data[sectionId]) {
            mergedContent[sectionId] = { ...defaultContent[sectionId], ...data[sectionId] };
        }
    }
    return mergedContent;
  }, [data, defaultContent]);

  return { content, isLoading };
};

// Helper function to get image URL
const usePublicImage = (imageId: string) => {
  const firestore = useFirestore();
  const docRef = useMemoFirebase(() => firestore ? doc(firestore, 'site_settings', `image_${imageId}`) : null, [firestore, imageId]);
  const { data, isLoading } = useDoc<{ imageUrl: string }>(docRef);
  const defaultUrl = imageSlots.find(slot => slot.id === imageId)?.defaultUrl || '';
  return { imageUrl: data?.imageUrl || defaultUrl, isLoading };
};

export default function PublicHomePage() {
  const [maalAmount, setMaalAmount] = useState('2500000');
  const [fitrahAmount, setFitrahAmount] = useState('45000');
  const router = useRouter();
  const { showLoading } = useLoading();

  const { imageUrl: heroImageUrl, isLoading: isHeroLoading } = usePublicImage('home-hero');
  const { content, isLoading: isContentLoading } = usePublicContent('home');

  const isLoading = isHeroLoading || isContentLoading;

  const formatCurrency = (value: string | number) => {
    const num = Number(String(value).replace(/[^0-9]/g, ''));
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(num);
  };

  const handleAmountChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: React.Dispatch<React.SetStateAction<string>>
  ) => {
    const rawValue = e.target.value.replace(/[^0-9]/g, '');
    setter(rawValue);
  };
  
  const handleTunaikanClick = (type: 'maal' | 'fitrah') => {
    const amount = type === 'maal' ? maalAmount : fitrahAmount;
    showLoading();
    router.push(`/login?type=${type}&amount=${amount}`);
  }

  const QuickPickTab = ({
    amount,
    setter,
  }: {
    amount: string;
    setter: React.Dispatch<React.SetStateAction<string>>;
  }) => {
    const options = [50000, 100000, 250000, 500000];
    const customValue = !options.includes(Number(amount));

    return (
        <Tabs defaultValue={customValue ? "custom" : amount} className="w-full">
            <TabsList className="grid w-full grid-cols-3 sm:grid-cols-5 h-auto flex-wrap">
                {options.map((opt) => (
                    <TabsTrigger
                        key={opt}
                        value={String(opt)}
                        onClick={() => setter(String(opt))}
                        className="text-xs sm:text-sm"
                    >
                        {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0, notation: 'compact' }).format(opt)}
                    </TabsTrigger>
                ))}
                <TabsTrigger value="custom">Lainnya</TabsTrigger>
            </TabsList>
            <TabsContent value="custom" className="mt-2">
                 <Input
                    id="amount"
                    type="text"
                    placeholder="Rp 0"
                    value={formatCurrency(amount)}
                    onChange={(e) => handleAmountChange(e, setter)}
                    className="w-full text-lg h-12 text-right font-semibold"
                  />
            </TabsContent>
             {options.map(opt => (
                <TabsContent key={opt} value={String(opt)} className="mt-2">
                    <Input
                      type="text"
                      readOnly
                      value={formatCurrency(amount)}
                      className="w-full text-lg h-12 text-right font-semibold bg-muted/50"
                    />
                </TabsContent>
            ))}
        </Tabs>
    );
  };


  const ctaItems = [
    {
      icon: Info,
      title: 'Tentang Kami',
      description: 'Pelajari visi, misi, dan nilai-nilai yang kami anut dalam mengelola dana ZIS secara amanah.',
      href: '/about'
    },
    {
      icon: Component,
      title: 'Program Unggulan',
      description: 'Jelajahi berbagai program penyaluran zakat kami yang berfokus pada pendidikan, kesehatan, dan ekonomi.',
      href: '/program'
    },
    {
      icon: Users,
      title: 'Solusi CSR',
      description: 'Menawarkan solusi bagi perusahaan untuk mengelola dana CSR secara transparan, akuntabel, dan berdampak.',
      href: '/csr'
    },
    {
      icon: HandHeart,
      title: 'Kemudahan Layanan',
      description: 'Dari konsultasi hingga pembayaran, kami menyediakan layanan lengkap untuk memudahkan Anda berzakat.',
      href: '/layanan'
    },
    {
      icon: Handshake,
      title: 'Kolaborasi Kebaikan',
      description: 'Membuka pintu bagi individu, komunitas, dan korporasi untuk berkolaborasi dalam memperluas manfaat.',
      href: '/kolaborasi'
    },
    {
      icon: Newspaper,
      title: 'Berita & Kisah',
      description: 'Ikuti berita terbaru tentang kegiatan, capaian, dan kisah inspiratif dari program-program kami.',
      href: '/berita'
    },
    {
      icon: Scale,
      title: 'Tata Kelola & Audit',
      description: 'Memastikan setiap rupiah dikelola dengan prinsip GCG dan syariah, serta diaudit secara independen.',
      href: '/tata-kelola'
    }
  ];

  return (
        <div className="flex flex-col min-h-screen">
          <section className="relative w-full pt-20 pb-12 md:py-32 lg:py-40">
              <div className="absolute inset-0 -z-10">
                {isLoading ? <Skeleton className='h-full w-full' /> : (
                    <Image
                        src={heroImageUrl}
                        alt="Happy child"
                        fill
                        className="object-cover"
                        data-ai-hint="smiling child"
                        priority
                    />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/20 to-transparent" />
              </div>
            <div className="container px-4 md:px-6">
              <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
                <div className="flex flex-col justify-center space-y-4 text-center lg:text-left">
                  <div className="space-y-2">
                    {isLoading ? <Skeleton className='h-12 w-full max-w-xl mx-auto lg:mx-0' /> : (
                      <h1 className="text-4xl font-bold font-headline tracking-tighter sm:text-5xl md:text-6xl">
                        {content.hero.mainTitle}
                      </h1>
                    )}
                     {isLoading ? <Skeleton className='h-6 w-full max-w-lg mt-2 mx-auto lg:mx-0' /> : (
                      <p className="max-w-[600px] text-muted-foreground md:text-xl mx-auto lg:mx-0">
                        {content.hero.mainDescription}
                      </p>
                    )}
                  </div>
                </div>
                <Card className="w-full max-w-md shadow-2xl place-self-center lg:place-self-end bg-background/80 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle>Tunaikan Zakat Anda</CardTitle>
                    <CardDescription>
                      Pilih jenis zakat dan masukkan nominalnya.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Tabs defaultValue="maal" className="w-full">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="maal">Zakat Maal</TabsTrigger>
                        <TabsTrigger value="fitrah">Zakat Fitrah</TabsTrigger>
                      </TabsList>
                      <TabsContent value="maal" className="space-y-4 pt-4">
                        <div>
                          <Label
                            htmlFor="maal-amount"
                            className="font-semibold"
                          >
                            Jumlah Zakat Maal
                          </Label>
                          <QuickPickTab
                            amount={maalAmount}
                            setter={setMaalAmount}
                          />
                        </div>
                        <Button className="w-full" size="lg" onClick={() => handleTunaikanClick('maal')}>
                          Tunaikan Zakat Maal
                        </Button>
                      </TabsContent>
                      <TabsContent value="fitrah" className="space-y-4 pt-4">
                        <div>
                          <Label
                            htmlFor="fitrah-amount"
                            className="font-semibold"
                          >
                            Jumlah Zakat Fitrah
                          </Label>
                          <QuickPickTab
                            amount={fitrahAmount}
                            setter={setFitrahAmount}
                          />
                        </div>
                        <Button className="w-full" size="lg" onClick={() => handleTunaikanClick('fitrah')}>
                          Tunaikan Zakat Fitrah
                        </Button>
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>

          <section className="w-full py-12 md:py-24 lg:py-32 bg-secondary">
            <div className="container px-4 md:px-6">
              <div className="flex flex-col items-center justify-center space-y-4 text-center">
                <div className="space-y-2">
                   {isLoading ? <Skeleton className='h-10 w-3/4 mx-auto' /> : <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-4xl">{content['why-us'].title}</h2>}
                   {isLoading ? <Skeleton className='h-6 w-full max-w-3xl mx-auto mt-2' /> : <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">{content['why-us'].description}</p>}
                </div>
              </div>
              <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 lg:max-w-none mt-12">
                <div className="grid gap-2 text-center items-start">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                    <ShieldCheck className="h-8 w-8 text-primary" />
                  </div>
                  {isLoading ? <Skeleton className='h-6 w-1/2 mx-auto' /> : <h3 className="text-lg font-bold font-headline">{content['why-us'].point1Title}</h3>}
                  {isLoading ? <>
                    <Skeleton className='h-4 w-full mx-auto mt-1' />
                    <Skeleton className='h-4 w-3/4 mx-auto' />
                  </> : <p className="text-sm text-muted-foreground">{content['why-us'].point1Description}</p>}
                </div>
                <div className="grid gap-2 text-center items-start">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                    <Target className="h-8 w-8 text-primary" />
                  </div>
                   {isLoading ? <Skeleton className='h-6 w-1/2 mx-auto' /> : <h3 className="text-lg font-bold font-headline">{content['why-us'].point2Title}</h3>}
                   {isLoading ? <>
                    <Skeleton className='h-4 w-full mx-auto mt-1' />
                    <Skeleton className='h-4 w-3/4 mx-auto' />
                  </> : <p className="text-sm text-muted-foreground">{content['why-us'].point2Description}</p>}
                </div>
                <div className="grid gap-2 text-center items-start">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                    <HandHeart className="h-8 w-8 text-primary" />
                  </div>
                   {isLoading ? <Skeleton className='h-6 w-1/2 mx-auto' /> : <h3 className="text-lg font-bold font-headline">{content['why-us'].point3Title}</h3>}
                   {isLoading ? <>
                    <Skeleton className='h-4 w-full mx-auto mt-1' />
                    <Skeleton className='h-4 w-3/4 mx-auto' />
                  </> : <p className="text-sm text-muted-foreground">{content['why-us'].point3Description}</p>}
                </div>
              </div>
            </div>
          </section>

          <section id="cta" className="w-full py-12 md:py-24 lg:py-32">
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                    <div className="space-y-2">
                        {isLoading ? <Skeleton className='h-10 w-3/4 mx-auto' /> : <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-4xl">{content.explore.title}</h2>}
                        {isLoading ? <Skeleton className='h-6 w-full max-w-3xl mx-auto mt-2' /> : <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">{content.explore.description}</p>}
                    </div>
                </div>
                <div className="mx-auto grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {ctaItems.map((item, i) => (
                        <Card key={item.title} className="flex flex-col overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1 animate-in fade-in-0 zoom-in-95 duration-500" style={{ animationDelay: `${i * 100}ms`}}>
                            <CardHeader className="flex flex-row items-start gap-4">
                                <item.icon className="h-8 w-8 text-primary flex-shrink-0" />
                                <div className="space-y-1">
                                    <CardTitle className="font-headline text-lg">{item.title}</CardTitle>
                                    <CardDescription>{item.description}</CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="mt-auto">
                                <Button variant="link" asChild className="p-0 h-auto" onClick={showLoading}>
                                    <Link href={item.href}>
                                        Selengkapnya <ArrowRight className="ml-1 h-4 w-4" />
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
          </section>

          <section className="w-full py-12 md:py-24 lg:py-32">
            <div className="container px-4 md:px-6">
              <div className="flex flex-col items-center justify-center space-y-4 text-center">
                <div className="space-y-2">
                  {isLoading ? <Skeleton className='h-10 w-3/4 mx-auto' /> : <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-4xl">{content.programs.title}</h2>}
                  {isLoading ? <Skeleton className='h-6 w-full max-w-3xl mx-auto mt-2' /> : <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">{content.programs.description}</p>}
                </div>
              </div>
              <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 lg:max-w-none mt-12">
                <div className="grid gap-2 p-6 rounded-lg border hover:bg-card hover:shadow-lg transition-all animate-in fade-in-0 zoom-in-95 duration-500">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/20">
                      <BookOpen className="h-6 w-6 text-accent" />
                    </div>
                    {isLoading ? <Skeleton className='h-6 w-1/2' /> : <h3 className="text-lg font-bold font-headline">{content.programs.program1Title}</h3>}
                  </div>
                  {isLoading ? <>
                    <Skeleton className='h-4 w-full mt-1' />
                    <Skeleton className='h-4 w-3/4' />
                  </> : <p className="text-sm text-muted-foreground">{content.programs.program1Description}</p>}
                </div>
                <div className="grid gap-2 p-6 rounded-lg border hover:bg-card hover:shadow-lg transition-all animate-in fade-in-0 zoom-in-95 duration-500" style={{ animationDelay: '100ms' }}>
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/20">
                      <Stethoscope className="h-6 w-6 text-accent" />
                    </div>
                    {isLoading ? <Skeleton className='h-6 w-1/2' /> : <h3 className="text-lg font-bold font-headline">{content.programs.program2Title}</h3>}
                  </div>
                  {isLoading ? <>
                    <Skeleton className='h-4 w-full mt-1' />
                    <Skeleton className='h-4 w-3/4' />
                  </> : <p className="text-sm text-muted-foreground">{content.programs.program2Description}</p>}
                </div>
                <div className="grid gap-2 p-6 rounded-lg border hover:bg-card hover:shadow-lg transition-all animate-in fade-in-0 zoom-in-95 duration-500" style={{ animationDelay: '200ms' }}>
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/20">
                      <Briefcase className="h-6 w-6 text-accent" />
                    </div>
                    {isLoading ? <Skeleton className='h-6 w-1/2' /> : <h3 className="text-lg font-bold font-headline">{content.programs.program3Title}</h3>}
                  </div>
                  {isLoading ? <>
                    <Skeleton className='h-4 w-full mt-1' />
                    <Skeleton className='h-4 w-3/4' />
                  </> : <p className="text-sm text-muted-foreground">{content.programs.program3Description}</p>}
                </div>
              </div>
            </div>
          </section>
          

        <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} SIMZAKAT Digital. All rights reserved.
          </p>
          <nav className="sm:ml-auto flex gap-4 sm:gap-6">
            <Link
              href="#"
              className="text-xs hover:underline underline-offset-4"
              onClick={showLoading}
            >
              Syarat & Ketentuan
            </Link>
            <Link
              href="#"
              className="text-xs hover:underline underline-offset-4"
              onClick={showLoading}
            >
              Kebijakan Privasi
            </Link>
          </nav>
        </footer>
      </div>
  );
}
