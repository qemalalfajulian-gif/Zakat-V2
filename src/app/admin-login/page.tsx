'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Building2, Loader2 } from 'lucide-react';
import { useAuth, useUser } from '@/firebase';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { useLoading } from '@/context/loading-provider';


export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const { showLoading } = useLoading();
  
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();

  useEffect(() => {
    // If user is already logged in, redirect to dashboard.
    if (!isUserLoading && user) {
      router.replace('/dashboard');
    }
  }, [user, isUserLoading, router]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!auth) {
        toast({ variant: 'destructive', title: 'Error', description: 'Layanan otentikasi tidak tersedia.' });
        return;
    }
    
    setIsLoggingIn(true);
    showLoading();

    try {
        await signInWithEmailAndPassword(auth, email, password);
        // On successful login, the useEffect hook will handle the redirect.
        toast({ title: 'Login Berhasil', description: 'Anda akan diarahkan ke dasbor.' });
    } catch (error: any) {
        let errorMessage = 'Terjadi kesalahan saat login.';
        if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
            errorMessage = 'Email atau kata sandi yang Anda masukkan salah.';
        } else if (error.code === 'auth/invalid-email') {
            errorMessage = 'Format email tidak valid.';
        }
        toast({
            variant: 'destructive',
            title: 'Login Gagal',
            description: errorMessage,
        });
        setIsLoggingIn(false);
        // hideLoading() is handled by the route change listener if navigation fails or stays.
        // For login failure, we manually hide it.
        router.push('/admin-login'); // Stay on page, which will trigger hideLoading
    }
    // No need to set isLoggingIn to false here, as a redirect will happen.
  };

  const handlePasswordReset = async () => {
    if (!auth) {
      toast({ variant: 'destructive', title: 'Error', description: 'Layanan otentikasi tidak tersedia.' });
      return;
    }
    if (!email) {
      toast({ variant: 'destructive', title: 'Email Diperlukan', description: 'Silakan masukkan alamat email Anda terlebih dahulu.' });
      return;
    }
    
    setIsLoggingIn(true); // Reuse loading state
    try {
      await sendPasswordResetEmail(auth, email);
      toast({
        title: 'Email Terkirim',
        description: `Link untuk mengatur ulang kata sandi telah dikirim ke ${email}.`,
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Gagal Mengirim Email',
        description: 'Pastikan alamat email yang Anda masukkan benar dan coba lagi.',
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Render nothing or a loader while checking auth state to prevent flicker
  if (isUserLoading || user) {
    return null;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <form onSubmit={handleLogin}>
            <CardHeader className="text-center">
            <Link href="/" className="mb-4 flex justify-center items-center gap-2 text-primary">
                <Building2 className="h-8 w-8" />
                <span className="font-headline text-2xl font-semibold">SIMZAKAT</span>
            </Link>
            <CardTitle className="font-headline text-2xl">Login Admin</CardTitle>
            <CardDescription>Masukkan kredensial Anda untuk mengakses dasbor.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input 
                        id="email" 
                        type="email" 
                        placeholder="admin@simzakat.com" 
                        required 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={isLoggingIn}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="password">Kata Sandi</Label>
                    <Input 
                        id="password" 
                        type="password" 
                        placeholder="••••••••" 
                        required 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={isLoggingIn}
                    />
                     <div className="text-right">
                        <Button type="button" variant="link" className="p-0 h-auto text-xs" onClick={handlePasswordReset}>
                            Lupa Kata Sandi?
                        </Button>
                    </div>
                </div>
            </CardContent>
            <CardFooter>
                <Button type="submit" className="w-full" disabled={isLoggingIn}>
                    {isLoggingIn && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isLoggingIn ? 'Memproses...' : 'Login'}
                </Button>
            </CardFooter>
        </form>
      </Card>
    </div>
  );
}
