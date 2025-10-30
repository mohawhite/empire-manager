"use client"

import { WifiOff, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function OfflinePage() {
  const router = useRouter();

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-destructive/5">
      <div className="text-center space-y-8 p-8 max-w-md">
        <div className="h-32 w-32 mx-auto rounded-3xl bg-gradient-to-br from-destructive/20 to-destructive/10 flex items-center justify-center shadow-2xl shadow-destructive/10 animate-pulse">
          <WifiOff className="h-16 w-16 text-destructive" />
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl font-black bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text">
            Hors ligne
          </h1>
          <p className="text-base text-muted-foreground font-medium leading-relaxed">
            Vous êtes actuellement hors ligne. Veuillez vérifier votre connexion Internet.
          </p>
          <p className="text-sm text-muted-foreground">
            Vos données sont toujours accessibles localement et seront synchronisées une fois la connexion rétablie.
          </p>
        </div>

        <Button
          onClick={handleRefresh}
          size="lg"
          className="h-14 px-8 shadow-2xl hover:shadow-destructive/30 font-bold text-base rounded-xl"
        >
          <RefreshCw className="h-5 w-5 mr-2" />
          Réessayer
        </Button>
      </div>
    </div>
  );
}
