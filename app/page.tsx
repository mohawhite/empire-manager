"use client"

import { useEffect, useState } from 'react';
import { useEmpire } from '@/lib/empire-store';
import { ThemeToggle } from '@/components/theme-toggle';
import { Building2, Plus, TrendingUp, ArrowUpRight, Zap, Crown, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';

export default function Home() {
  const { empire, isLoading, initializeEmpire, updateEmpire, addBusiness } = useEmpire();
  const [isInitDialogOpen, setIsInitDialogOpen] = useState(false);
  const [isAddBusinessOpen, setIsAddBusinessOpen] = useState(false);
  const [isEditEmpireOpen, setIsEditEmpireOpen] = useState(false);
  const [empireName, setEmpireName] = useState('');
  const [initialCapital, setInitialCapital] = useState('1000');
  const [editEmpireName, setEditEmpireName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessDescription, setBusinessDescription] = useState('');

  useEffect(() => {
    if (!isLoading && !empire) {
      setIsInitDialogOpen(true);
    }
  }, [isLoading, empire]);

  const handleInitEmpire = () => {
    if (empireName && initialCapital) {
      initializeEmpire(empireName, parseFloat(initialCapital));
      setIsInitDialogOpen(false);
    }
  };

  const handleAddBusiness = () => {
    if (businessName) {
      addBusiness(businessName, businessDescription);
      setBusinessName('');
      setBusinessDescription('');
      setIsAddBusinessOpen(false);
    }
  };

  const handleEditEmpire = () => {
    if (editEmpireName && empire) {
      updateEmpire({ name: editEmpireName });
      setIsEditEmpireOpen(false);
    }
  };

  const openEditEmpire = () => {
    setEditEmpireName(empire?.name || '');
    setIsEditEmpireOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-primary/5">
        <div className="text-center space-y-5">
          <div className="h-20 w-20 mx-auto rounded-3xl bg-gradient-to-br from-primary via-primary to-primary/70 flex items-center justify-center animate-pulse shadow-2xl shadow-primary/20">
            <Crown className="h-10 w-10 text-primary-foreground" />
          </div>
          <div className="space-y-2">
            <p className="text-base font-bold animate-pulse">Chargement de votre empire...</p>
            <p className="text-xs text-muted-foreground">Préparation de vos données</p>
          </div>
        </div>
      </div>
    );
  }

  const evolution = ((empire?.currentCapital || 0) - (empire?.initialCapital || 0));
  const isProfit = evolution >= 0;
  const evolutionPercent = empire?.initialCapital ? ((evolution / empire.initialCapital) * 100) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/10 pb-20">
      <header className="sticky top-0 z-50 border-b-2 border-border/50 bg-background/90 backdrop-blur-2xl supports-[backdrop-filter]:bg-background/80 shadow-xl">
        <div className="px-4 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="relative h-12 w-12 rounded-xl bg-gradient-to-br from-primary via-primary to-primary/70 flex items-center justify-center flex-shrink-0 shadow-xl shadow-primary/20">
              <Crown className="h-6 w-6 text-primary-foreground relative z-10" />
              <div className="absolute inset-0 rounded-xl bg-primary/30 animate-pulse"></div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black truncate bg-gradient-to-r from-foreground via-foreground to-foreground/60 bg-clip-text">
                  {empire?.name || 'Empire Manager'}
                </h1>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 hover:bg-primary/10 hover:text-primary transition-colors rounded-lg flex-shrink-0"
                  onClick={openEditEmpire}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground font-semibold">
                {empire?.businesses.length || 0} business {empire?.businesses.length === 1 ? 'actif' : 'actifs'}
              </p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="px-4 py-8 pb-28 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-700">
        <Card className="shadow-2xl border-2 border-primary/20 bg-gradient-to-br from-card via-card to-primary/5 overflow-hidden relative group hover:shadow-primary/30 hover:border-primary/30 transition-all duration-500">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-3xl -mr-32 -mt-32 group-hover:from-primary/30 transition-all duration-700"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-primary/10 to-transparent rounded-full blur-3xl -ml-24 -mb-24"></div>

          <CardHeader className="pb-5 relative z-10">
            <div className="flex items-start justify-between mb-4">
              <div className="space-y-4 flex-1">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center ring-2 ring-primary/30 shadow-lg shadow-primary/10">
                    <TrendingUp className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-base font-black text-muted-foreground tracking-wide uppercase">
                    Capital Total
                  </CardTitle>
                </div>
                <div className="flex items-baseline gap-3">
                  <p className="text-7xl font-black bg-gradient-to-r from-primary via-primary to-primary/60 bg-clip-text text-transparent tracking-tight">
                    {empire?.currentCapital.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </p>
                  <span className="text-3xl font-black text-muted-foreground">€</span>
                </div>
                {evolutionPercent !== 0 && (
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-black shadow-lg ${
                    isProfit
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-2 border-emerald-500/40'
                      : 'bg-red-500/15 text-red-600 dark:text-red-400 border-2 border-red-500/40'
                  }`}>
                    {isProfit && <ArrowUpRight className="h-4 w-4" />}
                    {evolutionPercent >= 0 ? '+' : ''}{evolutionPercent.toFixed(1)}%
                  </div>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="relative z-10">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-gradient-to-br from-muted/80 to-muted/50 backdrop-blur-sm border-2 border-border/60 hover:border-primary/40 transition-all duration-300 shadow-lg">
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="h-2.5 w-2.5 rounded-full bg-blue-500 shadow-lg shadow-blue-500/50"></div>
                  <span className="text-xs text-muted-foreground font-black uppercase tracking-wider">Initial</span>
                </div>
                <p className="font-black text-xl">
                  {empire?.initialCapital.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 })}
                </p>
              </div>

              <div className={`p-5 rounded-2xl backdrop-blur-sm border-2 transition-all duration-300 shadow-lg ${
                isProfit
                  ? 'bg-gradient-to-br from-emerald-500/15 to-green-500/5 border-emerald-500/40 hover:border-emerald-500/60'
                  : 'bg-gradient-to-br from-red-500/15 to-rose-500/5 border-red-500/40 hover:border-red-500/60'
              }`}>
                <div className="flex items-center gap-2.5 mb-3">
                  <div className={`h-2.5 w-2.5 rounded-full shadow-lg ${isProfit ? 'bg-emerald-500 shadow-emerald-500/50' : 'bg-red-500 shadow-red-500/50'}`}></div>
                  <span className="text-xs text-muted-foreground font-black uppercase tracking-wider">
                    {isProfit ? 'Profit' : 'Perte'}
                  </span>
                </div>
                <p className={`font-black text-xl flex items-center gap-2 ${
                  isProfit ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                }`}>
                  {isProfit && <ArrowUpRight className="h-5 w-5" />}
                  {evolution.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black flex items-center gap-3">
              <Zap className="h-7 w-7 text-primary" />
              Mes Business
            </h2>
            <p className="text-sm text-muted-foreground mt-2 font-semibold">
              {empire?.businesses.length || 0} {empire?.businesses.length === 1 ? 'projet actif' : 'projets actifs'}
            </p>
          </div>
        </div>

        {empire?.businesses.length === 0 ? (
          <Card className="p-16 text-center border-2 border-dashed border-primary/30 bg-gradient-to-br from-muted/40 to-transparent hover:border-primary/50 transition-all duration-300 rounded-3xl">
            <div className="h-28 w-28 mx-auto mb-7 rounded-3xl bg-gradient-to-br from-primary/25 to-primary/5 flex items-center justify-center shadow-2xl shadow-primary/10">
              <Building2 className="h-14 w-14 text-primary" />
            </div>
            <h3 className="text-3xl font-black mb-4 bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text">
              Lancez votre premier business !
            </h3>
            <p className="text-sm text-muted-foreground mb-10 max-w-md mx-auto leading-relaxed font-medium">
              Créez votre premier business pour commencer à organiser vos projets et suivre vos finances en temps réel
            </p>
            <Button onClick={() => setIsAddBusinessOpen(true)} size="lg" className="h-14 px-10 shadow-2xl hover:shadow-primary/50 hover:scale-105 transition-all duration-300 font-black text-base rounded-xl">
              <Plus className="h-5 w-5 mr-2" />
              Créer mon premier business
            </Button>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 animate-in slide-in-from-bottom-4 duration-500">
            {empire?.businesses.map((business, index) => (
              <Link key={business.id} href={`/business/${business.id}`} style={{ animationDelay: `${index * 100}ms` }} className="animate-in fade-in slide-in-from-bottom-2">
                <Card className="group cursor-pointer hover:shadow-2xl hover:shadow-primary/10 hover:border-primary/50 active:scale-[0.98] transition-all duration-300 h-full bg-gradient-to-br from-card to-card/50 border-2 border-primary/15 hover:-translate-y-2 rounded-2xl overflow-hidden">
                  <CardHeader className="pb-5">
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary/25 to-primary/10 flex items-center justify-center flex-shrink-0 group-hover:from-primary/35 group-hover:to-primary/20 transition-all duration-300 ring-2 ring-primary/20 group-hover:ring-primary/40 shadow-lg shadow-primary/10">
                        <Building2 className="h-7 w-7 text-primary" />
                      </div>
                      <div className="h-8 px-3.5 rounded-full bg-gradient-to-r from-muted to-muted/60 flex items-center justify-center border-2 border-border/60">
                        <span className="text-xs font-black text-foreground">
                          {business.tables.length} {business.tables.length === 1 ? 'tableau' : 'tableaux'}
                        </span>
                      </div>
                    </div>
                    <CardTitle className="text-xl font-black group-hover:text-primary transition-colors leading-tight">
                      {business.name}
                    </CardTitle>
                    {business.description && (
                      <CardDescription className="text-sm line-clamp-2 mt-2.5 leading-relaxed font-medium">
                        {business.description}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground font-semibold">Voir les détails</span>
                      <ArrowUpRight className="h-5 w-5 text-primary group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>

      {empire && empire.businesses.length > 0 && (
        <div className="fixed bottom-8 right-8 z-40 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Button
            size="lg"
            className="h-16 w-16 rounded-2xl shadow-2xl hover:shadow-primary/50 hover:scale-110 active:scale-95 transition-all duration-300 bg-gradient-to-br from-primary to-primary/80"
            onClick={() => setIsAddBusinessOpen(true)}
          >
            <Plus className="h-8 w-8" />
          </Button>
        </div>
      )}

      <Dialog open={isAddBusinessOpen} onOpenChange={setIsAddBusinessOpen}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl border-2">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black flex items-center gap-2.5">
              <Building2 className="h-6 w-6 text-primary" />
              Créer un nouveau business
            </DialogTitle>
            <DialogDescription className="text-sm font-medium">
              Ajoutez un nouveau business à votre empire entrepreneurial
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-5 py-2">
            <div className="grid gap-3">
              <Label htmlFor="business-name" className="text-sm font-black uppercase tracking-wide">Nom du business</Label>
              <Input
                id="business-name"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Ex: E-commerce, Consulting..."
                className="h-12 text-sm font-medium"
              />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="business-description" className="text-sm font-black uppercase tracking-wide">Description (optionnel)</Label>
              <Input
                id="business-description"
                value={businessDescription}
                onChange={(e) => setBusinessDescription(e.target.value)}
                placeholder="Décrivez votre business..."
                className="h-12 text-sm font-medium"
              />
            </div>
          </div>
          <DialogFooter className="flex-row gap-3 sm:gap-3">
            <Button variant="outline" onClick={() => setIsAddBusinessOpen(false)} className="flex-1 h-12 font-bold">
              Annuler
            </Button>
            <Button onClick={handleAddBusiness} className="flex-1 h-12 font-bold shadow-lg">Créer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isInitDialogOpen} onOpenChange={setIsInitDialogOpen}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl border-2">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black flex items-center gap-2.5">
              <Crown className="h-6 w-6 text-primary" />
              Initialiser votre Empire
            </DialogTitle>
            <DialogDescription className="text-sm font-medium">
              Configurez votre empire entrepreneurial en quelques secondes
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-5 py-2">
            <div className="grid gap-3">
              <Label htmlFor="empire-name" className="text-sm font-black uppercase tracking-wide">Nom de l'empire</Label>
              <Input
                id="empire-name"
                value={empireName}
                onChange={(e) => setEmpireName(e.target.value)}
                placeholder="Mon Empire"
                className="h-12 text-sm font-medium"
              />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="initial-capital" className="text-sm font-black uppercase tracking-wide">Capital initial (€)</Label>
              <Input
                id="initial-capital"
                type="number"
                value={initialCapital}
                onChange={(e) => setInitialCapital(e.target.value)}
                placeholder="1000"
                className="h-12 text-sm font-medium"
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleInitEmpire} className="w-full h-12 font-black text-base shadow-xl">
              <Crown className="h-5 w-5 mr-2" />
              Créer mon Empire
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditEmpireOpen} onOpenChange={setIsEditEmpireOpen}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl border-2">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black flex items-center gap-2.5">
              <Pencil className="h-6 w-6 text-primary" />
              Modifier le nom de l'empire
            </DialogTitle>
            <DialogDescription className="text-sm font-medium">
              Changez le nom de votre empire
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-3">
              <Label htmlFor="edit-empire-name" className="text-sm font-black uppercase tracking-wide">Nom de l'empire</Label>
              <Input
                id="edit-empire-name"
                value={editEmpireName}
                onChange={(e) => setEditEmpireName(e.target.value)}
                placeholder="Ex: Mon Empire..."
                className="h-12 text-sm font-medium"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleEditEmpire();
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter className="flex-row gap-3 sm:gap-3">
            <Button variant="outline" onClick={() => setIsEditEmpireOpen(false)} className="flex-1 h-12 font-bold">
              Annuler
            </Button>
            <Button onClick={handleEditEmpire} disabled={!editEmpireName} className="flex-1 h-12 font-bold shadow-lg">
              Modifier
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
